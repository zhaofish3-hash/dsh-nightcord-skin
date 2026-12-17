![暗色：凌晨一点只有四个人的房间，标题栏右侧三颗夜标记圆点](preview-dark.jpg)

![浅色：同一间房间开了灯，苍白淡紫底、深墨紫字](preview-light.jpg)

# 25时·Nightcord见 · DSH 主题插件

把 DeepSeek Harness（DSH）的界面换成「25時、ナイトコードで。」的同人配色：暗色是凌晨一点只有四个人的房间，
浅色是同一间屋开了灯 —— 苍白淡紫底、深墨紫字，**不反色**。同一份样式同时管明暗两套，
跟随宿主外观设置；标题栏那三颗夜标记圆点是**真按钮**，点一下就能在暗/亮之间切换。

- 插件 id：`dsh-skin-nightcord-at-25`　版本：`1.2.0`
- 需要 DSH `>=0.3.0-rc.2` `<0.4.0-0`
- 换肤部分不动宿主文件、不联网、无远程资源；1.1.0 新增可关闭的夜聊室（仅调用你在 DSH 配置的模型，记录只存本机）；1.2.0 加入白初音独立 Agent、桌宠气泡对话、记忆与知识库总结（见下文）

> 两套主题的并排示意（手绘）：
> ![暗色与浅色两套界面并排](preview.svg)

## 它做了什么

- **139 个 token 双主题覆盖**：只声明官方 335 白名单内的名字，全部走 `ctx.theme.overrideTokens`，
  不新增 `--dsw-*`，不写内联样式压宿主。
- **结构层补丁内联**：L3 的 patches（母题层、描边语法、输入卡、成员圆点等）在构建期烤进 `client.js`，
  作为**一个** `<style>` 注入，不请求任何静态资源。
- **三色点按钮**：在侧栏标题栏三色点的同一位置插入真实 `<button>`，可聚焦、可朗读
  （`aria-label` / `title` 随当前主题切换中英双语）；像素仍由 CSS 画，按钮本身透明。
- **兼容补齐**：把 `#root` 与 `body` 背景置透明、跟随宿主 `--shiki-background`、
  给 `[data-slot='sidebar']` 补 `data-dsh-surface` 章 —— 这几条皮肤中心会自动做，插件不经过它，得自己来。

## 夜聊室（1.1.0 新增，默认开启）

在 `chat` 预设的会话里，插件会把主面板切到「夜聊室」：四位角色（宵崎奏 / 朝比奈真冬 / 东云绘名 / 晓山瑞希）
围绕你发的一句话严格串行生成台词（每轮随机顺序、每人每轮最多一句、单句不超过 40 字），全部经 `ctx.llm.stream`
调用你在 DSH 里配置的当前模型（`purpose: 'nightcord-chat'`，会消耗模型额度）。记录只存本机
`<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`，可在侧栏两步确认清空；侧栏「返回普通对话」回到原生会话页。

关闭方式：在 `cordis.patch.yml` 的 `nightcord-at-25` 行下加 `config: { nightcordChat: false }`，
关闭后不注册路由、不注册面板、不发请求，皮肤行为与 1.0.2 完全一致。

## 1.2.0 新增：白初音独立 Agent 与夜聊室增强

- **白初音独立 Agent**：插件启动时创建独立会话 `miku-nightcord-at-25`（侧栏可见，带标准 preset 与全部工具）；人设来自 25时初音未来角色卡，并注入本地记忆。模型默认跟随 DSH，可在设置里用 `mikuModel`（`provider:model` / `provider/model`）指定；只影响之后新建/重建的会话，`GET /miku/status` 用 `model` / `pendingModel` / `modelPending` 标出当前与待生效，清空白Miku 会话（重读最新设置）或重载插件后生效。
- **桌宠气泡对话**：单击桌宠打开独立输入气泡，Enter 发送、Shift+Enter 换行、Esc/外部点击关闭；回复显示在跟随桌宠的说话气泡里（思考态由 `miku-state` 驱动，202 只表示入队）。这是私聊：不写入夜聊记录，也不进入四人的上下文。输入与总结只在当前夜聊室内可用：离开面板会清掉旧 sessionId，提交会被拒绝并提示，避免拿旧会话的公开历史/通道。SSE 断线会持续退避重连（500→1000→…→30000ms 上限），断线清思考态并提示，重连前提交会被拒绝；断线期间已经发出的回复不保证补发。
- **点名插话**：公开夜聊里消息提到白初音（白miku / 白ミク / 白初音 / 初音未来 / 初音 / miku / ミク / hatsune）时，她先插一句，再由四人照常回应；私聊内容对四人不可见，但白初音带最近 12 条公开台词作上下文，不主动插话。插话计入整轮 90s 预算；`stop` 或插话超时通过 signal 取消白初音这一轮，迟到事件不再推公开气泡或写记忆。
- **本地记忆**：每轮对话成功后自动把「用户 → 白初音」的摘要追加到 `<DSH_HOME>/nightcord-at-25/miku/memory.md`（保存上限 8000 字，超出从最旧行裁剪）；注入人设时共用同一上限，取文件末尾最新的完整行（不切半行、不取最旧头部）；`mikuAutoMemory` 可关；`GET /nightcord-at-25/miku/memory` 可读。清空会话（`POST /nightcord-at-25/miku/reset`）不会删除记忆。
- **知识库总结**：`POST /nightcord-at-25/miku/summarize`、私聊里说「总结一下这次聊天」等，或桌宠右键菜单「总结本次聊天到知识库」→ 白初音把公开夜聊整理成 Markdown 写进知识库「Nightcord 夜聊总结」（可用 `mikuKnowledgeBase` 改名，不存在会自动建库；白初音生成失败时用本地模板兜底）。长会话只取最新一段（transcript 上限 12000 字、落库正文上限 16000 字）；被省略的内容会在 prompt、模板和正文里写明，不做全量分块摘要。
- **桌宠右键菜单**：插件开关（夜聊室 / 桌宠 / 清空自动备份 / 白初音自动记忆 / 危机关怀）、成员在线开关、白初音快捷动作（清空会话 / 总结 / 模型设置）、桌宠重置位置 / 缩放 / 透明度 / 诊断。白Miku 正在回复或有排队回合时清空会返回 `409 busy`（稍后再试）且不打断当前回合。
- **网名、在线开关与用户资料**：消息头显示网名 K（奏）/ 雪（真冬）/ enana（绘名）/ Amia（瑞希）；点侧栏成员可切换上线/下线（离线不参与轮次，全部离线禁止发送）；用户消息头默认取 DSH 账号资料，可用 `localStorage['nightcord-at-25:user']` 覆盖（`NC.page.setUserProfile`）。
- **危机关怀（默认关）**：`crisisCare` 默认 `false`，关闭时房间规则只注入前 4 条，人设与指令不提 `[CARE]`/跳出扮演；开启后恢复第 5 条与 `[CARE]` 指令，白初音也追加关怀规则。可在右键菜单或设置里切换，下一轮生效。
- **运行时设置**：`<DSH_HOME>/nightcord-at-25/settings.json`，经 `GET|POST /nightcord-at-25/settings` 读写（也由右键菜单切换），优先级高于 `cordis.patch.yml`。9 个键：`nightcordChat`（默认 true）、`whiteMikuPet`（true）、`backupOnClear`（true）、`mikuAutoMemory`（true）、`crisisCare`（false）、`mikuModel`（`''`，跟随 DSH 默认）、`mikuKnowledgeBase`（`Nightcord 夜聊总结`）、`petScale`（1，范围 0.6–1.6）、`petOpacity`（1，范围 0.2–1）。

## 白初音 Live2D 桌宠（并入 1.1.0，默认开启）

原独立插件 `@local/white-miku-pet` 并入本插件：全局常驻；进入夜聊页时吸附 `#nc-pet-slot`（槽位 300×386，窗口 <720px 缩到 0.7、<480px 隐藏），离开恢复全局位置。
单击/双击/拖拽、14 个动作池、透明处点击穿透、z-index 9999、跟随宿主明暗主题均沿用原实现；位置记忆分全局与夜聊页两套。
模型（`lib/assets/model/`，4.7 MB）由宿主路由 `/white-miku-pet/*` 读取；桌宠 bundle（`src/pet/pet-bundle.js`，1.76 MB）内联进 `client.js`。
设置项 `whiteMikuPet` 默认开、独立于 `nightcordChat`；关闭方式同上（`config: { whiteMikuPet: false }`）。调试入口沿用 `white-miku-pet:diag` / `?wmp-diag=1` / `__whiteMikuPetDiag`。
装合并版前需用 `tools/pet_remove_standalone.ps1` 移除旧独立桌宠插件；1.2.0 起白初音的台词走独立说话气泡（见上），`petLines` 仍恒为 `[]`，不做动作联动。

## 安装

1. 把整个目录放到 profile 的 `node_modules`：

   ```
   %USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-skin-nightcord-at-25\
   ```

2. DSH → **设置 → 插件** → 启用 `dsh-skin-nightcord-at-25`（首次加载会立刻生效，无需重启）。
3. 切换明暗：点标题栏三色点，或走 **设置 → 通用 → 外观**（插件跟随宿主状态，两边始终一致）。

## 冲突与共存

- **与皮肤中心二选一**。检测到 `<html>` 上有 `data-dsh-skin` 或 `data-dsh-custom-theme`（其它皮肤已激活）时，
  插件**整体让位**：不覆盖 token、不注入样式、不装按钮、不动 body。对方撤掉后会自动接管。
- **其它主题插件（如 Bloom）只能靠人工约束**。它们不设可检测标记，插件看不见，同时开启会让颜色与背景混叠。
  请一次只开一个主题插件。

## 卸载

停用插件即可，清理是幂等的（会移除自己的 token 源、样式块、按钮与观察器，不碰别人的同名节点）。
确实不要了，再把目录从 `node_modules` 删掉。

## 已知限制

- 代码块、toast、tooltip 在浅色主题下**仍是深色底** —— 这是官方 shiki 调色板与静态浅色浮层的既有行为，皮肤沿用。
- 浅色主题的 `state-success` 对画布 4.41:1（< 4.5），是已知债，与纯 CSS 皮肤同源。
- `:has()` 需要 Chromium 105+；更老的引擎上空态 hero 的 `25:00` 会消失。
- 夜聊室：模型调用不写入 DSH 会话日志（用量/审计/导出不可见，记录内保留 `usage` 与 `ms`）；一轮 8–12 次串行调用目标延迟 10–30 s；
  `[CARE]` 为通用建议不含具体电话号码（仅在开启 `crisisCare` 时启用，默认关）。
- 素材（R8）：1.2.0 沿用 1.1.0 现状直接发布（维护者决定，见 `docs/npm-publish.md` §1.3）——4 张头像来自 `discord-clone.html` 的官方素材裁剪（字体子集已移除，统一系统字体栈）；公开分发前应替换为自绘/占位头像（清单见 `src/client/assets/README.md`）。

## 开发

`client.js` 是**生成物**，由 `skin/patches.css` + `skin/skin.css` + `docs/token-map.json` 烤出：

```bash
python tools/build_plugin.py           # 重建
python tools/build_plugin.py --check   # 门禁：token 指纹 / 花括号配平 / 无远程 URL / 运行时标记
node --test tools/test_plugin_runtime.mjs   # 6 个运行时场景（晚挂载、侧栏替换、冲突让位/接管、外来按钮、失败回滚）
```

改了仓库里的 `skin/` 而没重建，插件就会用旧样式且**不报错** —— CI 会拦。

## 许可与声明

本项目 BSD 3-Clause；非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联。
不含官方立绘、logo 或游戏截图。完整声明见 `NOTICE`。

---

## English summary

A DSH theme plugin that recolors the interface with the Nightcord at 25:00 fan palette — a dark 1 a.m. room
and the same room with the lights on, both from one stylesheet (139 allowlisted tokens, dual theme).
It declares its tokens through `ctx.theme.overrideTokens`, inlines the structural patches as a single
`<style>` block, and puts a real focusable `<button>` where the three title-bar dots are, so one click
toggles dark/light. 1.1.0 adds the Nightcord chat room and the White Miku Live2D pet; 1.2.0 adds an
independent White Miku agent with pet bubbles, mention-to-interject, local memory, knowledge-base
summaries, runtime settings and a pet context menu (all optional; see the Chinese sections above).

Install by dropping the folder into `%USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-skin-nightcord-at-25`
and enabling it under **Settings → Plugins**. Use it *instead of* the skin center: whenever another skin is
active (`data-dsh-skin` / `data-dsh-custom-theme` on `<html>`) the plugin stands down entirely and takes over
again once that skin is removed. Other theme plugins such as Bloom carry no detectable marker, so only one
theme plugin should ever be enabled at a time.

Requires DSH `>=0.3.0-rc.2` – `<0.4.0-0`. Uninstall = disable (cleanup is idempotent) and delete the folder.
BSD 3-Clause. Unofficial fan work; no official artwork, logos or screenshots are included.
