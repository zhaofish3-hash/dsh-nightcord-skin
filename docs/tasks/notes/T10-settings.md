# T10 产出：设置项 `nightcordChat` 与文案定稿

> 状态：✅ 完成（2026-12-17）

## 1. 开关端到端

| 侧 | 行为 | 实现位置 | 覆盖用例 |
|---|---|---|---|
| 宿主 | `config?.nightcordChat !== false` 为 `false` → 直接 return：不注册路由、不建 orchestrator、不写文件 | `plugin/index.js` `apply` | `tools/test_nightcord_routes.mjs`：`apply 在 nightcordChat=false 时零注册零副作用` |
| 宿主 | `apply(ctx, {})` / `{ nightcordChat: true }` → 注册 5 条路径（6 组方法+路径） | `plugin/index.js` + `routes.js` | 同上：`apply 注册 5 条路径（6 组 方法+路径）…` |
| 客户端 | 第一步 `GET config`，404 / `{enabled:false}` / 网络失败 → 不注册面板、不订阅、不 `selectPanel`、不改 DOM | `plugin/src/client/trigger.js` `mountNightcord` | `tools/test_nightcord_trigger.mjs`：`enabled !== true` / `config 404` / `fetch reject` 三态 |
| 客户端 | `enabled: true` → 正常进入/退出流程 | 同上 | `tools/test_nightcord_trigger.mjs` 其余用例 |

**关闭方式**（宿主未提供零依赖的图形开关，按 T00 结论保持经 `cordis.patch.yml` 配置）：

```yaml
- insert:
    - id: nightcord-at-25
      name: dsh-skin-nightcord-at-25
      config:
        nightcordChat: false
```

关闭后：`/nightcord-at-25/*` 全部 404（宿主回退），客户端视为关闭 → 与 1.0.2 行为逐项一致（皮肤仍生效）。

### 附：`crisisCare`（2026-12-18 新增，默认关）

- 语义：是否启用「危机关怀」——房间规则第 5 条（`[CARE]` 跳出扮演 + 求助建议）、末尾指令里的 `[CARE]` 说明、白Miku followup 的【补充规则】；默认 `false`（关闭时只注入前 4 条房间规则，人设正文不硬编码危机流程）。
- 实现：`settings.js` 白名单 `crisisCare`（boolean，默认 false）；`cards.js` 拆出 `ROOM_RULES_BASE` / `ROOM_RULES_CARE` / `roomRulesFor({crisisCare})`，`systemPrefix(id, {crisisCare})`；`prompt.js buildMessages({..., crisisCare})`；`orchestrator.js` 通过 `getSettings()` 每轮现读；`miku-agent.js buildUserText` 按 `getSettings().crisisCare` 追加【补充规则】；右键菜单「危机关怀（[CARE]）」开关。
- 覆盖用例：`test_nightcord_cards.mjs`（默认无第 5 条/开启才有）、`test_nightcord_prompt.mjs`、`test_nightcord_orchestrator.mjs`、`test_nightcord_miku_agent.mjs`、`test_nightcord_routes.mjs`（settings 默认值）、`test_nightcord_menu.mjs`。

### 附：`backupOnClear`（2026-12-17 新增，默认开）

- 语义：清空记录（`DELETE /nightcord-at-25/record`）时，先把旧记录归档为同目录 `<sessionId>.<时间戳>.cleared.json` 再删除；`backup:false`/`config: { backupOnClear: false }` 时直接删除（旧行为）。归档失败退回直接删除，保证清空本身成功。
- 实现：`store.clearRecord(sessionId, { backup })`（返回 `{ deleted, backup }`）；`routes.js` 读取 `config.backupOnClear !== false`；`index.js` 把 `cfg.backupOnClear !== false` 传进 `registerRoutes`。
- 响应：`200 { deleted: true, backup: "<sid>.<ts>.cleared.json" | null }`。
- 覆盖用例：`tools/test_nightcord_store.mjs`（`clearRecord：默认先归档…`）、`tools/test_nightcord_routes.mjs`（`DELETE /record 默认先备份为 .cleared.json；backupOnClear=false 时直接删除`）。
宿主支持 `config` 透传（`apply(ctx, config)` 第二参）；未引入 `@deepseek-ai/schemastery` 等新依赖，插件页暂无图形开关，属已知限制。

## 2. `NC.STRINGS` 最终键值表（`plugin/src/client/page.js`）

| 键 | 值 |
|---|---|
| `channelTitle` | `nightcord` |
| `channelSub` | `25時、ナイトコードで。` |
| `placeholder` | `说点什么…` |
| `placeholderBusy` | `她们正在说话…` |
| `send` | `发送` |
| `stop` | `停止` |
| `back` | `返回普通对话` |
| `clear` | `清空记录` |
| `clearConfirm` | `再点一次确认清空` |
| `busyClear` | `还在生成中，先停止再清空` |
| `empty` | `这里只有你们五个人。` |
| `typing` | `{name}正在输入…`（`{name}` 由页面替换为角色显示名） |
| `care` | `如果你现在真的很难受：先找身边信任的人说说话；如果情况紧急，请联系当地心理援助热线或专业机构。你不是一个人。` |
| `errTimeout` | `等太久了，她们没接上话` |
| `errAuth` | `模型鉴权失败，检查一下 DSH 的模型配置` |
| `errQuota` | `模型额度用完了` |
| `errNetwork` | `网络没连上` |
| `errNoModel` | `没有可用的模型，先在 DSH 里选一个默认模型` |
| `errGeneric` | `这次没接上` |
| `quiet` | `房间安静了` |
| `retryHint` | `再发一次试试` |

- 求助资源文案为**固定文案、无具体电话号码**（避免编造或地区不符）；`care` 行由模型输出 `[CARE]` 触发，页面用此固定块呈现。
- 测试 `tools/test_nightcord_page.mjs` 的 `T10 文案` 用例：扫描 `page.js` 中 `str('…')` 引用确认键齐全、无 `TODO/占位` 残留、无 5 位以上连续数字（电话号）。

## 3. 包元数据

- `plugin/locale/zh.json`：`meta.title` = `Nightcord 夜聊室 · 25 时主题`；`meta.description` 如实写三件事：换肤（139 token、明暗切换）、夜聊室（仅 chat 预设进入、调用当前模型、串行生成台词）、记录仅存本机 `<DSH_HOME>/nightcord-at-25/` 且可关闭/清空。
- `plugin/locale/en.json`：英文同步。
- `plugin/docs/DETAIL.md`：新增「夜聊室（1.1.0 新增，默认开启）」一节（功能、模型调用与本地存储披露、关闭方式）；完整文档重写留给 T14。

## 4. 遗留

- 插件页暂无 `nightcordChat` 图形开关（需经 `cordis.patch.yml` 配置）；若后续确认宿主支持零依赖 `Config` 导出，可升级为 schema。
- `plugin/README.md`、`README.md`、`README.zh.md`、`CHANGELOG.md` 的功能披露与版本号由 T14 统一更新。
