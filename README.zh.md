# 25时·Nightcord见 · DeepSeek Harness 皮肤

> 「凌晨一点，只有四个人的空房间。」
> 明暗双主题 —— 同一个房间：夜里只有屏幕亮着；白天，灯开了。

**非官方同人作品**：与 SEGA / Colorful Palette / Crypton Future Media / DeepSeek 均无关联。
不含官方立绘、logo、游戏截图或品牌元素；「プロジェクトセカイ カラフルステージ！ feat. 初音ミク」（PJSK）
及其角色、名称、设定、游戏内画面的权利归其权利人所有。

![暗色 · 长对话](skin/preview/dark-long.jpg)
![浅色 · 长对话](skin/preview/light-long.jpg)

## 是什么

一套给 DeepSeek Harness（DSH）Web GUI / 桌面端用的皮肤（无构建、无远程资源）；
1.1.0 起插件包内含可关闭的「夜聊室」（仅调用你在 DSH 配置的模型，记录只存本机，见下方「夜聊室」一节）；
1.2.0 起加入白初音独立 Agent（桌宠气泡、点名插话、本地记忆、知识库总结）。
主线是 **`main`**：皮肤 v0.5.1（纯 CSS + 一份受信 `hooks.mjs`，三色点一键换肤），
**外加**独立插件 `plugin/`（适用于直接加载插件、不用皮肤中心的宿主）。
主线自 2026-12-03 起也作为 Release 发布（`v0.5.1`，Latest）；**不想要自签脚本**的用 tag `v0.4.1`
（纯 CSS、13 个文件、无 JS 无 hooks），同一套配色。见下方「两种产物」。
气质取材自 25 时（Nightcord）的「空 SEKAI」：深紫夜色、细线、大留白；白天的版本是同一间房间开了灯——
`#F5F5F9` 苍白淡紫底、深墨紫字，**不反色**。

- **明暗双主题**：同一套 CSS，`:root` 浅色基础 + `body[data-ds-dark-theme]` 暗色覆盖；跟随 DSH 外观设置切换。
- **官方紫阶（P3）**：暗色侧栏 / 标题栏 / 输入条 `#3E365A`、消息区 `#4F4869`、浮起层 `#6B6680`、
  正文纯白 —— 全部由官方作业風景画面**像素采样**得到（`docs/design-facts.md §P3.1`）。
- **25:00 母题**：会话头部右上与空态标题下方各一处 `25:00`（等宽数字，不跳）。
- **空 SEKAI 底纹**：自绘线稿 SVG 作 hero 背景（暗色 α .12、浅色 α .30，`cover` 满幅、不挡交互）。
- **Nightcord 招牌母题（P3）**：标题栏右上三色圆点（青 / 黄 / 品红）；「>」分组前缀；
  空态静止缺口环；选中态 = 整条填充（无左侧色条）。
- **侧栏字标（P4）**：顶栏显示 `nightcord` —— 宿主原字标是矢量图，皮肤用 CSS 在**原位**生成纯文本
  （字阶沿用原槽位计算值，位置起点 x=45 不变）；不改宿主任何文件。
- **月牙笑脸与官方标题（P5/P6/P8）**：侧栏品牌标与空态标题标的鲸鱼 → **自绘「月牙 + 笑脸」**（大圆被小圆内切覆盖、右中留缺口、双眼落在小圆中心，颜色随主题）；
  空态标题「探索未至之境 / 预览版」→ 官方原文「**25時、ナイトコードで**」。
- **三色点 = 一键换肤（P9，本分支与 `v0.5.0` 分支有）**：三颗点是真的按钮（可聚焦、可朗读、
  命中区 39×21、像素仍由 CSS 画）；`main` 公开版保持纯 CSS 装饰，换肤走宿主外观设置。
- **细节**：输入卡底缘 1px 静默线 + focus 亮线 + 12px 圆角；用户轮左缘 2px 信号条；侧栏成员 4px 圆点（按会话 UUID 稳定哈希分配，**装饰映射，非角色归属**）。
- **字体**：官方 Noto Sans 栈（SC / JP）+ 0.02em 字距 + 等宽数字。
- **动效克制**：hover 80ms / 按下 40ms 的官方档位，只做颜色与描边，`prefers-reduced-motion` 下关闭。
- **token 纪律**：`skin.css` 只声明官方 335 白名单内的 139 个 token，不新增 `--dsw-*` 名字。
- 主强调 `#884499` 只给选中态 / 当前项 / 徽标；辅助紫只给焦点（浅色 `#9B6BFF` / 暗色 `#D9CCFF`）。

### 一键安装（推荐）

从 [Releases](https://github.com/zhaofish3-hash/dsh-nightcord-skin/releases) 下载 `nightcord-at-25-v<版本>-setup.zip`，完整解压后双击 `install.cmd`：
它会把皮肤放进 `%USERPROFILE%\.dsh\skins\nightcord-at-25`，并把随包的**皮肤中心**插件（Apache-2.0，第三方）
解到 `%USERPROFILE%\.dsh\bundles\@linxin666\dsh-client-ui-skin-center`，不用另外下载任何东西。
然后在 DSH 里点两下：

1. **设置 → 插件 → 添加插件** → 选上面那个 `dsh-client-ui-skin-center` 目录（已装皮肤中心就跳过）；
2. **设置 → 皮肤中心** → 「25时·Nightcord见」→ 应用。

已经装了皮肤中心的，用 `nightcord-at-25-v<版本>.zip`（只有皮肤，13 个文件）就够。

### 插件安装（不需要皮肤中心）

插件已发布到 npm：[`dsh-skin-nightcord-at-25`](https://www.npmjs.com/package/dsh-skin-nightcord-at-25)。

```bash
cd %USERPROFILE%\.dsh\profiles\desktop
npm install dsh-skin-nightcord-at-25
```

然后在 **设置 → 插件** 里启用，无需重启。


`plugin/` 是自包含的 DSH 插件包。整目录放到 profile 的 `node_modules`
（`%USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-skin-nightcord-at-25`），再到**设置 → 插件**启用。
它自带内联的 token 与 patches，皮肤中心可以保持停用——但**同时只能开一个主题插件**（其它主题插件不带
可检测标记，冲突闸门看不见它们）。

## 夜聊室（1.1.0，默认开启）

插件包 `plugin/` 1.1.0 起新增「夜聊室」：在 **`chat` 预设**的会话里自动把主面板切到夜聊页，四位角色（宵崎奏 / 朝比奈真冬 / 东云绘名 / 晓山瑞希）
围绕你发的一句话严格串行生成 2–3 轮台词（单句 ≤40 字，每人每轮最多一句）。

- **会调用模型**：每次台词调用一次 `ctx.llm.stream`（`purpose: 'nightcord-chat'`，压到最低 reasoning 档，`maxTokens: 320`），
  使用你在 DSH 里配置的当前模型，会消耗模型额度；一轮 8–12 次串行调用，目标延迟 10–30 s。
- **记录只存本机**：`<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`（默认 `~/.dsh/nightcord-at-25/`），
  可在侧栏两步确认清空；**清空时会先把旧记录备份为同目录的 `<sessionId>.<时间戳>.cleared.json` 再删除**（默认开启；不需要可在
  `cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { backupOnClear: false }` 关闭，关闭后清空即直接删除）；不写 DSH 会话日志（用量/审计/导出看不到这些调用，记录里保留 `usage` 与耗时）。
- **除模型调用外不联网**：无遥测、无远程资源；页面样式与头像全部内联在 `client.js` 里（新增 123 KB，预算 300 KB；不内嵌字体，统一系统字体栈）。
- **情绪危机保护（可开关，默认关）**：设置项 `crisisCare`（默认 `false`）；开启后，用户流露出真实危机时角色会跳出扮演给出关心（`[CARE]`），页面追加固定的通用求助建议（不含具体电话号码）；关闭时房间规则只保留前 4 条，不注入 `[CARE]` 流程。可在桌宠右键菜单「危机关怀（[CARE]）」或 `settings.json` / `POST /nightcord-at-25/settings` 打开。
- **网名、在线开关与用户资料（1.2.0）**：消息头显示网名 K（奏）/ 雪（真冬）/ enana（绘名）/ Amia（瑞希）；点击侧栏成员可切换上线/下线（全局 `localStorage['nightcord-at-25:online']`，默认全在线；离线者不参与轮次，全部离线时禁止发送）。用户消息头默认取 DSH 登录账号资料（`GET /nightcord-at-25/me`，best effort），可用 `localStorage['nightcord-at-25:user']`（`{ name, avatar }`）覆盖（`NC.page.setUserProfile`）。
- **白初音独立 Agent 与气泡对话（1.2.0）**：独立会话 `miku-nightcord-at-25`（侧栏可见，标准 preset 带全部工具，人设来自 25时初音未来角色卡）；模型默认跟随 DSH，可用 `mikuModel`（`provider:model` / `provider/model`）指定；只影响之后新建/重建的会话，改了之后 `/miku/status` 会显示待生效，清空白Miku 会话或重载插件后生效。单击桌宠打开独立输入气泡（Enter 发送、Shift+Enter 换行、Esc/外部点击关闭），回复显示在跟随桌宠的说话气泡里；私聊不写入夜聊记录、不进入四人上下文。输入与总结只在当前夜聊室内可用：离开面板会清掉旧 sessionId，提交会被拒绝并提示。气泡 SSE 断线后持续退避重连（最长 30s 一次）；断线会清掉思考态并提示，重连前提交会被拒绝；断线期间已经发出的回复不保证补发。公开夜聊里点名她（白miku / 白ミク / 白初音 / 初音未来 / 初音 / miku / ミク / hatsune）时她先插一句、四人照常回应；她带最近 12 条公开台词作上下文，不会主动插话。点名插话计入整轮 90s 预算；stop 或插话超时会取消这一轮，不会迟到再冒公开气泡。`GET /nightcord-at-25/miku/events`（SSE）、`POST /nightcord-at-25/miku/say`、`GET /nightcord-at-25/miku/status`。
- **本地记忆与知识库总结（1.2.0）**：每轮成功后把「用户 → 白初音」摘要追加到 `~/.dsh/nightcord-at-25/miku/memory.md`（保存上限 8000 字，超出从最旧行裁剪；注入人设时共用同一上限，取最新完整行；`mikuAutoMemory` 默认开）；`GET /nightcord-at-25/miku/memory` 可读；清空会话（`POST /miku/reset`）保留记忆。`POST /nightcord-at-25/miku/summarize`、私聊说「总结一下这次聊天」、或桌宠右键菜单「总结本次聊天到知识库」→ 优先白初音生成 Markdown（失败用本地模板兜底）写入知识库「Nightcord 夜聊总结」（`mikuKnowledgeBase` 可改名，不存在自动建库）。长会话只总结最近一段（transcript 上限 12000 字、落库正文上限 16000 字，会注明省略），不做全量分块摘要。
- **运行时设置与右键菜单（1.2.0）**：`~/.dsh/nightcord-at-25/settings.json`（`GET|POST /nightcord-at-25/settings`）优先级高于 `cordis.patch.yml`。9 个键：`nightcordChat`（true）、`whiteMikuPet`（true）、`backupOnClear`（true）、`mikuAutoMemory`（true）、`crisisCare`（false）、`mikuModel`（`''`，跟随 DSH）、`mikuKnowledgeBase`（`Nightcord 夜聊总结`）、`petScale`（1，0.6–1.6）、`petOpacity`（1，0.2–1）。在桌宠身上右键可弹出菜单切换这些开关、成员在线、白初音快捷动作（清空会话 / 总结 / 模型设置）与桌宠重置位置 / 缩放 / 透明度 / 诊断。`mikuModel` 改完不会热切当前会话：菜单显示「当前 → 待生效」，清空或重载后生效。白Miku 正在回复（含排队回合）时清空会返回 busy 且不打断当前回合。
- **关闭方式**：在 `cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { nightcordChat: false }`；关闭后不注册路由与面板、不发请求，
  皮肤行为与 1.0.2 一致。夜聊页的「返回普通对话」可随时回到原生会话页；回到原生页后，右上角会出现「进入夜聊室」悬浮按钮可再进入（空白会话也显示）。
- **桌宠空位**：页面保留 `#nc-pet-slot` 稳定挂载点（1.1.0 起由桌宠占用）与记录字段 `petLines`（仍恒为空；1.2.0 气泡不使用它）。
- **素材声明（R8）**：1.2.0 沿用 1.1.0 现状直接发布（维护者决定，见 `docs/npm-publish.md` §1.3）；4 张头像来自 `discord-clone.html` 的官方素材裁剪（原内嵌字体子集已在前端重做中移除，改系统字体栈），
  进一步公开分发前应替换为自绘/占位头像（见 `plugin/src/client/assets/README.md`）。
- **角色台词由模型生成**，不代表官方设定；夜聊室为同人二创功能，与官方无关。

## 白初音 Live2D 桌宠（并入 1.1.0，默认开启）

原独立插件 `@local/white-miku-pet` 已并入 `dsh-skin-nightcord-at-25`（源码 `plugin/src/pet/`、模型 `plugin/lib/assets/model/`、打包产物 `plugin/src/pet/pet-bundle.js`）：

- **全局常驻**：所有会话/面板都显示；进入夜聊页时自动吸附到 `#nc-pet-slot`（槽位扩大为 300×386；窗口 <720 px 缩到 0.7，<480 px 隐藏），离开恢复全局位置。
- **交互**：单击/双击/拖拽与原有动作池（14 个动作）不变；透明区域点击穿透（alpha 命中测试），不拦截夜聊页输入/按钮；z-index 9999；拖拽结束写位置记忆——全局与夜聊页各一套（`white-miku-pet:pos` / `white-miku-pet:pos:nightcord`）。
- **主题**：跟随宿主明暗主题（`ctx.theme` / `theme/change`），模型本色不变。
- **开关**：设置项 `whiteMikuPet`（**默认开**，独立于 `nightcordChat`）；在 `cordis.patch.yml` 的 `nightcord-at-25` 行加 `config: { whiteMikuPet: false }` 可关闭桌宠。`GET /nightcord-at-25/config` 返回 `{ enabled, petEnabled }`。
- **资源**：模型（4.7 MB，moc3/贴图/14 动作/physics3/model3）由宿主路由 `/white-miku-pet/*` 从 `plugin/lib/assets/model/` 读取（默认鉴权）；桌宠 bundle（1.76 MB，含 Cubism Core + PixiJS + live2d-display）内联在 `plugin/client.js`，使插件 zip 约 7 MB。
- **调试**：`localStorage['white-miku-pet:diag']='1'` / `?wmp-diag=1` / `__whiteMikuPetDiag(true|false)`；`window.__whiteMikuPet`、`window.__whiteMikuPetFrames`、`data-white-miku-pet`、`canvas[data-pet]` 原样保留。
- **安装注意**：装合并版前先移除旧的独立桌宠插件（运行 `tools/pet_remove_standalone.ps1`），否则会出现两只桌宠且 `/white-miku-pet` 路由冲突。
- **本期范围**：只做显示/定位整合，不做夜聊台词→桌宠动作/说话联动，记录字段 `petLines` 仍恒为 `[]`。

## 手动安装

前置：DSH Web GUI（`skin/` 纯 CSS 路径实测 `0.2.2-rc.5`；`plugin/` 插件包现要求 `>=0.3.0-rc.2 <0.4.0-0`）+ 皮肤中心
[`@linxin666/dsh-client-ui-skin-center`](https://www.npmjs.com/package/@linxin666/dsh-client-ui-skin-center) `0.4.22+`。

1. 把本仓库的 `skin/` 目录拷到 `%USERPROFILE%\.dsh\skins\nightcord-at-25`（仓库根也提供 `sync.ps1` 自动同步）；
2. GUI → 设置 → Web 扩展 → 皮肤（Skin Center）→ 选中「25时·Nightcord见」→ 应用；
3. 切换明暗：设置 → 通用设置 → 外观 → 浅色 / 深色 / 跟随系统（皮肤跟随宿主主题）。

## 分支

| 分支 / ref | 内容 | 用途 |
|---|---|---|
| `main` | **主线**：皮肤 v0.5.1（15 个文件，含 `hooks.mjs`）**+ `plugin/` v1.2.1** | 默认分支，clone 即此 |
| `dev` | 开发分支，发布时快进到 `main` | 日常开发 |
| tag `v0.4.x` | 纯 CSS 分发版：13 个文件，无 JS 无 hooks | 对外分享 / Release 资产 |
| tag `v0.5.0` | 不含插件的自用皮肤 | 历史 |

`hooks.mjs` 把标题栏三色点变成一键换暗/亮的按钮。宿主对用户目录皮肤的 hooks 有信任门禁，
本仓库的锁是**自签**的——不等于经过官方市场审查，所以对外分发的是纯 CSS 的 tag 版本。

`plugin/` 是同一套皮肤的 DSH 插件包（`dsh-skin-nightcord-at-25@1.2.1`，要求 DSH `>=0.3.0-rc.2 <0.4.0-0`），不依赖皮肤中心即可运行：
token 与 patches 内联、自带三色点按钮、检测到别的皮肤激活时整体让位。构建与验收见
[`PLUGIN-HANDOFF.md`](PLUGIN-HANDOFF.md)。
`plugin/client.js` 是**生成物**，由 `skin/patches.css` + `skin/skin.css` + `docs/token-map.json` 烤出——
改了那几个文件就用 `python tools/build_plugin.py` 重建（CI 会拦过期）。

## 目录结构

```
skin/               皮肤本体（可直接分发）
  skin.json         清单 v2：明暗说明、preview 空态一对、attribution、facets.client（P9）
  skin.css          生成物：:root（light 139 条）+ body[data-ds-dark-theme]（dark 139 条）
  patches.css       L3 结构补丁（light 基础 + dark 覆盖，无 [class*=] 哈希类名）
  hooks.mjs         P9 受信脚本：三色点一键切换宿主明暗（唯一 JS 通道）
  dsh-market.provenance.json  可执行身份锁（宿主 hooks 信任门禁需要，自签）
  assets/           自绘 empty-sekai.svg（空态线稿，17,316 B）+ nightcord-moon.svg（月牙笑脸）
  preview/          4 张 1440×900 预览：明暗 × 空态 / 长对话
  LICENSE           本项目 BSD 3-Clause 许可原文（随皮肤分发）
  NOTICE            非官方同人声明 + 底座 BSD-3 原文
plugin/             独立 DSH 插件包（v1.2.1）：生成的 client.js，token 与 patches 内联
  package.json      dsh.bundle 指向 patch、dsh.client 声明注入；cordis.patch.yml 插入一个条目
docs/               设计规格与验收：design-facts（唯一数值依据）、token-map（双值源）、
                    git-push（推送指南）、task-report（任务报告）、交付规格、验收报告
tools/              校验 / 生成 / 截图 / token 快照 / 发布（release.py）/ 验收工具
dist/               打包产物（不入库）：tag 的 v0.4.x 分发版 / 皮肤 v0.5.1 / 插件 v1.2.1 zip
shots/              验收截图（留在本机，不入库）
refs/               内部参考图（.gitignore，不随仓库与皮肤分发）
```

## 开发与校验

```powershell
python tools\check_skin.py --skin skin          # 契约校验（manifest / token 白名单 / URL / 计数）
python tools\test_skin.py                       # 本地断言（38 项）
python tools\build_plugin.py --check            # 插件包门禁：token 指纹 / 花括号配平 / 无远程 URL
python tools\build_setup.py --ref v0.4.1        # 从 tag 打 setup 包（皮肤 + 皮肤中心）
node --test tools/test_plugin_runtime.mjs       # 插件运行时契约（6 个场景）
python tools\gen_skin_css.py --check            # skin.css 与 token-map.json 逐字节一致
python tools\gen_skin_css.py                    # 由 docs/token-map.json v2.0 重新生成双块 skin.css
python tools\dump_tokens.py --theme dark|light  # token 快照（官方缺失 / 颜色语义残留）
python tools\capture_screens.py                 # 8 屏验收截图
python tools\capture_preview.py                 # 4 张 preview（明暗 × 空态 / 长对话，1440×900）
pwsh -File sync.ps1                             # 同步到本机皮肤目录并激活
```

设计文档索引：
[`HANDOFF.md`](HANDOFF.md)（全量交接，换 harness/换人先读）·
[`docs/design-facts.md`](docs/design-facts.md)（v2.5.3，唯一数值依据）·
[`docs/token-map.md`](docs/token-map.md)（v2.0，139 token 明暗双值）·
[`docs/p2-delivery-spec.md`](docs/p2-delivery-spec.md) ·
[`PROGRESS.md`](PROGRESS.md) ·
[`docs/p0-acceptance.md`](docs/p0-acceptance.md) /
[`docs/p1-acceptance-batch1.md`](docs/p1-acceptance-batch1.md) /
[`docs/p1-acceptance-batch2.md`](docs/p1-acceptance-batch2.md) /
[`docs/p2-acceptance.md`](docs/p2-acceptance.md) ·
[`docs/reviews/`](docs/reviews/)。

设计纪律：每个非 token 数值必须回指 `design-facts`；颜色只用 `#rrggbb` / `#rrggbbaa`（不用 `rgba()` / `color-mix()`）；
只用官方白名单 token；不用 `[class*=]` 哈希类名；验收要求 WCAG 正文 ≥4.5、UI ≥3 + 实拍/computed 证据。

## 兼容性与已知限制

- 实测环境（`skin/` 纯 CSS 路径）：DSH `0.2.2-rc.5` + 皮肤中心 `0.4.22`；浅色/深色均按宿主 `data-ds-dark-theme` 切换。
- `plugin/` 插件包要求 DSH `>=0.3.0-rc.2 <0.4.0-0`（宿主 0.3 只读 `engines.dsh`）；1.0.1 保留为 0.2 线最后兼容版。
- `:has()` 需要 Chromium **105+**；旧内核降级：hero 25:00 不出现、hero 页头部时钟可能重叠。
- 依赖宿主内部锚点（`data-content-phase`、`data-conversation-header-corner`、`data-composer-card`、
  `data-message-bubble`、`data-row-key`）——DSH 升级后按 `docs/design-facts.md §P1.12` 的七项清单回归。
- 代码块 / toast / tooltip / hovercard **两主题都保持深底**：官方 shiki 暗色语法盘与静态浅色标签的机制约束；
  浅色下代码块读作「房间里仍亮着的屏幕」。
- 第三方插件的内容层配色（文件类型图标、头像身份色、mermaid、编辑器主题）不在皮肤管辖范围。
- **夜聊室（1.1.0）**：模型调用绕开 DSH 会话日志，用量统计/审计/导出看不到（记录里保留 `usage` 与耗时）；
  一轮 8–12 次串行调用目标延迟 10–30 s；`chat` 会话进入夜聊页后侧栏可能显示「未开始/无标题」或空白会话被复用（宿主行为）；
  `[CARE]` 求助文案为通用建议、不含具体热线号码（且仅在开启 `crisisCare` 时才会触发）；`#nc-pet-slot` 本期为空（桌宠项目后续接入）。
- **R8 素材**：1.2.0 沿用 1.1.0 现状直接发布（维护者决定，见 `docs/npm-publish.md` §1.3）；插件包含官方素材裁剪（4 张头像；字体已改系统栈），进一步公开分发前应替换为自绘/占位头像。

## 素材与归属

- 空态线稿 `skin/assets/empty-sekai.svg`：**自绘**，源自本项目 ppt-25ji，可随皮肤分发。
- 底座：observatory（BSD 3-Clause，作者 stushansusu / zhu1090093659），全文见 [`NOTICE`](NOTICE)。
- 皮肤中心：`@linxin666/dsh-client-ui-skin-center`（Apache-2.0），本项目只依赖其 `contracts/`，未修改该插件。
- `refs/` 与 `shots/` 不随皮肤分发；`skin/` 内无官方素材。

## 打包与安装

```powershell
python tools/release.py all     # 完整性巡检 → 打包 → 安装 → 校验
```

打包产物 `dist/nightcord-at-25-v<version>.zip`（只含 `skin/`，字节可复现）；
安装即把普通目录放进 `%USERPROFILE%\.dsh\skins\nightcord-at-25\`（DSH 社区皮肤的官方形态，
旧版本自动备份到 `%USERPROFILE%\.dsh\backups\`）。

### 两种产物：主线 vs tag 分发版

| | **主线 `main`** | **tag `v0.4.x`** |
|---|---|---|
| 内容 | 皮肤 v0.5.1 + `plugin/` v1.2.1 | 13 个文件，纯 CSS |
| 主题切换 | **三色点一键切换暗/亮** | 跟随宿主外观设置 |
| 适合 | 本机使用、插件用户 | **对外分发 / 分享** |

```powershell
# 打 v0.4.1 分发版（从 v0.4.1 标签复现，不动工作区与当前安装版）
python tools/release.py pack --ref v0.4.1

# 装指定版本
python tools/release.py install --zip dist/nightcord-at-25-v0.4.1.zip

# 改了 skin/ 或 docs/token-map.json 后重建独立插件包
python tools/build_plugin.py
```

> v0.4.1 是纯 CSS（无 JS），适合直接分发给他人；v0.5.1 的 `hooks.mjs` 依赖
> **自签**的可执行身份锁（宿主对用户目录皮肤的信任门禁），对外分发应由官方市场
> 流程铸造 provenance，故留本机自用。

### 推送到远端

见 **`docs/git-push.md`**（配置 remote / 推哪些 / 两版本分工 / 自检清单 / 常见问题）。

## 验收状态

| 阶段 | 内容 | 状态 |
|---|---|---|
| P0 | 暗色配色皮（139 token / 双零残留） | **PASS**，tag `p0-v0.1.0` |
| P1 | 25:00 / 输入卡线 / 用户轮条 / 成员点 / 空态母题 / 微动效 / shiki 前景 | **PASS**（批次1 22/22；批次2 A–J 全过） |
| P2 | 明暗双主题 + 4 张 preview + README / 非官方声明 / attribution | **PASS**（A–J 全过；`docs/p2-acceptance.md`） |
| P3 | 官方实测紫阶重铸 dark + Nightcord 母题层（三色点 / 描边语法 / 「>」分组 / 官方字体栈 / 缺口环） | 实现完成，静态 38/38、双主题 live 核对通过（依据 `docs/design-facts.md §P3`） |
| P4 | 侧栏字标替换为 `nightcord`（先判定来源：宿主字标是矢量图 → CSS 原位生成纯文本） | 两轮验收通过（显示与位置 / 回归），依据 `docs/design-facts.md §P4` |
| P5 | 三日月图标（自绘资产）+ 空态标题换成官方原文「25時、ナイトコードで」 | 两轮验收通过，依据 `docs/design-facts.md §P5` |
| P9 | 标题栏三色点升级为**一键切换暗/亮**的按钮（宿主外观为服务端状态 → 走受信 `hooks.mjs`） | 两轮验收通过（显示与位置 / 回归），依据 `docs/design-facts.md §P9` |
| PL | 同一套皮肤打包成独立 DSH 插件（token 与 patches 内联、自带三色点按钮、检测到别的皮肤时让位） | 插件 v1.2.1（0.3 线），见 `PLUGIN-HANDOFF.md` |

版本 `skin.json` = `0.5.1`（本分支：P9 三色点一键换肤；0.5.1 = dark 焦点环 `#D9CCFF` + 颜色回收 + 门禁）；
`main` 上是 `0.4.1` 公开纯 CSS 版。许可证：代码与配色为本项目自定；底座 BSD-3 部分见 `NOTICE`。

## 许可证

[BSD 3-Clause](LICENSE) © 2026 zhaofish3-hash（25ji skin project）。

底座 observatory 部分保留其 BSD-3 声明，全文见 [`NOTICE`](NOTICE)。
PJSK 及其角色、名称归其权利人所有；本项目为非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联。
