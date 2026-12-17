# T13 真机验收 · 分步操作方案（2026-12-17 晚）

> 适用版本：`dsh-skin-nightcord-at-25@1.1.0`（宿主含 P2/P2b 改动：简体中文口径、`enana` 音译、成员网名对照、`MAX_TOKENS 320`）
> 用法：从上往下按顺序做，每项做完把「结果 / 证据」填进 `docs/tasks/notes/T13-acceptance.md` 对应段落。
> 截图统一存 `D:/remove/dsh-nightcord-skin/shots/t13/`（文件名见各项）；桌面端截图用 `Win+Shift+S`，Web GUI 可用 `python tools/gui_shot.py shots/t13/xx.png`。

---

## 0. 通用准备（每轮测试前做一次）

1. **完全退出并重开 DSH**（托盘/任务管理器确认没有残留进程），保证加载的是 `D:/remove/dsh-nightcord-skin/plugin` 最新代码。
2. 打开主窗口开发者工具：`F12`（或 `Ctrl+Shift+I`），Console 过滤框输入 `nightcord`（同时看 `white-miku-pet` 前缀日志）。
3. 备份配置：`cp "C:/Users/Lenovo/.dsh/profiles/desktop/cordis.patch.yml" "C:/Users/Lenovo/.dsh/profiles/desktop/cordis.patch.yml.bak-nightcord-test"`。后面第 2/5/6 项会改它，测完必须还原并重启。
4. 记录文件目录：`C:/Users/Lenovo/.dsh/nightcord-at-25/sessions/`，文件名为 `<sessionId>.json`。
5. **找当前会话 sessionId**（在夜聊页 Console 粘贴）：
   ```js
   performance.getEntriesByType('resource').map(e => e.name).filter(n => n.includes('/nightcord-at-25/'))
   ```
   输出里 `record?sessionId=session-xxxx` 的 `session-xxxx` 就是。
6. **一行看完整记录**（Git Bash，把 `<sid>` 换掉）：
   ```bash
   node -e "const fs=require('fs');const f='C:/Users/Lenovo/.dsh/nightcord-at-25/sessions/<sid>.json';const r=JSON.parse(fs.readFileSync(f,'utf8'));for(const t of r.turns){console.log(t.id,t.status,t.reason||'-','| user:',t.user.text,'| rounds:',t.rounds.map(x=>x.n).join(','));for(const rd of t.rounds){for(const l of rd.lines)console.log('   ',rd.n,l.speaker,l.pass?'PASS':(l.error?('ERR '+l.error):JSON.stringify(l.text)),'| outTok',l.usage&&l.usage.outputTokens)}}"
   ```
7. 配置改动（`cordis.patch.yml`）**一律要重启 DSH 生效**；追加的块长这样，`config` 里放你要测的开关：
   ```yaml
   - id: nightcord-at-25
     name: dsh-skin-nightcord-at-25
     config:
       nightcordChat: false
   ```

---

## 1. 「进入夜聊室」悬浮按钮（截图确认）

**设计事实**：按钮是注入到 `document.body` 的 `button[data-nightcord-entry]`，文案「进入夜聊室」，`position:fixed; top:84px; right:24px; z-index:60`；显示条件 = 有当前会话 + 预设为 `chat` + 当前面板不是 `nightcord`。新建 chat 会话默认**自动进夜聊页**，所以按钮要先点「返回普通对话」才会出现。

**步骤**
1. 新建会话 → 选「聊天模式」（先不发消息）→ 应自动进入夜聊页。
   - 此时 Console：`document.querySelector('button[data-nightcord-entry]')` 存在但 `style.display === 'none'`。
2. 点夜聊页左上「返回普通对话」（`#nc-back`）→ 停在原生会话页，右上角出现「进入夜聊室」悬浮按钮。
   - **截图**：`01-entry-button.png`（要能看到右上角按钮 + 原生会话页）。
3. Console 核对：
   ```js
   (() => { const b = document.querySelector('button[data-nightcord-entry]'); const r = b && b.getBoundingClientRect(); return b && { text: b.textContent, display: getComputedStyle(b).display, top: r.top, right: innerWidth - r.right, w: r.width, h: r.height }; })()
   ```
   预期：`text:'进入夜聊室'`、`display:'inline-flex'`、`top≈84`、`right≈24`。
4. 点「进入夜聊室」→ 回到夜聊页（`[data-nc-panel="nightcord"]` 存在），按钮隐藏（`display:'none'`）。**截图**：`02-after-entry.png`。
5. 再点「返回普通对话」→ 按钮再次出现（可反复进出，不被拽回）。
6. 边界：切到一个 standard 预设会话 → 按钮不显示（`display:'none'`）；切回该 chat 会话（已 exited）→ 仍在原生页、按钮可见。

**预期结果**：以上 1–6 全部符合；Console 无 `[dsh-skin-nightcord-at-25]` warn/error。

**失败排查**：`document.querySelector('button[data-nightcord-entry]')?.outerHTML`；`document.querySelector('[data-nc-panel="nightcord"]')` 是否存在；Network 里 `GET /nightcord-at-25/config` 是否 200 且 `{"enabled":true,"petEnabled":true}`；Console 是否有 `selectPanel 失败` / `NC.client.attach 失败`。

**观察点（不阻塞）**：当前实现里，只要「当前会话是 chat 且不在夜聊页」，切到插件页等全局面板时按钮也会悬浮在右上角。若你觉得在插件页出现不合适，记「已知问题」，后续可把条件收紧为 `activePanel === 'conversation'`。

---

## 2. 第 3 轮触发

**触发规则（代码事实，`orchestrator.pickRound3Candidates`）**：Round 2 跑完后才判定，满足任一即触发：
- **a**：Round 2 成功台词（非 PASS、非错误）< 3 条（即 ≥2 人 PASS 或失败）；
- **b**：Round 2 最后一条成功台词以 `?`/`？` 结尾，且（点名了别人，或句子里不含「你/您/大家」）。

触发后 Round 3 候选 **≤2 人**（排除提问者），每人 1 次后直接结束，**不会出现 Round 4**。

**步骤**
1. **不触发用例**：发普通完整句，例如「今天好累，晚饭只吃了杯面」。
   - 预期：记录 `rounds` 只有 `[1,2]`；4 人各 1 条/轮（允许 PASS）；Console 无第 3 轮 `typing`。
   - 证据：记录里该 turn 的 `rounds[].n` 与每轮条数。
2. **触发用例（b，点名问句）**：发「真冬，你觉得呢？」；若没触发（Round 2 最后一条不是点名问句），换一句再试（最多 3 次，每次记录结果）：
   - 「我想听听奏的意见，奏你怎么看？」
   - 「真冬，说说你的想法？」
   - 预期：记录 `rounds` 出现 `n:3`，`order` 长度 1–2（被点名者优先，必要时用 PASS 者补到 2），无 `n:4`；页面上 Round 3 的人继续按「xx 正在输入…」串行上屏。
3. **触发用例（a，PASS 触发）**：发让多数人接不上的短句，例如「嗯」「……」「哦」，或「不想说就 [PASS] 吧」。
   - 预期：Round 2 成功条数 <3 → 出现 `n:3`，`order` ⊆ Round 2 的 PASS 者/未成功发言者，≤2 人，无 `n:4`。
4. **可选：确定性验证「无第 3 轮」**：在 `cordis.patch.yml` 的 `nightcord-at-25` config 加 `maxRounds: 2` → 重启 → 用 2 的触发句发一轮 → 记录只到 `n:2`（验证上限配置生效）。测完删掉该行重启。

**判定**：触发时 Round 3 人数 ≤2、无 Round 4；不触发时只有 1、2 轮。任一条不满足即记「不通过」并贴记录片段。

---

## 3. 停止 / 刷新恢复

**步骤**
1. 在夜聊页发「今天好累」；看到「xx 正在输入…」或第 1 条台词上屏后，立刻点输入区右侧的**停止按钮**（`#nc-stop`，圆形，title「停止」）。
2. 预期（立即）：
   - 不再出现新台词；typing 消失；
   - 输入框 placeholder 回到「说点什么…」、发送按钮（`#nc-send`）可用、停止按钮隐藏；
   - **无错误横幅**（`aborted/user` 不显示横幅）。
3. 同步查证据：
   - Network：`POST /nightcord-at-25/stop` → `200 {"stopped":true}`；
   - SSE（`/nightcord-at-25/events`）：收到 `turn` 事件 `{"status":"aborted","reason":"user"}`；
   - 记录：最后一轮 `status:"aborted"`、`reason:"user"`、`endedAt` 非空；`lines` 只含停止前已完成的台词（不会出现半句话）。
   - **截图**：`03-stop-after.png`（停止后输入区已恢复）。
4. **刷新恢复**：按 `F5`（或切走再切回该会话）→ 记录完整恢复：之前所有 turn 都在，aborted 那一轮的已完成台词还在；无横幅；输入可用；可以继续发新消息（新 turn id 递增）。
5. **运行中重开（崩溃恢复）**：再发一条，在生成中**立刻完全退出 DSH** → 重开 → 进入该会话：
   - 预期：该 turn 变成 `aborted` / `reason:"reload"`；页面显示横幅「房间安静了 · 这次没接上。再发一次试试」；已完成台词保留；输入恢复。
   - 证据：记录片段 + 截图 `04-reload-banner.png`。
6. **空操作**：无生成时停止按钮隐藏；生成中发送按钮 disabled、输入框 placeholder 为「她们正在说话…」。

**失败排查**：若点了停止仍继续上屏，看 `POST /stop` 是否 200、记录里 turn 是否最终变 aborted；若刷新后卡在「生成中」，看 `GET /record` 返回的最后一轮 `status` 是否仍 `running`（说明 store 的 reload 恢复没跑到，重启 DSH 再看）。

---

## 4. 坏记录 `.corrupt`

**步骤**
1. 选一个测试用 chat 会话（最好先发过 1–2 轮，方便确认「坏掉后归零」），记下 `<sid>` 与文件路径。
2. 确认当前**没有生成中**，把记录文件改成非法 JSON：
   ```bash
   printf '{broken' > "C:/Users/Lenovo/.dsh/nightcord-at-25/sessions/<sid>.json"
   ```
3. 在 DSH 里切到别的会话再切回该 chat 会话（或直接刷新页面）→ 触发 `GET /record`。
4. 预期：
   - 页面显示空记录（「这里只有你们五个人。」），没有报错弹窗；
   - `sessions/` 目录出现 `<sid>.<时间戳>.corrupt.json`（备份），原 `<sid>.json` 已不存在（下次发送时才会重新生成）；
   - **证据**：`ls -la "C:/Users/Lenovo/.dsh/nightcord-at-25/sessions/"` 输出 + 截图 `05-corrupt-empty.png`。
5. 发一句新消息 → 正常生成新记录（turn 从 `t1` 开始），`.corrupt.json` 仍在。
6. 结构非法再测一次（可选）：写入 `{"v":2,"turns":[]}` 或 `{"v":1,"turns":"x"}` → 同样判坏并生成 `.corrupt.json`。
7. 恢复（可选）：删掉新生成的 `<sid>.json`，把 `.corrupt.json` 改名回 `<sid>.json`。

**判定**：坏文件被识别为坏、生成 `.corrupt` 备份、页面按空记录处理、之后可正常对话。

---

## 5. `nightcordChat:false` 开关关闭

**步骤**
1. 确认已备份 `cordis.patch.yml`（§0.3）。在文件**末尾追加**：
   ```yaml
   - id: nightcord-at-25
     name: dsh-skin-nightcord-at-25
     config:
       nightcordChat: false
   ```
2. 完全退出并重开 DSH。
3. 打开任意 chat 会话，逐条核对（预期）：
   - 停在原生会话页，**不自动进夜聊页**；没有「进入夜聊室」按钮；没有夜聊样式（列表无圆点、排版正常）。
   - Network：只有一次 `GET /nightcord-at-25/config` → `200 {"enabled":false,"petEnabled":true}`；**不应有** `/record`、`/turn`、`/events`、`/stop` 请求。
   - Console 逐条执行，应全为 `null`：
     ```js
     document.querySelector('style[data-plugin-css="nightcord-at-25/page.css"]')
     document.querySelector('button[data-nightcord-entry]')
     document.querySelector('#nc-pet-slot')
     ```
   - 桌宠仍在（因为 `whiteMikuPet` 默认开）：`document.querySelector('canvas[data-pet]')` 存在，全局模式正常。
   - 皮肤回归：139 token、明暗切换、三色点按钮、侧栏、插件页与 1.0.2 无差异；Console 无本插件未捕获错误。
   - **截图**：`06-flag-off.png`。
4. **反向单项**：把 config 改成 `whiteMikuPet: false`（`nightcordChat` 不写 = 默认开）→ 重启 → 预期：夜聊正常（自动进入、可发一轮、样式在），但 `canvas[data-pet]` 为 null、Network 无 `/white-miku-pet/*` 请求。
5. **两者都关（可选）**：`config: { nightcordChat: false, whiteMikuPet: false }` → 重启 → 零注册：连 `/nightcord-at-25/config` 请求都没有。
6. **还原**：`cp cordis.patch.yml.bak-nightcord-test cordis.patch.yml` → 重启 → 确认自动进入、悬浮按钮、夜聊样式、桌宠全部回来。

**判定**：关闭后全程原生页面 + 皮肤与 1.0.2 一致 + 无夜聊请求（仅 `/config` 门控一次）；恢复后功能完整回来。

---

## 6. 错误降级

**步骤（方式 A，可控，推荐）**
1. 在 `cordis.patch.yml` 的 `nightcord-at-25` config 里临时指定一个不存在的模型路由：
   ```yaml
   - id: nightcord-at-25
     name: dsh-skin-nightcord-at-25
     config:
       provider: no-such-provider
       model: no-such-model
   ```
2. 重启 DSH → 进 chat 发「在吗」。
3. 预期：
   - 连续 2 次调用失败即中止（`MAX_CONSECUTIVE_FAILS = 2`），只尝试 2 个角色就停；
   - **不出现任何伪造台词**（页面只有用户那条消息）；
   - 输入恢复、停止按钮隐藏；
   - 横幅显示「房间安静了 · 这次没接上。再发一次试试」；
   - 记录：turn `status:"failed"`、`reason:"error"`；`lines` 每条 `text:""`、`error` 为映射后的码（`NO_MODEL` 等）；
   - Console：`[dsh-skin-nightcord-at-25] 模型调用失败： NO_MODEL ...`（或适配器返回的原始 code）。
   - **截图**：`07-error-banner.png`。
4. **方式 B（断网）**：删掉上面的 provider/model（恢复默认路由）→ 重启 → 断开网络 → 发「在吗」→ 预期同上横幅，记录 `lines[].error === "NETWORK"`；恢复网络后重发正常。
5. **还原**：确认 config 里没有残留的 `provider/model` 行 → 重启 → 发一句正常回复。

**失败排查**：若页面出现空白台词/「undefined」→ 记录看 `line.error` 是否非空（`isRenderableLine` 会过滤 `error != null` 的行）；若 1 次失败就整轮失败/或 3 次才停 → 检查 `consecutiveFails` 计数；若横幅没出现 → 看 SSE 是否收到 `turn` 事件、`hello.running` 对齐逻辑是否触发 `refreshRecord`。

---

## 7. 多窗口 409

**方式 A（服务端锁，最快，无需第二窗口）**
1. 在 chat 页发一条消息，进入生成中（7–10 s 窗口）后**立刻**在 Console 粘贴：
   ```js
   (async () => {
     const sid = (performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/nightcord-at-25/record')) || '').match(/sessionId=([^&]+)/)?.[1];
     const r = await fetch('/nightcord-at-25/turn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId: sid, text: '并发测试' }) });
     console.log('STATUS', r.status, await r.text());
   })();
   ```
2. 预期：`STATUS 409 {"error":"busy","message":"已有进行中的回合"}`；原回合不受影响、正常结束；记录里只有一个新 turn（没有「并发测试」那条）。
3. 等原回合结束再发一次同样请求 → 应返回 `202 {"turnId":"tN","status":"running"}`（说明锁已释放；测完记得停止它或等它结束）。

**方式 B（UI 双窗口）**
1. 用浏览器打开 DSH Web GUI（默认 `http://127.0.0.1:55626`，端口以实际为准）。需要登录 cookie 时：`python tools/gui_auth.py http://127.0.0.1:55626` 打印 `cookie 名 + 值`，在浏览器 DevTools → Application → Cookies 里手动添加，或直接用 `python tools/gui_shot.py shots/t13/xx.png` 的 playwright 会话。
2. 两个窗口都打开**同一个 chat 会话**（夜聊页）。
3. 窗口 A 发消息，生成中在窗口 B 输入文字并点发送。
4. 预期：
   - B 的 `POST /nightcord-at-25/turn` 返回 409；
   - B 界面保持「生成中」状态（placeholder「她们正在说话…」、停止按钮可见），**不出现第二条用户消息**；
   - 记录里仍只有一个 running turn，A 正常结束；之后两边都能正常再发。
5. **证据**：`08-409-console.png`（A 窗口 Console 的 409 输出）或 B 窗口 Network 截图 + 记录 turns 数量。

---

## 8. 桌宠：拖拽记忆 / 窄窗 / 穿透（截图确认）

**设计事实（排查用）**
- 全局模式（非夜聊页）：自由浮层，画布 300×386，`z-index: 9999`，位置记忆 `localStorage['white-miku-pet:pos']`（归一化 `{v:1, rx, ry}`）。
- 夜聊页槽位模式：`layout.panelInfo.activePanelId === 'nightcord'` 时吸附 `#nc-pet-slot`（`.nc-root` 内 `right:16px; bottom:84px; 300×386; pointer-events:none`），位置记忆 `localStorage['white-miku-pet:pos:nightcord']`；**视口宽度 ≥720 原尺寸、480–719 缩到 0.7、<480 隐藏**（隐藏时保留 WebGL 实例）。
- 穿透：canvas `pointer-events:none`，靠 `hitTest` 判定；悬停角色身体时 `html.wmp-hover`（cursor grab）；透明处点击落到下层元素。
- 诊断：`localStorage['white-miku-pet:diag']='1'` 后刷新，或 Console `__whiteMikuPetDiag(true)`；全局 `window.__whiteMikuPet`、`window.__whiteMikuPetFrames`。

**通用检查片段（Console）**
```js
(() => { const c = document.querySelector('canvas[data-pet]'); if (!c) return 'NO CANVAS'; const r = c.getBoundingClientRect(); const p = c.parentElement; return { rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], transform: getComputedStyle(p).transform, display: getComputedStyle(p).display, pos: localStorage.getItem('white-miku-pet:pos'), posNc: localStorage.getItem('white-miku-pet:pos:nightcord'), frames: window.__whiteMikuPetFrames }; })()
```

### 8.1 全局常驻 + 槽位吸附（基础）
1. 打开任意非 chat 会话（standard）或插件页 → 桌宠在右下角自由浮层显示。**截图**：`09-pet-global.png`。
2. 切到一个 chat 会话（夜聊页）→ 桌宠吸附到 `#nc-pet-slot`（消息区右下、输入区上方，右下角对齐）。**截图**：`10-pet-slot.png`。
3. Console 核对：
   ```js
   document.querySelector('#nc-pet-slot').getBoundingClientRect()
   ```
   预期 `width=300, height=386`；桌宠 `rect` 的右/下边 ≈ 槽位的右/下边（差 ≤2px），且 `getComputedStyle(slot).pointerEvents === 'none'`。

### 8.2 拖拽记忆（两套位置互不干扰）
1. **全局记忆**：在 standard 会话/插件页把桌宠拖到左侧（比如 x≈120）→ 松手。
   - Console：`localStorage.getItem('white-miku-pet:pos')` 变成 `{"v":1,"rx":0.0x,"ry":…}`；`posNc` 仍未变。
   - 按 `F5` 刷新 → 桌宠仍在左侧（记住位置）。
2. **夜聊记忆**：进夜聊页 → 桌宠回到槽位（或之前夜聊记忆位置）；把它拖到夜聊页的左上区域 → 松手。
   - Console：`localStorage.getItem('white-miku-pet:pos:nightcord')` 更新；`pos` 不变。
   - 刷新页面（仍在夜聊页）→ 桌宠停在刚才拖到的夜聊位置，**不回槽位默认**。
3. **两套切换**：点「返回普通对话」回原生页 → 桌宠回到全局记忆位置（左侧）；再「进入夜聊室」→ 回到夜聊记忆位置。
4. **重置**：Console 执行 `localStorage.removeItem('white-miku-pet:pos'); localStorage.removeItem('white-miku-pet:pos:nightcord'); location.reload()` → 全局回默认、夜聊页回槽位吸附。
5. 预期：拖拽结束才写记忆（拖动中 `localStorage` 不变）；`rx/ry` 在 0–1；两套键互不覆盖。

### 8.3 窄窗缩放 / 隐藏
1. 停在夜聊页，把 DSH 窗口拖窄到约 800px 宽 → 桌宠 1x（`rect` ≈ 300×386），仍贴槽位。
2. 继续拖到约 640px 宽（480–719）→ 桌宠缩到 **0.7x**（`rect` ≈ 210×270，仍右下对齐槽位）。**截图**：`11-pet-narrow-640.png`。
3. 继续拖到约 420px 宽（<480）→ 桌宠**隐藏**（`canvas[data-pet]` 仍在 DOM，但 `display:none`/不可见）。**截图**：`12-pet-narrow-420.png`。
4. 再拉宽回 ≥720 → 恢复 1x；期间 `window.__whiteMikuPetFrames` 持续增长（说明没销毁重建，只是隐藏/缩放）。
5. 回非夜聊页（全局模式）把窗口拖到 420px 宽 → 不缩放不隐藏（阈值只作用于夜聊页槽位模式）。
6. 说明：也可用 DevTools 设备工具栏（`Ctrl+Shift+M`）改宽度，但判定依据是 `window.innerWidth`，以实际拖窗口为准更真实。

### 8.4 点击穿透
1. 夜聊页把桌宠拖到与输入框/发送按钮或消息区重叠的位置（或全局模式拖到侧栏会话项上）。
2. 鼠标移到桌宠**透明背景**处 → Console `document.documentElement.classList.contains('wmp-hover')` 应为 `false`；点击 → 下层元素正常响应（聚焦输入框/点中按钮/切会话）。
3. 鼠标移到**角色身体**上 → `wmp-hover` 为 `true`、光标变 grab；按住拖动 → 可拖拽，松手不触发下层点击。
4. Console 辅助：
   ```js
   // 把 x,y 换成透明处的屏幕坐标
   document.elementFromPoint(x, y)   // 不应返回 canvas[data-pet]，而是下层元素
   ```
   **截图**：`13-pet-clickthrough.png`（桌宠盖住某个按钮/输入区、且下层被点中的状态）。

---

## 9. 回填与收尾

1. 把 1–8 项结果按 `T13-acceptance.md` 对应编号填写：`结果：通过/不通过`、`证据：现象 + 截图路径 + 记录/Console 关键行`。
2. 清理：还原 `cordis.patch.yml`（`cp cordis.patch.yml.bak-nightcord-test cordis.patch.yml`）并重启确认；可删掉测试用的 localStorage 键；测试会话记录可保留或删除。
3. 最后在仓库跑一遍门禁：`python tools/build_plugin.py --check`、`python tools/test_skin.py`、三条 `node --test`、`node tools/verify_pet_bundle.mjs`，确认无回归。
4. 全过后把 `docs/tasks/T13-live-acceptance.md` 状态行改为 `✅ 完成（日期）`，并把 `T13-acceptance.md` 的「汇总」填完（是否已还原 profile 等）。

---

## 10. 常见现象速查

| 现象 | 先查什么 |
|---|---|
| 发消息后没反应/一直「正在说话」 | Network `POST /turn` 状态码；记录最后一轮 `status`；Console 是否有 `模型调用失败` |
| 整轮 1–2 秒就 failed | 记录 `lines[].error`（`NETWORK`=消息格式/网络；`NO_MODEL`=路由不可用；`BAD_OPTION`=reasoning/maxTokens 参数） |
| 没自动进夜聊页 | `/nightcord-at-25/config` 的 `enabled`；当前会话预设是否 `chat`；Console `selectPanel 失败` |
| 找不到「进入夜聊室」按钮 | 是否已在夜聊页（按钮此时隐藏）；当前预设是否 chat；`document.querySelector('button[data-nightcord-entry]')?.style.display` |
| 夜聊页无样式 | `document.querySelector('style[data-plugin-css="nightcord-at-25/page.css"]')` 是否存在 |
| 桌宠不吸附槽位 | `#nc-pet-slot` 是否存在及其 rect；`window.innerWidth` 是否 <480（会隐藏）；`localStorage['white-miku-pet:pos:nightcord']` 是否残留旧坐标 |
| 改配置不生效 | 是否完全退出重开 DSH；`cordis.patch.yml` 缩进是否与已有条目一致；`id: nightcord-at-25` 是否拼对 |
