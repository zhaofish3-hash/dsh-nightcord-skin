/**
 * nightcord-at-25 skin hooks — the v2 skin contract escape hatch
 * (x-org.linxin666.skin-center/v1alpha1).
 *
 * Purpose (P9): the sidebar title bar's three Nightcord dots become a real
 * button that toggles the host's light/dark appearance with one click.
 *
 * Why hooks and not pure CSS — measured on the live host (2026-12-01):
 *   - The host's appearance is SERVER-SIDE persisted state, not a DOM flag.
 *     The theme plugin (@deepseek-ai/dsh-client-ui-theme) owns the
 *     `ui-theme` settings namespace and renders it into
 *     `html[data-ds-theme-source]` + `body[data-ds-dark-theme]`.
 *   - The host's own appearance UI is two buttons inside the Settings modal
 *     ("通用设置 → 外观 → 浅色/深色", `button.Iwzhua_themeCube`). Those
 *     buttons are UNMOUNTED when the modal closes (measured: after closing
 *     Settings, matching buttons → 0), so CSS cannot move or reuse them.
 *   - CSS cannot write an attribute, so it cannot flip the theme either. The
 *     only appearance carrier CSS can observe is `body[data-ds-dark-theme]`,
 *     and that is an OUTPUT of the host, not a lever.
 *   - There is no persistent DOM control to piggyback on either: measured
 *     0 <details>, 0 <dialog>, 0 [popover], 0 input[type=radio], 0
 *     anchor[href^="#"] in the shell; the only checkable input is the
 *     sidebar search box.
 *   => A one-click appearance toggle has to run JS, and hooks.mjs is the
 *      contract's sanctioned way for a skin to run JS.
 *
 * The write path (verified against the live host):
 *   POST /api/settings/mutate
 *     { type: "client-request", rpcId, method: "settings/mutate",
 *       payload: { args: { ns: "ui-theme",
 *                          ops: [{ op: "set", path: ["preference"], value }],
 *                          expectedRevision } } }
 *   The namespace revision must be read first from
 *   POST /api/settings/describe (namespace `ui-theme` → `revision`), else the
 *   server answers `settings/conflict` (measured: expected 0 vs actual 4).
 *   The host's theme plugin repaints on its own afterwards (measured: dark →
 *   light moved `html[data-ds-theme-source]` to "light" and dropped
 *   `body[data-ds-dark-theme]`).
 *
 * Contract compliance:
 *   - Default-export `defineSkinHooks()`; loading the module executes nothing.
 *   - No module-level mutable state; every skin switch is a NEW activation.
 *   - Every DOM write is registered for retraction through ctx.onCleanup, and
 *     cleanup is idempotent.
 *   - Appearance reads go through ctx.theme.get() / ctx.theme.subscribe().
 *
 * Visual contract: the three dots themselves are still painted by CSS
 * (patches.css §26 keeps the existing pseudo element) so the Nightcord motif
 * stays byte-identical to the P3 design. This module only adds the invisible,
 * focusable, screen-reader-visible carrier that clicks.
 */

const THEME_NAMESPACE = 'ui-theme';
const DESCRIBE_PATH = '/api/settings/describe';
const MUTATE_PATH = '/api/settings/mutate';

/** Where the three dots live: the sidebar's title row (app name + collapse). */
const SIDEBAR_ROW = "[data-dsh-surface='sidebar'] [data-window-drag='true']";
const SIDEBAR_SURFACE = "[data-dsh-surface='sidebar']";
const COLLAPSE_BUTTON = "[data-sidebar-toggle='true']";

/** Marks the injected carrier so patches.css can style it and cleanup find it. */
const TOGGLE_ATTR = 'data-nightcord-theme-toggle';

function rpcId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Read the current revision of the ui-theme settings namespace. */
async function readThemeRevision() {
  const res = await fetch(DESCRIBE_PATH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      type: 'client-request',
      rpcId: rpcId('nc-desc'),
      method: 'settings/describe',
      payload: { args: {} },
    }),
  });
  if (!res.ok) throw new Error(`settings/describe -> ${res.status}`);
  const json = await res.json();
  const namespaces = json?.result?.value?.namespaces ?? [];
  const ns = namespaces.find((entry) => entry?.ns === THEME_NAMESPACE);
  return ns?.revision ?? 0;
}

/** Persist the host's appearance preference ('light' | 'dark'). */
async function writeThemePreference(value, expectedRevision) {
  const res = await fetch(MUTATE_PATH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      type: 'client-request',
      rpcId: rpcId('nc-mut'),
      method: 'settings/mutate',
      payload: {
        args: {
          ns: THEME_NAMESPACE,
          ops: [{ op: 'set', path: ['preference'], value }],
          expectedRevision,
        },
      },
    }),
  });
  if (!res.ok) throw new Error(`settings/mutate -> ${res.status}`);
  const json = await res.json();
  const result = json?.result;
  if (result && result.ok === false) {
    const code = result?.error?.code ?? 'unknown';
    const error = new Error(`settings/mutate refused: ${code}`);
    error.code = code;
    throw error;
  }
  return json;
}

/** The host accepts light | dark | system; we only ever write the first two. */
function targetFor(current) {
  return current === 'dark' ? 'light' : 'dark';
}

/** Keep the accessible name in step with the CURRENT appearance. */
function syncToggleState(button, currentTheme) {
  const dark = currentTheme === 'dark';
  button.setAttribute(
    'aria-label',
    dark ? '切换到浅色主题' : '切换到深色主题',
  );
  button.title = dark
    ? '切换到浅色主题 (Switch to light)'
    : '切换到深色主题 (Switch to dark)';
  button.dataset.theme = currentTheme;
}

export default function defineSkinHooks() {
  return {
    apply(ctx) {
      const doc = document;
      const win = doc.defaultView ?? window;

      /** @type {HTMLElement[]} */
      const injected = [];
      let unsubscribe = null;
      let busy = false;

      const findRow = () => doc.querySelector(SIDEBAR_ROW);
      const findToggle = () =>
        findRow()?.querySelector(`[${TOGGLE_ATTR}]`) ?? null;

      const onClick = async () => {
        if (busy) return;
        busy = true;
        try {
          const target = targetFor(ctx.theme.get());
          // Re-read the revision right before writing: another client may have
          // changed the namespace in between (the server then answers
          // `settings/conflict`), so retry once with a fresh revision.
          for (let attempt = 0; attempt < 2; attempt += 1) {
            const revision = await readThemeRevision();
            try {
              await writeThemePreference(target, revision);
              return;
            } catch (error) {
              if (error?.code !== 'settings/conflict' || attempt === 1) throw error;
            }
          }
        } catch (error) {
          console.warn('[nightcord-at-25] theme toggle failed', error);
        } finally {
          busy = false;
        }
      };

      const place = () => {
        const row = findRow();
        if (!row) return null;
        if (findToggle()) return findToggle();
        const button = doc.createElement('button');
        button.type = 'button';
        button.setAttribute(TOGGLE_ATTR, 'true');
        button.setAttribute('aria-label', '切换主题');
        button.className = 'nightcord-theme-toggle';
        syncToggleState(button, ctx.theme.get());
        button.addEventListener('click', onClick);
        const collapse = row.querySelector(COLLAPSE_BUTTON);
        if (collapse) row.insertBefore(button, collapse);
        else row.appendChild(button);
        injected.push(button);
        return button;
      };

      // The sidebar can re-render (new session, workspace switch, sidebar
      // collapse) and drop our node; re-place it when that happens.
      const reattach = () => {
        if (findToggle()) return;
        place();
      };

      const observer = new win.MutationObserver(reattach);
      const sidebar = doc.querySelector(SIDEBAR_SURFACE);
      if (sidebar) observer.observe(sidebar, { childList: true, subtree: true });

      unsubscribe = ctx.theme.subscribe((theme) => {
        const button = findToggle();
        if (button) syncToggleState(button, theme);
      });

      place();

      ctx.onCleanup(() => {
        observer.disconnect();
        if (typeof unsubscribe === 'function') {
          try {
            unsubscribe();
          } catch {
            /* already gone */
          }
        }
        for (const button of injected) {
          button.removeEventListener('click', onClick);
          button.remove();
        }
        injected.length = 0;
      });
    },
  };
}
