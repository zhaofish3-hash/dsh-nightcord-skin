# T15 · 白初音桌宠并入 dsh-skin-nightcord-at-25（整合记录）

> 状态：✅ 已完成（2026-12-17）｜执行：本会话（主线程）
> 来源：`D:/wp2/white-miku-haruki/tools/white-miku-pet`（保留为历史参考，不再作为独立插件安装）

## 1. 用户拍板口径

| 项 | 决定 |
|---|---|
| 整合形态 | 桌宠代码 + 4.7 MB 模型并入 `dsh-skin-nightcord-at-25`；源码迁 `plugin/src/pet/`，模型迁 `plugin/lib/assets/model/`，打包产物 vendored `plugin/src/pet/pet-bundle.js` |
| 仓库/构建 | 插件内自带组件；vendored bundle 提交进仓库，`plugin/package.json` 增加 `devDependencies`（rolldown / pixi.js / live2d-display）供重打包，`build.mjs` 回退本机 `D:/wp2/node_modules/rolldown` |
| 体积 | pet bundle 单独 2 MB 预算、不计入夜聊 300 KB；模型不内联、宿主路由从磁盘读；zip 约 4.6 MB（压缩后） |
| 显示范围 | 全局常驻所有会话/面板；进入夜聊页吸附槽位，离开恢复全局位置 |
| 槽位 | 扩大为 300×386（1:1 不缩放，与桌宠画布一致），`right:16px; bottom:84px`；窗口 <720px 缩到 0.7、<480px 隐藏 |
| 拖拽/记忆 | 允许拖拽；两套位置记忆：全局 `white-miku-pet:pos`、夜聊页 `white-miku-pet:pos:nightcord`（进夜聊页优先夜聊页记忆，无则槽位；离开恢复全局记忆） |
| 层级/穿透 | z-index 保持 9999；画布常驻 `pointer-events:none` + alpha 命中测试，不拦截夜聊页输入/按钮 |
| 主题 | 跟随宿主明暗主题（`ctx.theme` / `theme/change`），模型本色不变 |
| 许可 | 按用户口径不新增许可声明；桌宠原文件头 banner（Live2D/SEGA 说明）原样保留 |
| 开关 | 新增 `whiteMikuPet`（默认开，独立于 `nightcordChat`） |
| 路由 | 保持 `/white-miku-pet/*`，由合并后的 `plugin/index.js` 注册（`nightcordChat:false` 时仍注册） |
| 旧插件 | 提供 `tools/pet_remove_standalone.ps1` 由用户从 profile 移除旧独立插件 |
| 联动 | 本期不做台词→动作/说话联动，`petLines` 仍恒为 `[]` |
| 调试 | 原样保留：`white-miku-pet:diag`、`?wmp-diag=1`、`__whiteMikuPetDiag`、`window.__whiteMikuPet`、`window.__whiteMikuPetFrames`、`data-white-miku-pet`、`canvas[data-pet]` |

## 2. 文件与改动

| 路径 | 说明 |
|---|---|
| `plugin/src/pet/{pet-core,scheduler,theme,PetView,layer,register}.js` | 迁自桌宠项目源码；`register.js` 去掉 `__ModuleLoader__.load`，改为导出 `mountWhiteMikuPet(ctx, require)`（先 `GET /nightcord-at-25/config` 检查 `petEnabled`）；`layer.js` 增加槽位模式/缩放/隐藏/两套位置记忆；`PetView.js` 支持 `scale`/`hidden` 与位置 key 参数 |
| `plugin/src/pet/build.mjs` + `vendor/live2dcubismcore.min.js` | 桌宠 bundle 打包脚本（rolldown，IIFE name `WhiteMikuPet`，Cubism Core 原样放在 IIFE 外）；`pet-bundle.js` 为构建产物 |
| `plugin/lib/assets/model/` | 模型资源 19 个文件（moc3 / texture / 14 motions / physics3 / model3.json / durations.json，4.7 MB） |
| `plugin/src/runtime.js` | `apply` 在皮肤、夜聊之后调用 `WhiteMikuPet.mountWhiteMikuPet(ctx, require)`（try/catch 降级） |
| `plugin/src/host/routes.js` | 新增 `/white-miku-pet/*` prefix 资源路由（默认鉴权，读 `plugin/lib/assets/model/`，防路径穿越）；`/config` 返回 `{ enabled, petEnabled }`；夜聊 4 条路由按 `enabled` 门控 |
| `plugin/index.js` | 读 `nightcordChat`（默认开）与 `whiteMikuPet`（默认开）；两者都关零注册；夜聊关闭时仍注册 `/config` 与桌宠资源路由 |
| `plugin/src/client/page.css` | `#nc-pet-slot` 改为 300×386（其余不变：`right:16px; bottom:84px; pointer-events:none; z-index:20`） |
| `tools/build_plugin.py` | 把 `pet-bundle.js` 作为 vendored 段放在主 IIFE 之外（浏览器环境守卫 + try/catch）；单独 2 MB 预算；校验关键标记与模型清单 |
| `tools/verify_pet_bundle.mjs` | 23 项 bundle 校验（标记/体积/无占位符） |
| `tools/test_pet_scheduler.mjs` | 桌宠调度器 9 项单测（改 `node:test`，并入 `test_nightcord_client.mjs`） |
| `tools/pet_remove_standalone.ps1` | 从 profile 移除旧独立插件（备份 package.json → 删 deps/bundles/junction） |
| `plugin/package.json` | `files` 增 `lib`；`devDependencies` 增 rolldown / pixi.js / live2d-display；`dsh.client.inject` 增 `@deepseek-ai/dsh-client-ui-layout` |

## 3. 模块与数据流

1. `plugin/client.js` 结构：header → **桌宠 vendored 段**（`if (浏览器环境) { try { Cubism Core + WhiteMikuPet bundle } catch }`）→ 主 IIFE（皮肤 + 夜聊 trigger/store-client/page）。Cubism Core 的 `var Live2DCubismCore` 与 `var WhiteMikuPet` 在顶层，浏览器里挂到全局。
2. `runtime.js` 的 `apply`：`mountTokens/mountStyle/mountToggle` → `mountNightcord` → `WhiteMikuPet.mountWhiteMikuPet(ctx, require)`，各自 try/catch。
3. `mountWhiteMikuPet`：`fetch(new URL('nightcord-at-25/config', document.baseURI))` → `petEnabled === true` 才 `mountPetLayer`（`ctx.inject(['slots'])` 可选注入，`ctx.theme` 订阅主题；`shell.overlay` 注册 `white-miku-pet` 条目；Portal 到 `document.body`）。
4. 夜聊页模式：`makePanelHooks(ctx)` 读 `layout.panelInfo.getSnapshot().activePanelId` 并订阅；`activePanelId === 'nightcord'` → 槽位模式（读 `#nc-pet-slot` rect；等待最多 20 帧；缩放阈值 <720→0.7、<480→隐藏）；否则全局模式。拖拽结束按当前模式写对应位置记忆。
5. 宿主：`/config` 返回 `{ enabled, petEnabled }`；`/white-miku-pet/*` 由 `registerRoutes` 在 `petEnabled !== false` 时注册。

## 4. 验证（2026-12-17）

| 命令 | 结果 |
|---|---|
| `python tools/build_plugin.py --strict` | OK；夜聊前端 123,528 B / 307,200 B；桌宠 bundle 1,806,432 B / 2,097,152 B；`client.js` 1,997,437 字符 |
| `python tools/build_plugin.py --check` | `[OK] client.js 最新（sha256=e55730bc309c）` |
| `python tools/check_skin.py --skin skin` | `[PASS] 契约校验通过` |
| `python tools/test_skin.py` | 41 通过 / 0 失败 |
| `node --test tools/test_plugin_runtime.mjs` | 6 / 6 |
| `node --test tools/test_nightcord_host.mjs` | 90 / 90（新增桌宠资源路由、`/config` 双开关、双关零注册等用例） |
| `node --test tools/test_nightcord_client.mjs` | 52 / 52（原 43 + 桌宠调度器 9） |
| `node tools/verify_pet_bundle.mjs` | 23 项全过 |
| `python tools/pack_plugin.py` / `--check` | 59 条目，4,637.5 KB，SHA256 `5009107bd5d8…` |

## 5. 安装/回滚

1. 移除旧独立桌宠插件：`pwsh -File D:/remove/dsh-nightcord-skin/tools/pet_remove_standalone.ps1`（备份 `package.json.bak-nightcord-pet-remove`）。
2. 装合并版：`pwsh -File D:/remove/dsh-nightcord-skin/tools/t13_install.ps1`（或按常规装 `plugin/`）→ 完全退出并重开 DSH。
3. 真机确认：插件版本 1.1.0；设置 → 插件只剩 `dsh-skin-nightcord-at-25`；全局出现桌宠；进夜聊页吸附槽位；拖动后刷新仍记住；关闭 `whiteMikuPet` 桌宠消失、夜聊仍在。
4. 回滚：`tools/t13_uninstall.ps1` 还原 1.0.2 链接；旧独立桌宠如需恢复可从 `package.json.bak-nightcord-pet-remove` 还原并重建 `node_modules/@local/white-miku-pet` 链接。

## 6. 已知限制 / 待真机

- 真机未验证（本会话无 DSH 实机）：`WhiteMikuPet` 全局挂载、`ctx.inject(['slots'])` 时序、夜聊页槽位 rect 与缩放/命中坐标、拖拽与输入框共存需按 T13/T15 清单实跑。
- 窄窗口阈值（<720 → 0.7、<480 → 隐藏）与两套位置记忆的体验待实机确认，可调常量（`layer.js` 的 `SLOT_SCALE_BREAK` / `SLOT_HIDE_BREAK` / `SLOT_SCALE_SMALL`）。
- 未做台词联动：`petLines` 恒 `[]`，`speak(ms)` 仍只由诊断面板/控制台驱动。
- 重打包桌宠 bundle 需要 `plugin/node_modules`（`npm install` 或临时 junction 到桌宠项目 node_modules）；`build_plugin.py` 本身只读取已提交的 `pet-bundle.js`。
