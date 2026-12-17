# dsh-skin-nightcord-at-25

「25時、ナイトコードで。」的 DSH 主题插件：把 DeepSeek Harness 界面换成凌晨一点的房间 ——
暗色是只有四个人的空房，浅色是同一间屋开了灯。同一份样式管明暗两套，跟随宿主外观设置；
标题栏那三颗夜标记圆点是**真按钮**，点一下切换暗/亮。

![暗色：凌晨一点只有四个人的房间](docs/preview-dark.jpg)

![浅色：同一间房间开了灯](docs/preview-light.jpg)

- 需要 DSH `>=0.3.0-rc.2` `<0.4.0-0`
- 换肤部分不动宿主文件、不联网、无远程资源；1.1.0 新增可关闭的夜聊室（仅调用你在 DSH 配置的模型，记录只存本机）
- 139 个 token 全部来自官方白名单，不新增 `--dsw-*`

## 夜聊室（1.1.0，默认开启）

在 `chat` 预设的会话里自动把主面板切到夜聊页：四位角色（宵崎奏 / 朝比奈真冬 / 东云绘名 / 晓山瑞希）围绕你的一句话
严格串行生成 2–3 轮台词（单句 ≤40 字）。会调用你在 DSH 里配置的当前模型（每条台词一次 `ctx.llm.stream`，`purpose: 'nightcord-chat'`，
压到最低 reasoning 档，`maxTokens: 320`，一轮 8–12 次串行调用，目标延迟 10–30 s，消耗模型额度）；记录只存本机
`<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`，可在侧栏两步确认清空；清空时默认先把旧记录备份为同目录的 `<sessionId>.<时间戳>.cleared.json` 再删除（设置项 `backupOnClear`，默认开；`cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { backupOnClear: false }` 可关闭，关闭后清空即直接删除）；模型调用不写入 DSH 会话日志（记录里保留 `usage` 与耗时）。

运行时设置：`~/.dsh/nightcord-at-25/settings.json`（`GET|POST /nightcord-at-25/settings`，白名单 `nightcordChat / whiteMikuPet / backupOnClear / mikuAutoMemory / mikuModel / petScale / petOpacity`，优先级高于 cordis 配置）；在桌宠身上右键可打开菜单切换这些开关与桌宠缩放/透明度/重置位置/诊断。
关闭方式：在 `cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { nightcordChat: false }`；关闭后不注册路由与面板、不发请求，皮肤与 1.0.2 一致。
除模型调用外不联网、无遥测；页面样式、4 张头像与频道图标全部内联在 `client.js`（新增 123 KB，预算 300 KB；不内嵌字体，统一系统字体栈）。
角色台词由模型生成，不代表官方设定。

## 白初音 Live2D 桌宠（并入 1.1.0，默认开启）

原独立插件 `@local/white-miku-pet` 已并入本插件：全局常驻所有会话/面板；进入夜聊页自动吸附 `#nc-pet-slot`（槽位 300×386，窗口 <720px 缩到 0.7、<480px 隐藏），离开恢复全局位置。
保留单击/双击/拖拽与 14 个动作池、透明处点击穿透（不挡夜聊页输入/按钮）、z-index 9999、跟随宿主明暗主题；位置记忆分全局与夜聊页两套（`white-miku-pet:pos` / `white-miku-pet:pos:nightcord`）。
模型（4.7 MB）放在 `lib/assets/model/` 由宿主路由 `/white-miku-pet/*` 读取；桌宠 bundle（1.76 MB，含 Cubism Core + PixiJS + live2d-display）内联进 `client.js`（插件包约 7 MB）。
设置项 `whiteMikuPet`（默认开，独立于 `nightcordChat`）：`cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { whiteMikuPet: false }` 可关闭。
装合并版前先移除旧独立桌宠插件（`tools/pet_remove_standalone.ps1`）。本期不做台词→桌宠联动，`petLines` 仍为 `[]`。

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
- 素材（R8）：1.1.0 仅本机自用，`src/client/assets/` 的 4 张头像来自 `discord-clone.html` 的官方素材裁剪（原内嵌字体子集已移除，改系统字体栈）；
  公开发布前必须替换为自绘/占位头像（见 `src/client/assets/README.md`）。

## 许可

BSD 3-Clause。非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联；
不含官方立绘、logo 或游戏截图。完整声明见 `NOTICE`。

更详细的实现说明、开发与门禁命令见 [`docs/DETAIL.md`](docs/DETAIL.md)。
