/* nc-probe 客户端半（T00 真机探针，开发用，不进发布物）。
 * 手写 IIFE：经 window.__ModuleLoader__.load 注册，factory(require) 取同一份 React。
 * 提供 window.__NC_PROBE__：dump / enter / exit / testConfig / testSse / llm / bench8 / env / copy。 */

window.__ModuleLoader__.load({
  id: 'nc-probe',
  factory(require) {
    const React = require('react');
    const PANEL_ID = 'nightcord-probe';
    const ROUTE = 'nc-probe';
    const h = React.createElement;

    return {
      inject: ['slots', 'layout', 'sessions'],
      apply(ctx) {
        const log = [];
        const pushLog = (kind, data) => {
          const entry = { t: new Date().toISOString(), kind, data };
          log.push(entry);
          if (log.length > 200) log.shift();
          try { console.log('[nc-probe] ' + kind, data); } catch { /* ignore */ }
        };

        const url = (path, params) => {
          const u = new URL(ROUTE + '/' + path, document.baseURI);
          if (params) for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
          return u;
        };
        const api = async (path, init) => {
          const res = await fetch(url(path), Object.assign({ credentials: 'same-origin' }, init || {}));
          const text = await res.text();
          let data;
          try { data = JSON.parse(text); } catch { data = text; }
          return { status: res.status, ok: res.ok, data };
        };

        /* ---------- 状态读取 ---------- */
        const currentRow = () => {
          const list = ctx.sessions.list.getSnapshot();
          const byId = list?.byId || {};
          let row = Object.values(byId).find((r) => (r?.retainedBy?.mainView ?? 0) > 0);
          const chain = [];
          const seen = new Set();
          while (row && (row.origin === 'subagent' || row.origin === 'side') && row.parentId && !seen.has(row.id)) {
            seen.add(row.id);
            chain.push(row.id);
            row = byId[row.parentId];
          }
          return { row: row || null, chain, list, byId };
        };

        const dump = () => {
          const { row, chain, list, byId } = currentRow();
          const out = {
            at: new Date().toISOString(),
            activePanelId: ctx.layout.panelInfo.getSnapshot().activePanelId,
            currentSessionId: row?.id ?? null,
            currentPreset: row?.projectionValues?.agentPreset ?? null,
            currentRow: row ? {
              id: row.id,
              origin: row.origin ?? null,
              parentId: row.parentId ?? null,
              retainedBy: row.retainedBy ?? null,
              projectionValues: row.projectionValues ?? null,
            } : null,
            chain,
            sessionCount: Object.keys(byId).length,
            sessionIds: list?.ids ?? Object.keys(byId),
          };
          pushLog('dump', { sessionId: out.currentSessionId, preset: out.currentPreset, activePanelId: out.activePanelId });
          return out;
        };

        /* ---------- 面板 ---------- */
        const enter = () => {
          try {
            ctx.layout.selectPanel(PANEL_ID);
            pushLog('enter', { activePanelId: ctx.layout.panelInfo.getSnapshot().activePanelId });
            return { ok: true, activePanelId: ctx.layout.panelInfo.getSnapshot().activePanelId };
          } catch (error) {
            pushLog('enter:error', String(error?.message || error));
            return { ok: false, error: String(error?.message || error) };
          }
        };
        const exit = () => {
          try {
            ctx.layout.selectPanel(null);
            return { ok: true, activePanelId: ctx.layout.panelInfo.getSnapshot().activePanelId };
          } catch (error) {
            return { ok: false, error: String(error?.message || error) };
          }
        };

        /* ---------- 路由 / SSE ---------- */
        const testConfig = async () => {
          const t0 = performance.now();
          try {
            const r = await api('config');
            return { ok: r.ok, status: r.status, ms: Math.round(performance.now() - t0), data: r.data };
          } catch (error) {
            return { ok: false, error: String(error?.message || error) };
          }
        };

        const testSse = async (opts) => {
          const wantPing = !!(opts && opts.ping);
          const sessionId = 'probe-' + Date.now();
          const t0 = performance.now();
          const ctrl = new AbortController();
          const marks = {};
          const events = [];
          try {
            const res = await fetch(url('events', { sessionId }), {
              credentials: 'same-origin',
              headers: { accept: 'text/event-stream' },
              signal: ctrl.signal,
            });
            marks.status = res.status;
            marks.headersAtMs = Math.round(performance.now() - t0);
            if (!res.ok || !res.body) return { ok: false, marks, events };
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buf = '';
            let pushed = false;
            const hardStop = setTimeout(() => ctrl.abort(), wantPing ? 19000 : 8000);
            try {
              for (;;) {
                const { value, done } = await reader.read();
                if (done) break;
                buf += decoder.decode(value, { stream: true });
                let idx;
                while ((idx = buf.indexOf('\n\n')) >= 0) {
                  const block = buf.slice(0, idx);
                  buf = buf.slice(idx + 2);
                  let ev = 'message';
                  let data = '';
                  for (const line of block.split('\n')) {
                    if (line.startsWith('event:')) ev = line.slice(6).trim();
                    else if (line.startsWith('data:')) data += line.slice(5).trim();
                  }
                  let parsed;
                  try { parsed = JSON.parse(data); } catch { parsed = data; }
                  const t = Math.round(performance.now() - t0);
                  events.push({ ev, t, data: parsed });
                  if (ev === 'hello' && !pushed) {
                    marks.helloMs = t;
                    pushed = true;
                    fetch(url('push'), {
                      method: 'POST', credentials: 'same-origin',
                      headers: { 'content-type': 'application/json' },
                      body: JSON.stringify({ sessionId }),
                    }).catch(() => {});
                  }
                  if (ev === 'line' && marks.lineMs === undefined) {
                    marks.lineMs = t;
                    if (!wantPing) ctrl.abort();
                  }
                  if (ev === 'ping' && marks.pingMs === undefined) {
                    marks.pingMs = t;
                    ctrl.abort();
                  }
                }
              }
            } catch (error) {
              if (error?.name !== 'AbortError') marks.error = String(error?.message || error);
            }
            clearTimeout(hardStop);
            return { ok: true, marks, events };
          } catch (error) {
            return { ok: false, marks, events, error: String(error?.message || error) };
          }
        };

        /* ---------- 模型 ---------- */
        const llm = async (opts) => {
          const t0 = performance.now();
          const r = await api('llm', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(opts || {}),
          });
          return Object.assign({ roundTripMs: Math.round(performance.now() - t0) }, r.data);
        };
        const bench8 = async (opts) => {
          const r = await api('bench', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(Object.assign({ count: 8, mode: 'low' }, opts || {})),
          });
          return r.data;
        };
        const env = async () => {
          const d = dump();
          let version = null;
          try { version = (await api('version')).data; } catch { /* ignore */ }
          return {
            userAgent: navigator.userAgent,
            has: { slots: !!ctx.slots, layout: !!ctx.layout, sessions: !!ctx.sessions, panelInfo: !!ctx.layout?.panelInfo },
            version,
            dump: d,
          };
        };

        const P = { env, dump, enter, exit, testConfig, testSse, llm, bench8, log };

        /* ---------- 订阅：记录时序 ---------- */
        const offs = [];
        try {
          offs.push(ctx.sessions.list.subscribe(() => {
            const { row } = currentRow();
            pushLog('sessions', {
              sessionId: row?.id ?? null,
              preset: row?.projectionValues?.agentPreset ?? null,
              mainView: row?.retainedBy?.mainView ?? 0,
              count: Object.keys(ctx.sessions.list.getSnapshot()?.byId || {}).length,
            });
          }));
        } catch (error) { pushLog('subscribe:sessions:error', String(error?.message || error)); }
        try {
          offs.push(ctx.layout.panelInfo.subscribe(() => {
            pushLog('panel', { activePanelId: ctx.layout.panelInfo.getSnapshot().activePanelId });
          }));
        } catch (error) { pushLog('subscribe:panel:error', String(error?.message || error)); }

        /* ---------- 面板组件 ---------- */
        function Panel() {
          const [out, setOut] = React.useState('点按钮跑探针；结果同时写入 window.__NC_PROBE__.last');
          const [busy, setBusy] = React.useState(false);
          const run = async (fn) => {
            setBusy(true);
            setOut('运行中…');
            try {
              const r = await fn();
              window.__NC_PROBE__.last = r;
              setOut(JSON.stringify(r, null, 2));
            } catch (error) {
              setOut('ERR: ' + (error && (error.stack || error.message) || error));
            } finally {
              setBusy(false);
            }
          };
          const btn = (label, fn) => h('button', {
            key: label, disabled: busy, onClick: () => run(fn),
            style: { padding: '6px 10px', borderRadius: 6, border: '1px solid #555', background: '#2c2c3a', color: '#eee', cursor: 'pointer' },
          }, label);
          const buttons = [
            ['env', () => P.env()],
            ['dump 当前会话/预设', () => P.dump()],
            ['exit 面板', () => P.exit()],
            ['testConfig', () => P.testConfig()],
            ['testSse(含 ping≈15s)', () => P.testSse({ ping: true })],
            ['llm low（压 reasoning）', () => P.llm({ mode: 'low' })],
            ['llm default', () => P.llm({ mode: 'default' })],
            ['bench8 low', () => P.bench8({ mode: 'low', count: 8 })],
          ];
          return h('div', { className: 'nc-probe-root', style: { height: '100%', overflow: 'auto', padding: 20, background: '#16161d', color: '#e6e6ee', fontFamily: 'Consolas, monospace' } },
            h('h2', { style: { margin: '0 0 6px' } }, 'NC Probe（T00 真机探针）'),
            h('div', { style: { color: '#9a95a6', marginBottom: 12, fontSize: 12 } }, '开发用 · 测完请运行 tools/probe_uninstall.ps1 并重启 DSH'),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 } }, buttons.map(([label, fn]) => btn(label, fn))),
            h('button', { onClick: () => { try { navigator.clipboard.writeText(out); } catch { /* ignore */ } }, style: { marginBottom: 12, padding: '4px 10px', borderRadius: 6, border: '1px solid #555', background: '#23232e', color: '#ccc' } }, '复制结果'),
            h('pre', { style: { whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: 12, lineHeight: 1.5, background: '#101016', padding: 12, borderRadius: 8 } }, out));
        }

        let disposeSlot = null;
        try {
          disposeSlot = ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID }, Panel));
          pushLog('slot', { registered: PANEL_ID });
        } catch (error) {
          pushLog('slot:error', String(error?.message || error));
        }

        window.__NC_PROBE__ = Object.assign({ last: null, ctx, panelId: PANEL_ID }, P);
        pushLog('ready', { panelId: PANEL_ID });

        return () => {
          try { if (typeof disposeSlot === 'function') disposeSlot(); } catch { /* ignore */ }
          for (const off of offs) { try { if (typeof off === 'function') off(); } catch { /* ignore */ } }
          try { delete window.__NC_PROBE__; } catch { window.__NC_PROBE__ = undefined; }
        };
      },
    };
  },
});
