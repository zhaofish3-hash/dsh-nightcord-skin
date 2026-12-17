# T10 · 插件设置 `nightcordChat` 与 locale 文案

> 状态：✅ 完成（2026-12-17；其中 `page.js` 文案一处属前端参考实现，前端归属另一会话） ｜ 阶段：M3 ｜ 依赖：T06（客户端开关门控）、T07（`NC.STRINGS`） ｜ 预估：0.25 d
> 产出：`plugin/locale/zh.json`、`plugin/locale/en.json`、`plugin/src/client/page.js` 的 `NC.STRINGS` 定稿、开关端到端验证、`docs/tasks/notes/T10-settings.md`（关闭方式与文案清单）

## 背景

设置项 `nightcordChat` **默认开**（本轮拍板，D6）：仅 `chat` 预设会话自动进入夜聊页；设为 `false` 时行为必须与 1.0.2 完全一致（皮肤仍生效、不注册路由、不注册面板、不发请求）。同时插件包的展示元数据（`meta.title` / `meta.description`）还停留在"纯换肤"口径，需要如实描述新增的模型调用与本地记录；页面全部可见文案与求助资源文案也在本任务定稿。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §1 D6/D7、§5（开关与降级）、§8 R7/R8/R12。
2. `docs/tasks/README.md` §3.8（设置项约定）。
3. `plugin/locale/zh.json`、`plugin/locale/en.json`（现状）、`plugin/package.json`（`files` / 版本 / `dsh` 字段）。
4. `plugin/src/client/page.js`（T07：`NC.STRINGS` 键表）、`plugin/src/host/routes.js`（T05：`/config`）。

## 实现要求

### 1. 开关端到端验证（宿主 + 客户端）

- 宿主：确认 `plugin/index.js` 用 `config?.nightcordChat !== false` 读取；`cordis.patch.yml` 的 `nightcord-at-25` 行可带 `config: { nightcordChat: false }`。**不引入任何新依赖**（不 import `@deepseek-ai/schemastery` 等包）；若 T00 证实宿主支持零依赖的纯对象 `Config` 导出并能被插件页渲染成开关，可作为增强加上，否则保持"经 `cordis.patch.yml` 配置"并在文档写清。
- 客户端：`mountNightcord` 第一步 `GET config`，`enabled !== true`（含 404 / 网络失败）→ 零激活（不注册面板、不订阅、不改 DOM）。
- 验证用例（补进 `tools/test_nightcord_host.mjs` / `test_nightcord_client.mjs`，若 T05/T06 已覆盖可只补缺失项）：
  - 宿主 `apply(ctx, { nightcordChat: false })` → `webServer.register` 零调用、无文件写入；
  - 宿主 `apply(ctx, {})` / `{ nightcordChat: true }` → 正常注册；
  - 客户端 `/config` 返回 404 / `{enabled:false}` / 网络异常 → `selectPanel` 零调用；
  - `enabled: true` → 正常流程（引用 T06 用例）。

### 2. 文案定稿（`NC.STRINGS`，改值不改键）

- 校对 T07 全部键的中文文案（含 `busyClear`：生成中清空被拒时的提示）：语气贴合"凌晨一点的房间"（安静、克制、不卖萌、不客服腔）；错误文案必须含**原因 + 可操作提示**：
  - `quiet`："房间安静了"；`errTimeout`："等太久了，她们没接上话"；`errAuth`："模型鉴权失败，检查一下 DSH 的模型配置"；`errQuota`："模型额度用完了"；`errNetwork`："网络没连上"；`errNoModel`："没有可用的模型，先在 DSH 里选一个默认模型"；`errGeneric`："这次没接上"；`retryHint`："再发一次试试"。
- `care`（求助资源块，**固定文案、禁止具体电话号码**，避免编造/地区不符）：
  > 如果你现在真的很难受：先找身边信任的人说说话；如果情况紧急，请联系当地心理援助热线或专业机构。你不是一个人。
- `typing` 模板用 `{name}` 占位（T07 负责替换）；`empty`："这里只有你们五个人。"。
- 保持 `NC.STRINGS` 为纯数据对象，所有 T07 用到的键齐全（写一个测试：扫描 `page.js` 里 `STRINGS.` 的引用，确认都在对象里）。

### 3. 包元数据 `plugin/locale/*.json`

- `meta.title` 保持可识别（如 zh："Nightcord 夜聊室 · 25 时主题"；en："Nightcord at 25:00 skin & chat room"）。
- `meta.description` 如实写三件事：① 换肤（139 token、明暗切换）② 新增夜聊室（仅 `chat` 预设会话进入；会调用当前模型、生成的角色台词串行上屏）③ 记录只存本机 `<DSH_HOME>/nightcord-at-25/`，可关闭（`nightcordChat: false`）与清空。英文同步。
- 检查 `meta.detail` 指向的文档（`plugin/docs/DETAIL.md`）是否需要同步一句"含夜聊室功能"——若改，只加一段，完整重写留给 T14。

### 4. `docs/tasks/notes/T10-settings.md`

写清：关闭方式（`cordis.patch.yml` 片段）、`/config` 行为、`NC.STRINGS` 最终键值表、求助资源文案、遗留（如宿主无图形开关的说明）。

## 验收标准

- [ ] 开关用例全过（宿主 + 客户端两侧）；关闭路径零注册、零请求、零 DOM 改动。
- [ ] `NC.STRINGS` 无缺失键（测试通过）、无占位文案残留（如"占位"、"TODO"）、无具体电话号码。
- [ ] `plugin/locale/zh.json` 与 `en.json` 合法 JSON、键一致、`meta.title/description` 如实描述新功能。
- [ ] 未新增依赖；`plugin/package.json` 的 `files` 无需变更（locale 已含）。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不把默认开关改成关（已拍板默认开）；不在文案里写具体热线号码；不夸大功能（如"实时语音""云端同步"）。
- 不引入 i18n 框架或新依赖；不改 T07 的 DOM 结构与键名（只改值）。
