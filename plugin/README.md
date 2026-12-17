# dsh-skin-nightcord-at-25

「25時、ナイトコードで。」的 DSH 主题插件：把 DeepSeek Harness 界面换成凌晨一点的房间 ——
暗色是只有四个人的空房，浅色是同一间屋开了灯。同一份样式管明暗两套，跟随宿主外观设置；
标题栏那三颗夜标记圆点是**真按钮**，点一下切换暗/亮。

![暗色：凌晨一点只有四个人的房间](docs/preview-dark.jpg)

![浅色：同一间房间开了灯](docs/preview-light.jpg)

- 需要 DSH `>=0.3.0-rc.2` `<0.4.0-0`
- 换肤部分不动宿主文件、不联网、无远程资源；1.1.0 新增可关闭的夜聊室（仅调用你在 DSH 配置的模型，记录只存本机）；1.2.0 加入白初音独立 Agent、桌宠气泡对话、记忆与知识库总结
- 139 个 token 全部来自官方白名单，不新增 `--dsw-*`

## 夜聊室（1.1.0，默认开启）

在 `chat` 预设的会话里自动把主面板切到夜聊页：四位角色（宵崎奏 / 朝比奈真冬 / 东云绘名 / 晓山瑞希）围绕你的一句话
严格串行生成 2–3 轮台词（单句 ≤40 字）。会调用你在 DSH 里配置的当前模型（每条台词一次 `ctx.llm.stream`，`purpose: 'nightcord-chat'`，
压到最低 reasoning 档，`maxTokens: 320`，一轮 8–12 次串行调用，目标延迟 10–30 s，消耗模型额度）；记录只存本机
`<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`，可在侧栏两步确认清空；清空时默认先把旧记录备份为同目录的 `<sessionId>.<时间戳>.cleared.json` 再删除（设置项 `backupOnClear`，默认开；`cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { backupOnClear: false }` 可关闭，关闭后清空即直接删除）；模型调用不写入 DSH 会话日志（记录里保留 `usage` 与耗时）。

运行时设置：`~/.dsh/nightcord-at-25/settings.json`（`GET|POST /nightcord-at-25/settings`，白名单 `nightcordChat / whiteMikuPet / backupOnClear / mikuAutoMemory / crisisCare / mikuModel / mikuKnowledgeBase / petScale / petOpacity`，优先级高于 cordis 配置）；在桌宠身上右键可打开菜单切换这些开关与桌宠缩放/透明度/重置位置/诊断。`crisisCare` 默认关，`mikuAutoMemory` 默认开，`mikuModel` 留空即跟随 DSH 默认模型，`mikuKnowledgeBase` 默认「Nightcord 夜聊总结」。
关闭方式：在 `cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { nightcordChat: false }`；关闭后不注册路由与面板、不发请求，皮肤与 1.0.2 一致。
除模型调用外不联网、无遥测；页面样式、4 张头像与频道图标全部内联在 `client.js`（新增 123 KB，预算 300 KB；不内嵌字体，统一系统字体栈）。
角色台词由模型生成，不代表官方设定。

## 白初音 Live2D 桌宠（并入 1.1.0，默认开启）

原独立插件 `@local/white-miku-pet` 已并入本插件：全局常驻所有会话/面板；进入夜聊页自动吸附 `#nc-pet-slot`（槽位 300×386，窗口 <720px 缩到 0.7、<480px 隐藏），离开恢复全局位置。
保留单击/双击/拖拽与 14 个动作池、透明处点击穿透（不挡夜聊页输入/按钮）、z-index 9999、跟随宿主明暗主题；位置记忆分全局与夜聊页两套（`white-miku-pet:pos` / `white-miku-pet:pos:nightcord`）。
模型（4.7 MB）放在 `lib/assets/model/` 由宿主路由 `/white-miku-pet/*` 读取；桌宠 bundle（1.76 MB，含 Cubism Core + PixiJS + live2d-display）内联进 `client.js`（插件包约 7 MB）。
设置项 `whiteMikuPet`（默认开，独立于 `nightcordChat`）：`cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { whiteMikuPet: false }` 可关闭。
装合并版前先移除旧独立桌宠插件（`tools/pet_remove_standalone.ps1`）。1.2.0 起白初音的台词走独立说话气泡（见下），`petLines` 仍保持 `[]`，不做动作联动。

## 1.2.0 新增：白初音独立 Agent、气泡对话与记忆（默认开启）

- **独立 Agent**：新建独立会话 `miku-nightcord-at-25`（侧栏可见，标准 preset 带全部工具），人设来自 25时初音未来角色卡；模型默认跟随 DSH，可用 `mikuModel`（`provider:model` / `provider/model`）指定；修改只影响之后新建/重建的会话，`/miku/status` 会标出待生效，清空白Miku 会话或重载插件后生效。
- **桌宠气泡对话**：单击桌宠打开独立输入气泡，Enter 发送、Shift+Enter 换行、Esc/外部点击关闭；回复显示在跟随桌宠的说话气泡里（思考态由 miku-state 驱动）。私聊不写入夜聊记录，也不进入四人上下文。输入与总结只在当前夜聊室内可用：离开面板会清掉旧 sessionId，提交会被拒绝并提示，直到重新进入。SSE 断线后持续退避重连（最长 30s 一次）；断线会清掉思考态并提示，重连前提交会被拒绝；断线期间已经发出的回复不保证补发。
- **点名插话**：公开夜聊消息提到白初音（白miku / 白ミク / 白初音 / 初音未来 / 初音 / miku / ミク / hatsune）时她先插一句，再由四人照常回应；私聊对四人不可见，但白初音带最近 12 条公开台词作上下文，不会主动插话。点名插话计入整轮 90s 预算；stop 或插话超时会取消白初音这一轮，不会迟到再冒公开气泡。
- **本地记忆**：每轮成功后把「用户 → 白初音」摘要追加到 `~/.dsh/nightcord-at-25/miku/memory.md`（保存上限 8000 字，超出从最旧行裁剪；注入人设时同源上限、取最新完整行）；`mikuAutoMemory: false` 可关；清空会话（`POST /nightcord-at-25/miku/reset`）保留记忆。
- **知识库总结**：`POST /nightcord-at-25/miku/summarize`、私聊说「总结一下这次聊天」等、或右键菜单「总结本次聊天到知识库」→ 优先白初音生成 Markdown（失败本地模板兜底）写入知识库「Nightcord 夜聊总结」（`mikuKnowledgeBase` 可改名，不存在自动建库）。长会话只总结最近一段（transcript 最多 12000 字、落库正文最多 16000 字，超出会省略并写明），不做全量分块摘要。
- **桌宠右键菜单**：开关插件项（夜聊室 / 桌宠 / 清空自动备份 / 白初音自动记忆 / 危机关怀）、切成员在线、白初音快捷动作（清空会话 / 总结 / 模型设置）、桌宠重置位置 / 缩放 / 透明度 / 诊断。白Miku 正在回复（含排队回合）时清空会返回「稍后再试」且不打断当前回合。
- **网名、在线与用户资料**：消息头网名 K / 雪 / enana / Amia；点侧栏成员切换在线（离线不参与轮次）；用户消息头默认取 DSH 账号资料，`localStorage['nightcord-at-25:user']` 可覆盖（`NC.page.setUserProfile`）。
- **危机关怀（默认关）**：`crisisCare` 默认 `false`；开启后角色可在用户流露真实危机时跳出扮演给出通用关心（不含具体电话号码），关闭时不注入 `[CARE]` 流程。右键菜单或 `POST /nightcord-at-25/settings` 可切，下一轮生效。

## 安装

```bash
# 在 profile 目录里装（不是项目目录）
cd %USERPROFILE%\.dsh\profiles\desktop
npm install dsh-skin-nightcord-at-25
```

然后 DSH → **设置 → 插件** → 启用 `dsh-skin-nightcord-at-25`，无需重启。
之后点标题栏三色点，或走 **设置 → 通用 → 外观** 切换明暗（两者始终同步）。

不用 npm 也可以：把仓库的 `plugin/` 目录整个放进
`%USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-skin-nightcord-at-25\`。

## 冲突

- **与皮肤中心二选一**。检测到 `<html>` 上有 `data-dsh-skin` / `data-dsh-custom-theme`（别的皮肤已激活）时，
  本插件整体让位：不覆盖 token、不注入样式、不装按钮。对方撤掉后自动接管。
- **其它主题插件（Bloom 等）没有可检测标记**，只能人工保证同一时间只开一个，否则颜色与背景会混叠。

## 已知限制

- 浅色主题下代码块 / toast / tooltip 仍是深色底 —— 官方 shiki 调色板与静态浅色浮层的既有行为。
- 浅色 `state-success` 对画布 4.41:1（< 4.5），已知债。
- `:has()` 需要 Chromium 105+。
- 夜聊室：模型调用绕开 DSH 会话日志（用量/审计/导出不可见）；串行延迟目标 10–30 s；`[CARE]` 为通用建议不含具体热线号码（仅在开启设置项 `crisisCare` 时启用，默认关）；
  `chat` 会话里侧栏可能显示「未开始/无标题」或空白会话被复用（宿主行为）。
- 桌宠：仅显示/定位整合（无台词→动作/说话联动，`petLines` 恒 `[]`）；<720px 缩到 0.7、<480px 隐藏；模型 + bundle 使包体积约 7 MB。
- 素材（R8）：1.2.0 沿用 1.1.0 现状直接发布（维护者决定，见 `docs/npm-publish.md` §1.3）；`src/client/assets/` 的 4 张头像来自 `discord-clone.html` 的官方素材裁剪（原内嵌字体子集已移除，改系统字体栈）；
  公开分发前应替换为自绘/占位头像（见 `src/client/assets/README.md`）。

## 许可

BSD 3-Clause。非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联；
不含官方立绘、logo 或游戏截图。完整声明见 `NOTICE`。

更详细的实现说明、开发与门禁命令见 [`docs/DETAIL.md`](docs/DETAIL.md)。
