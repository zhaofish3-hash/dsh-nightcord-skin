# 审计修复真实冒烟执行文档（v1.2.0 · DSH 0.3.0-rc.2 桌面端）

> 代码快照：`main` @ `28a1a20`（在 `b5d55f8` 的审计修复上，补了真机冒烟发现的 `stopSse` 未捕获 Promise 拒绝；文档提交不算代码变更）
> 适用：Windows / DSH Desktop `0.3.0-rc.2` / 插件 `dsh-skin-nightcord-at-25@1.2.0`
> 关联修复：`CHANGELOG.md` 的「未发布 — 2026-12-18（v1.2.0 审计修复）」
> 性质：步骤与判据 + 2026-12-18 首轮实机结果摘要（证据在 `D:\dsh-smoke\2026-12-18\evidence\smoke-report.md`，不入库）。

## 0. 范围与边界

**要验证的**：新宿主代码真的加载；白Miku 私聊主链路正常；空房间总结不会留下永久「…」；离开夜聊室后不再借旧会话发私聊/总结；白Miku 正在回复时清空会话会被拒绝且不打断；可选地验证 SSE 重连、模型待生效、点名插话停止。

**不在这里重复做的**：F-01 记忆注入方向、F-06 仅有 cordis 显式模型的 `/turn`、F-08 长记录/单条超长总结、F-09 注释、F-11 构建脚本——这些由 `tools/test_nightcord_*.mjs` / `build_plugin.py --check` / `verify_pet_bundle.mjs` 覆盖（见 §6 覆盖矩阵），真机冒烟成本太高且不容易得到确定判据。

**红线**：

- 不 push、不 publish、不改版本号、不改 `plugin/` 源码或 `client.js`（除非真机发现缺陷，另开修复并重跑全部门禁）。
- 不用 PATH 里的 `dsh`：只读核对时 `C:\Users\Lenovo\.local\bin\dsh.exe` 是旧的 `0.2.2-rc.5`。本机桌面版自带 CLI 是：
  `C:\Users\Lenovo\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd` → `0.3.0-rc.2`。
- 证据里有聊天内容、路径、账号名：**只存 `D:\dsh-smoke\`，不要 commit，不要贴进公开报告**；需要回填时截断/脱敏。
- 冒烟产生的真实回合会写入本机 `%USERPROFILE%\.dsh\nightcord-at-25\`；开始前做一份冷备份（§2），但**不要测完把整个目录盖回去**（会丢掉测试期间的新数据）。

**时间**：必做 S0–S4 约 20–40 分钟（模型等待占大半）；可选 S5–S7 再加约 15–25 分钟。S1/S3/S4 会真实调用模型并消耗额度。

**首轮实机结果（2026-12-18，`b5d55f8`）**：S0、S1、S2、S3（行为）、S4 均为 PASS；**Console 清洁条件 FAIL**——离开夜聊室时 `stopSse` 的 `reader.cancel()` Promise 拒绝未被捕获。已在 `28a1a20` 修（`miku-bubble` 的 stop/pump 与 `store-client` 的 pump 三处都挂号 `.catch`），回归在 `tools/test_nightcord_client.mjs`（99/99）。

**复测已完成（2026-12-18 18:17，重启后 `28a1a20`）**：在 `work` 复用会话 T 并重选聊天模式回夜聊页；先用 fetch 探针确认 `GET /miku/events?sessionId=<smokeSid>` 拿到 200，再点 `#nc-back`。窗口级 `unhandledrejection` 捕获数组为空；清空 Console 后再复跑一次，也无 `AbortError`（`panel:false`，`entry:true`）。**S3-B 的 Console 清洁复测 PASS**；证据 `D:\dsh-smoke\2026-12-18\evidence\smoke-retest-after-fix.md`。S5–S7 仍未做。

---

## 1. 开始前检查（PowerShell，只读）

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'

git status -sb
# 期望工作区干净

git log --oneline -3
# 期望头部包含：28a1a20 fix(client): swallow rejected reader.cancel while stopping SSE

git merge-base --is-ancestor 28a1a20 HEAD; $LASTEXITCODE   # 0（28a1a20 是 HEAD 的祖先）
git diff --name-only 28a1a20..HEAD -- plugin tools .github
# 期望无输出（之后只允许 docs 变更）；若列出代码文件，说明又有代码改动：重新跑门禁并把这之后的 commit 写进报告
(Get-Content plugin\package.json -Raw | ConvertFrom-Json).version   # 1.2.0

$smokeCli = Join-Path $env:LOCALAPPDATA 'Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
& $smokeCli --version                   # 0.3.0-rc.2
```

确认桌面 profile 装的是**工作区这份代码**（2026-12-18 核对时就是；若不一致先停下来，不要跑旧 `tools/t13_install.ps1`）：

```powershell
$profileDir = Join-Path $env:USERPROFILE '.dsh\profiles\desktop'
$profilePkg = Get-Content (Join-Path $profileDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$profilePkg.dependencies.'dsh-skin-nightcord-at-25'
# 期望：link:D:/remove/dsh-nightcord-skin/plugin

Get-Item (Join-Path $profileDir 'node_modules\dsh-skin-nightcord-at-25') -Force |
  Select-Object LinkType, Target
# 期望：SymbolicLink，Target = D:\remove\dsh-nightcord-skin\plugin
```

若上面不是这个值：记「BLOCKED：profile 未指向工作区」，**不要继续**；先按原来的安装方式还原/问用户。

本地自动门禁（与真机无关，但作为「代码是同源构建」的基线；约 15 秒）：

```powershell
node --test tools/test_nightcord_host.mjs       # 209 pass / 0 fail
node --test tools/test_nightcord_client.mjs     # 99 pass / 0 fail
node --test tools/test_plugin_runtime.mjs       # 6 pass / 0 fail
node tools/verify_pet_bundle.mjs                # 校验通过
python tools/build_plugin.py --check            # exit 0
```

---

## 2. 一次性准备

### 2.1 建冒烟目录并做数据备份

```powershell
$smokeRoot = 'D:\dsh-smoke\2026-12-18'
New-Item -ItemType Directory -Force -Path (Join-Path $smokeRoot 'work'),(Join-Path $smokeRoot 'evidence') | Out-Null
$profileDir = Join-Path $env:USERPROFILE '.dsh\profiles\desktop'

$liveData = Join-Path $env:USERPROFILE '.dsh\nightcord-at-25'
$dataBefore = Join-Path $smokeRoot 'data-before'
if (-not (Test-Path $dataBefore)) { Copy-Item -LiteralPath $liveData -Destination $dataBefore -Recurse }
Copy-Item -LiteralPath (Join-Path $profileDir 'package.json') -Destination (Join-Path $smokeRoot 'desktop-package.before.json') -Force
```

> `data-before` 与 `evidence` 可能含真实聊天内容，**不要放进仓库**。下面回填时只写证据相对路径与脱敏后的关键输出。

### 2.2 重新启动 DSH，建专用测试会话

1. 完全退出 DSH Desktop（托盘退出；任务管理器确认没有 DeepSeek Harness 残留）再打开。**必须重启**，否则运行中的还是旧宿主/旧客户端模块。
2. 新建会话：工作区选 `D:\dsh-smoke\2026-12-18\work`（空目录；如果当前 DSH 不支持自定义工作区，就用一个空白测试工作区，别用主项目），预设选 **聊天模式 / chat**。预期自动进入夜聊室（看到 `[data-nc-panel="nightcord"]`）。
3. `F12`（或 `Ctrl+Shift+I`）打开 DevTools；Console 过滤框输入 `nightcord`；Network 勾选 Preserve log，过滤框输入 `miku`。

### 2.3 确认「加载的是修复后的代码」

Console 依次执行（相对 URL 可用）：

```js
await (await fetch('/nightcord-at-25/config')).json()
// 期望 {enabled:true, petEnabled:true}

var smokeStatus = await (await fetch('/nightcord-at-25/miku/status')).json();
smokeStatus
// 期望含 pendingModel 与 modelPending 两个新字段（旧源码没有）：
// {ready:true, sessionId:'miku-nightcord-at-25', model:{provider,model,...}, pendingModel:{...},
//  modelPending:false, presetMounted:true, busy:false, lastError:null}

document.querySelector('[data-nc-panel="nightcord"]') !== null   // true
!!document.querySelector('canvas[data-pet]')                   // true（桌宠已挂载）
```

- 若 `status` 没有 `pendingModel` / `modelPending`：**STOP（BLOCKED）**——加载的不是 `b5d55f8` 的宿主代码（检查 profile 链接、是否完全重启）。
- 记下 `smokeStatus.model`（当前实际模型路由，供 §S5 用）。
- 别把 `status.sessionId`（白Miku 自己的固定 DSH 会话 id `miku-nightcord-at-25`）和后面 §S3 从 `/record?sessionId=` 取到的夜聊室业务会话 `smokeSid` 混用。
- 如果 Console 里能访问 `NC`，顺手打印 `NC.client.state`（不强制，不能访问也不影响判定）。

---

## 3. 必做项

### S0 基线：加载与正常进入

**操作**

1. 上面的 §2.3 全过。
2. 看 Console 是否有 `[dsh-skin-nightcord-at-25]` 开头的 warn/error；看页面夜聊室样式是否正常（紫调、消息区、输入框）。

**PASS**：`/config`=enabled、panel 存在、pet canvas 存在、status 有新字段、无本插件未捕获错误。
**证据**：`status` 的字段名 + `model`、`/config` 的 JSON；Console 无错误截图。

---

### S1 白Miku 私聊正常链路（同时看思考态来源）

**操作**

1. 单击桌宠 → 打开输入气泡（`[data-nc-miku-ask-input]`），输入：
   `冒烟-01：请只回复「收到」两个字。` → 点发送（`[data-nc-miku-ask-send]`）或 Enter。
2. 看 Network：`POST /nightcord-at-25/miku/say` → 202。**202 回来时不应立刻出现「…」**（这是修复点，202 只表示入队）。随后收到服务端 `miku-state {thinking:true}` 时才应出现 `[data-nc-miku-bubble].nc-miku-bubble-thinking`（内容是 `…`）。
3. 等回复气泡。回复出现后 `miku-state false` 应让「…」消失；回复文本按自身时长消失。
4. 等 `busy` 变 false 后，在 Console 查：

   ```js
   (await (await fetch('/nightcord-at-25/miku/status')).json()).busy   // false
   var smokeMemory = await (await fetch('/nightcord-at-25/miku/memory')).json();
   ({ chars: smokeMemory.chars, hasSmoke01: String(smokeMemory.text).includes('冒烟-01') })
   // 期望 hasSmoke01:true（默认 mikuAutoMemory=true）
   ```

**收尾**：按 Esc 关闭输入气泡（下一项重新打开）。

**PASS**

- 有真实的非系统回复气泡，回复不伪造；Network 有 202，最终 `busy:false`；
- `202` 时还没有思考态，`miku-state true` 后才有「…」；
- 回复结束后最终无 `…` 残留；
- `memory` 返回的新增行含「冒烟-01」。

**FAIL 判别**：202 后马上出现「…」但无后续 `miku-state` 兼容（说明客户端旧代码或回退）；回复不到、`busy` 永真、memory 没增行。
**证据**：Network 的 `/miku/say` 状态码 + 202 响应体；Console 的两个对象；截图 `S1-reply.png`（脱敏）。

---

### S2 空房间「总结一下这次聊天」：只会系统提示，不会永久「…」

> 做 S2 之前不要发夜聊室公开消息；S1 的私聊不写 record，所以当前夜聊记录仍是空的。

**操作**

1. 单击桌宠打开气泡，发送：`总结一下这次聊天`。
2. 看 Network：`POST /nightcord-at-25/miku/say` → **202**，响应体带 `{"action":"summarize",...}`（异步总结）。
3. 等系统气泡出现，文本应是 `总结没写成：empty`（或带更具体 `message` 的等价失败提示，系统样式/灰色斜体）。
4. 等这个系统气泡自然消失（按字数 2.6s 起、最长 12s；等 15s 足够）。再等 1s，看 DOM：
   ```js
   !!document.querySelector('[data-nc-miku-bubble].nc-miku-bubble-thinking')   // 期望 false
   document.querySelector('[data-nc-miku-bubble]')                             // 期望 null
   ```

**PASS**：系统失败提示出现并消失；**消失后没有 `…` 思考态残留**，也没有新的 `POST /miku/say` 被自动重发。
**FAIL**：系统气泡消失后 `…` 常驻（M1 回归）。
**证据**：`[data-nc-miku-bubble]` 的 `textContent`/className 截图；`/miku/say` 202 的响应体。

**收尾**：按 Esc 关闭输入气泡（下一项从夜聊页的输入框发公开消息）。

---

### S3 夜聊一轮 → 离开夜聊室 → 切普通会话 B：旧会话不串

**操作 A：先给会话 T 留一条夜聊公开记录**

1. 在夜聊页输入并发送一句普通的话（**不要点名白Miku**），例如：
   `冒烟-02：今天有点累，大家简短回我一句。`
2. 等这一轮四人回复完成（会真实调用 4 人，约 10–30 秒；可看 Network 的 `/nightcord-at-25/events` 或页面状态）。记下当前夜聊 sessionId：
   ```js
   var smokeSid = [...performance.getEntriesByType('resource')]
     .map(e => e.name).filter(n => n.includes('/nightcord-at-25/record?sessionId='))
     .map(n => decodeURIComponent((n.match(/[?&]sessionId=([^&]+)/) || [])[1] || ''))
     .filter(Boolean).pop();
   smokeSid
   ```
   读记录确认它是 `done`（把 `smokeSid` 放进路径）：
   ```js
   var smokeRecord = await (await fetch('/nightcord-at-25/record?sessionId=' + encodeURIComponent(smokeSid))).json();
   (smokeRecord.record.turns.slice(-1)[0] || {}).status   // 期望 'done'
   ```

**操作 B：离开夜聊室**

3. 点夜聊页左上「返回普通对话」（`#nc-back`）。现在应停在原生会话页。
4. 在桌宠身上**右键** → 菜单（`[data-nc-miku-menu]`）→ 点「总结本次聊天写入知识库」（`[data-nc-menu-item="miku:summarize"]`）。
   - 期望状态行（`[data-nc-menu-status]`）：`请先进入夜聊室再总结`。
   - Network **不应有新的** `POST /nightcord-at-25/miku/summarize`。
5. 单击桌宠打开输入气泡。打开时就应看到提示：`会话还没就绪，先进入夜聊室再试`。输入 `给B的草稿`，回车：
   - **不应有** `POST /nightcord-at-25/miku/say`；
   - 输入框仍保留 `给B的草稿`，提示仍是先进入夜聊室。
6. 如果 Console 能访问 `NC`，顺手确认 `NC.client.state.sessionId === null` 且 `attached === false`（不能访问则跳过，用 Network 与 DOM 作判据）。

**操作 C：切到另一条普通会话 B**

7. 在侧栏切到一条 **standard / 非 chat** 的会话 B（可以是新建的普通会话，别用真实重要会话）。重复第 4、5 步：
   - 右键总结仍是「请先进入夜聊室再总结」，无 `/miku/summarize`；
   - 气泡发送被拒、无 `/miku/say`、草稿还在；
   - Network 里**不出现** `miku/events?sessionId=<smokeSid>` 的旧会话新连接或重试。

**操作 D：回到会话 T，重新进入夜聊室（按 2026-12-18 实机行为修订）**

8. 切到 B 后再看侧栏：T 这种「只有插件记录、没有 DSH user message」的 blank 会话不会列出。回到 `work` 工作区，点「在“work”中新建会话」——DSH 会复用同一个 blank 会话（`localStorage['dsh.sessions.current']` 回到 `smokeSid`），但**会把预设重置为 standard**；在 hero 里把「标准模式」重新选成「聊天模式」。
   - 若你的环境里侧栏能直接点回 T：照常点回，并在停在原生页时点「进入夜聊室」（`button[data-nightcord-entry]`）。
   - 两种路径最终都应看到 `[data-nc-panel="nightcord"]`。
9. Network 应重新出现 `GET /nightcord-at-25/record?sessionId=<smokeSid>` 200 与 `GET /nightcord-at-25/miku/events?sessionId=<smokeSid>` 200/EventStream（同一个 id；记录还在，所以先前的夜聊记录应恢复）。
10. 打开气泡：等 `hello` 后提示应清空（不再挂着先进入夜聊室的提示），且「…」不会残留。若 Console 可访问 `NC`，`NC.client.state.sessionId === smokeSid`。

> 实机记录（2026-12-18）：点击 `#nc-back` 曾触发 `Uncaught (in promise) AbortError: BodyStreamBuffer was aborted at stopSse`；这是 `b5d55f8` 的缺陷，已由 `28a1a20` 修。修后复测已通过：先确认 SSE 200 再点 `#nc-back`，连续两次 Console 均无 AbortError（`smoke-retest-after-fix.md`）。

**PASS**：B 中的所有「不应有请求」都成立；回到 T 后 SSE 重新连上、提示清空；夜聊记录没被切到别的会话。
**FAIL**：离开后仍发 `miku/say` 或 `miku/summarize`；切到 B 后旧 SSE 仍连/重试；B 中总结仍成功。
**证据**：Network 过滤 `miku` 的请求列表（标注离开前/后/切 B/回 T 的时间线）；菜单状态行文本；`smokeSid`、`smokeRecord.turns[-1].status`；Console 可访问时的 `NC.client.state`。

---

### S4 白Miku 正在回复时点「清空白Miku 会话」：先 409，空闲后再成功

**操作**

1. 在夜聊页 T，单击桌宠打开气泡，发送一个会花几秒的私聊，例如：
   `冒烟-03：请用大约三句话描述此刻的夜聊室。`
2. **趁回复还没回来**（看到 `…` 或 `busy:true` 时），先按 Esc 关闭输入气泡（不会取消已在进行的回复），再在桌宠身体上右键 → 菜单 → 点「清空白Miku 会话」（`[data-nc-menu-item="miku:clearSession"]`）。
   - 期望状态行：`清空失败：白Miku 正在回复，请稍后再清空会话`；
   - Network：`POST /nightcord-at-25/miku/reset` → **409**，响应里有 `{"error":"busy","message":"白Miku 正在回复，请稍后再清空会话"}`；
   - 原回复**仍应到达**（不是被吞掉/断开），结束后 `busy:false`，没有新 `…` 卡住。
3. 等回复完成后，再右键 → 清空白Miku 会话：
   - 期望状态行 `已清空白Miku会话`；`POST /miku/reset` → 200 `{"ok":true}`；
   - 之后可再发一句短私聊并收到回复（确认重置后会话能重建）。
4. 顺手核对记忆没被清掉（可选）：`GET /miku/memory` 仍含 `冒烟-01`。

**PASS**：进行中 reset 是 409 + `busy` 提示，原回合正常完成；空闲 reset 是 200，之后私聊可用。
**FAIL**：进行中 reset 200 / 把原回合打断 / 原回复丢失 / 空闲 reset 失败。
**若没有抓到进行中的窗口**：只能记 `BLOCKED：未命中时序`，不能写 PASS；可换更长一点的提示重试一次。
**证据**：两次 `/miku/reset` 的请求/响应（状态码+body）；回复气泡截图；`/miku/status` 的 `busy`。

---

## 4. 可选针对性验证（有时间再做；只影响对应条的记录，不影响核心 PASS）

### S5 模型状态：真实模型与待生效（F-10）

**仅在你确定一个可用的替代 `provider:model` 时做第 3 步；否则只做第 1–2 步并在回填写 N/A。**

1. 打开右键菜单，等它加载完 `/miku/status`：模型项 `[data-nc-menu-item="miku:model"]` 的完整文本期望是
   `模型：<当前 provider>:<当前 model>`（与 §2.3 `smokeStatus.model` 一致，不是一个已保存但没生效的值）。
2. Console：
   ```js
   var smokeStatus2 = await (await fetch('/nightcord-at-25/miku/status')).json();
   ({ model: smokeStatus2.model, pendingModel: smokeStatus2.pendingModel, modelPending: smokeStatus2.modelPending })
   // 未改设置时应 model 与 pendingModel 的 provider/model 相同，modelPending:false
   ```
3. （可选，替换为可用路由）右键菜单 → 模型 → 输入 `provider:model` → 确定。
   - 期望状态行：`模型已保存；清空白Miku 会话或重载插件后生效`；
   - 菜单模型项变成 `模型：<旧> → <新>（待重置）`（或当前实际 → 目标）；`/miku/status` 的 `modelPending:true`；
   - 此时正在跑的会话仍用旧模型；**不是热切换**。
4. 空闲时右键 → 清空白Miku 会话（200）→ 再开菜单：模型项应是 `模型：<新>`（不再有「待重置」）；`/miku/status` 的 `model` 已是新路由，`modelPending:false`。
5. 若改了模型：测试后把原值改回（原为空串就输入空串），再做一次空闲清空让设置生效；在回填写「已还原 / 原值」。

**PASS**：菜单/status 的「当前 → 待重置 → 清空后生效」一致；没有在保存瞬间清掉会话或热切模型。
**证据**：保存前后菜单文本三张（或 Console 的 status 对象）；reset 的 200。

---

### S6 SSE 断线重连（F-03，故障注入）

> 目标：确认旧的「重试 2 次就永久停连」不再发生，并且断线后能自动恢复。核心 S1–S4 不依赖这一项。

1. 在夜聊页 T、Network 里已有一条 `miku/events?sessionId=<smokeSid>` 的 EventStream。
2. 在 DevTools 里阻止该请求：Chrome DevTools 常见做法是
   - Network 面板里右键任意 `/nightcord-at-25/miku/events...` 请求 → **Block request URL**；或
   - DevTools 的 **Network request blocking** 标签 → 添加 `*nightcord-at-25/miku/events*` 模式。
3. 触发一次新的 SSE 连接：点「返回普通对话」再点「进入夜聊室」（或在 chat 会话间切走再切回 T）。这会走 `detach` / `attach` → `connectSse`。
4. 保持阻止至少 5 秒，观察 Network（或 Console 看 `performance` 的 resource 条目）：
   ```js
   [...performance.getEntriesByType('resource')]
     .filter(e => e.name.includes('/miku/events')).map(e => ({ t: Math.round(e.startTime), d: Math.round(e.duration) }))
   ```
   期望能继续看到重试请求（约 0.5s、1s、2s、4s 的退避；旧代码会在第 2 次后彻底停）。仅看到 1–2 次就停且不再来 → **FAIL**。
5. 保持阻止时打开气泡：提示应是 `连接中断，正在重连…请稍后再发送`；输入并按 Enter **不发 POST `/miku/say`**（草稿保留）。
6. 移除阻止规则（取消勾选或删除 pattern），不要刷新页面。等下一次自动重试（最长约 30s 一次）：应看到新的 `miku/events` 200 + EventStream；Open 气泡提示变空（hello 清提示）。
7. 重连后发一条短私聊（如 `冒烟-04：收到请回「好」。`）→ 应收到回复，不再卡「…」。

**PASS**：阻止期间有持续退避重试；未连接时拒绝发送；取消阻止后自动恢复，提示清除，能再次收到真实回复。
**FAIL**：第 2 次后不再请求；重连后仍卡「…」；必须刷新页面才能恢复。
**BLOCKED**：DevTools 阻止不了既有 SSE / 切换会话无法触发新连接时，记录并停止该项，别算 PASS。
**证据**：Network 的 `/miku/events` 列表时间线、Console resource 条目、提示文本。

### S6b 断线/切换时思考态清掉（短）

1. 在 T 给白Miku 发私聊，等 `[data-nc-miku-bubble]` 出现 `nc-miku-bubble-thinking`（「…」）。
2. 在侧栏切到一条 **非 chat** 的会话 B（会 detach 夜聊，关闭 SSE）。
3. 等待约 500ms 后 Console：
   ```js
   document.querySelector('[data-nc-miku-bubble]')   // 期望 null（「…」已清）
   ```
   切回 T 后不应残留「…」。旧实现会卡住。
4. 若 Console 能访问 `NC`：离开时 `NC.client.state.sessionId === null`。

**PASS**：切走后 `…` 消失；回到 T 重新进入夜聊室后可正常发。
**证据**：切走前后 `[data-nc-miku-bubble]` 的状态。

### S7 点名插话期间 stop（F-05，可选）

1. 在夜聊页 T 发：`白Miku，你在吗？用一句话回答就好。`
2. 一看到白Miku 的思考/插话开始（或发送后马上）点输入区右侧停止 `#nc-stop`。
3. 期望：`POST /nightcord-at-25/stop` → 200 `{"stopped":true}`；此 turn 记录为 `aborted` / `reason:"user"`；之后不再有新的四人台词。
4. 继续保持页面 60–70 秒，确认不会在白Miku 的底层任务结束后再冒出她的公开气泡（幽灵台词）。给 `record` 的 `turns[-1].mikuLines` 看是否没有新增。
5. `60–70s` 后没有幽灵气泡，`record` 最后一条 `status:"aborted"` → PASS。

**注意**：这一项对点击时序敏感，也不容易从截图证明「将来不会」；抓不到就写 `BLOCKED：未在插入前触发 stop`。自动测试已覆盖取消/超时，不要为它卡住整轮冒烟。

---

## 5. 收尾、回填与判定

### 5.1 收尾

```powershell
# 只读核对：测试期间没有改到仓库（除允许的空白）
git -C D:\remove\dsh-nightcord-skin status -sb
```

- 没有改代码时，`git status -sb` 应仍和开始前一样（本文件提交之后；若你只跑了冒烟，不应有 tracked 改动）。
- **不要**把 `data-before` 覆盖回 `%USERPROFILE%\.dsh\nightcord-at-25`；它只是冷备份。若要删冒烟会话的数据，先确认路径是**本次 smoke 的 `smokeSid`** 对应的 `<smokeSid>.json`（以及 `miku/memory.md` 中本次新增的行先看过再决定，别误删用户记忆）。
- 若 S5 改过 `mikuModel`：改回原值并做一次空闲清空（或说明为什么没还原）。
- 关掉 DevTools 的请求阻止规则（很重要，否则下次页面还会断 SSE）；恢复 Network 面板默认。
- 可选：删除 `D:\dsh-smoke\2026-12-18\work` 仅在确认没有其他内容时；证据目录留着供回填。

### 5.2 回填表（把结果复制到你自己的报告；不要覆盖本模板）

| 项 | 结果（PASS / FAIL / BLOCKED / N/A） | 证据（脱敏，文件/关键输出） |
|---|---|---|
| S0 启动加载（status 新字段 + 无错误） |  |  |
| S1 私聊链路 + 自动记忆 |  |  |
| S2 空房间总结不残留「…」 |  |  |
| S3 离开/切 B 不串旧会话，回 T 重连 |  |  |
| S4 忙着清空 409、空闲成功 |  |  |
| S5 模型当前/待生效（可选） |  |  |
| S6 SSE 阻止/重试/恢复（可选） |  |  |
| S6b 切走清思考态（可选） |  |  |
| S7 点名 stop 无幽灵（可选） |  |  |

### 5.3 总判定

- **核心 PASS**：S0、S1、S2、S3、S4 全部 PASS，Console 无本插件未捕获异常。
- 任一条 **FAIL**：记下复现步骤/请求状态/Console 原文/现象；不要当场改代码把它盖过去——按新的修复流程处理并重跑 §1 自动门禁。
- **BLOCKED** 不是 PASS：等环境或时序可重试再补；补不上就在报告里写「未验证」。
- 可选 S5–S7 只回答对应针对性问题；它们未做不影响「核心冒烟 PASS」，但不能写「全部真机验证完成」。

### 5.4 失败时至少留这些证据

- 发生时间（本地时，精确到秒）与操作步骤；
- Network：方法、路径（带 sessionId 即可）、状态码、响应体前 500 字符（脱敏）；
- Console：过滤 `nightcord` 后的原文（最多整段）与截图路径；
- DOM：`document.querySelector('[data-nc-miku-bubble]')?.textContent`、`...className`、`[data-nc-miku-ask-hint]?.textContent`；
- 记录：只贴 `turn.status` / `reason` / `rounds[].lines[].error` 等字段摘要，不贴整段聊天原文；记录文件在 `%USERPROFILE%\.dsh\nightcord-at-25\sessions\<smokeSid>.json`。

---

## 6. 审计修复 ↔ 验证方式对照

| 审计项 | 这次真实冒烟能验什么 | 其余靠什么 |
|---|---|---|
| F-01 记忆注入取最新整行 | S1 只验 `/miku/memory` 正常追加，不验 prompt 方向 | `node --test tools/test_nightcord_miku_agent.mjs`、`test_nightcord_miku_memory.mjs` |
| F-02 离开夜聊室串旧会话 | **S3 必做** | `test_nightcord_store_client.mjs`、`test_nightcord_miku_bubble.mjs`、`test_nightcord_menu.mjs` |
| F-03 SSE 永久停连 / 思考态卡死 | S1 + S2 + S6/S6b | `test_nightcord_miku_bubble.mjs` |
| F-04 reset 与回合竞态 | **S4 必做**（忙 409） | `test_nightcord_miku_agent.mjs`、`test_nightcord_routes.mjs` |
| F-05 点名插话 stop/超时 | S7 可选（只看 stop 无幽灵） | `test_nightcord_orchestrator.mjs`、`test_nightcord_miku_agent.mjs` |
| F-06 显式模型路由门禁 | S0 只验 status；不在桌面真实切换 DSH 默认模型 | `test_nightcord_routes.mjs`（apply + 无默认模型 + cfg 路由）、`miku_agent` 同源测试 |
| F-07 门禁接线 | §1 自动门禁实跑 | `.github/workflows/skin-check.yml` 首次 CI 实跑仍未发生 |
| F-08 总结长度上限 | S2 避开空房间早退；不构造长记录 | `test_nightcord_miku_summary.mjs`（12000/16000、截断/省略） |
| F-09 250ms 轮询注释 | 无需真机 | 注释/文档检查 |
| F-10 mikuModel 待生效/默认键 | S0 status + S5 可选 | `test_nightcord_miku_agent.mjs`、`test_nightcord_menu.mjs` |
| F-11 构建脚本写源文件 | 无需真机 | `build.mjs` 临时副本验证 + `verify_pet_bundle.mjs`；完整 bundle 重生成未在本机验证 |

## 7. 常见现象速查（本轮新增）

| 现象 | 先查 |
|---|---|
| `/miku/status` 没有 `pendingModel` / `modelPending` | 加载的不是 `b5d55f8` 宿主：profile 链接？是否完全重启？ |
| 离开夜聊室后气泡仍然发 `POST /miku/say` 并成功 | 客户端旧模块还在缓存：是否完全重启；`plugin/client.js` 是否由 `python tools/build_plugin.py` 重建 |
| 空房间总结后一直「…」 | M1 回归：202 之后又被客户端点亮 thinking；看 `[data-nc-miku-bubble]` 的 className |
| 正在回复时点清空返回 503 或 200 | 期望 409 `busy`；503 说明还是旧的 `miku-agent/routes`；200 打断原回合 = FAIL |
| 阻止 `/miku/events` 后只重试不到 3 次就没了 | F-03 回归：看是否还在用 [500,1000] 并 `return` 的旧 `scheduleSseReconnect` |
| 回到夜聊室看见 `NC.client` 为 undefined | `NC` 是构建 IIFE 的顶层 const，Console 不一定能取到；不是失败判据，用 DOM/Network 看 |
| 切走再回来仍提示「会话还没就绪」 | 应在 `miku-state` hello 后清掉；看 Network 有没有新 `/miku/events?...` 200 与 hello 帧 |
| DevTools 阻止规则忘了关 | 菜单/Console 不受影响，但页面不会自动重连；收尾时记得移除 `*miku/events*` 模式 |

---

*文档快照：`plugin/client.js` 字符数 2,078,271、文件字节数 2,135,396、sha256 `26eeb71b948ec8ce73a0abccf28481ec7696db7c555e858ae6cb930aeaebb14d`（`28a1a20` 构建）。若 `python tools/build_plugin.py --check` 报 `client.js 未更新`，说明快照已变，以当次 `--check` 输出为准。*
