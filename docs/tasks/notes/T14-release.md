# T14 产出：文档与本地发布 1.1.0

> 状态：✅ 完成（2026-12-17，本机打包与文档部分）｜T13 真机验收待用户在本机 DSH 实跑回填
> 发布口径：1.1.0 **仅本机自用**——只产出本地 zip 与本地提交；**未执行** `npm publish`、`publish_public.ps1`、`git push`。

## 1. R8 资产来源登记结论（只登记，不替换）

| 文件 | 来源 | 是否已替换 | 结论 |
|---|---|---|---|
| `plugin/src/client/assets/avatar-kanade.png` | `discord-clone.html` 的 `AV.m_k`（官方素材裁剪，76×76 PNG，8,360 B） | 否 | 本机自用可保留；公开发布前须替换为自绘/占位头像 |
| `plugin/src/client/assets/avatar-mafuyu.png` | `AV.m_yuki`（9,428 B） | 否 | 同上 |
| `plugin/src/client/assets/avatar-ena.png` | `AV.m_enana`（11,218 B） | 否 | 同上 |
| `plugin/src/client/assets/avatar-mizuki.png` | `AV.m_amia`（9,933 B） | 否 | 同上 |
| `plugin/src/client/assets/channel.svg` | 本仓库自绘（月牙 + 音符，64×64，707 B） | — | 可随包分发 |
| `plugin/src/client/page.css` 内嵌字体 | `discord-clone.html` 的 4 个 woff2 子集（Noto Sans JP 400/700、Nunito Sans 400/700，base64 合计约 98 KB） | 否 | 本机自用可保留；公开发布前替换为系统字体栈 |
| `plugin/src/client/assets/README.md` | 逐文件登记来源/尺寸/字节与替换清单 | — | 完整 |

- 结论：**未过公开发布闸门**，本版不执行任何公开发布动作；已在 `CHANGELOG.md`「已知偏差与限制」、`README.md` / `README.zh.md`「夜聊室」节、`plugin/README.md`「已知限制」、`plugin/docs/DETAIL.md`「已知限制」写明"当前包含官方素材裁剪，仅限本机自用，公开发布前须替换"。

## 2. 版本与文件清单

- `plugin/package.json`：`version` 1.1.0；`description` 涵盖夜聊室；`keywords` 增补 `chat`、`nightcord-at-25`；`engines.dsh` 保持 `>=0.3.0-rc.2 <0.4.0-0`；`scripts.prepublishOnly` = 宿主 + 客户端 + 运行时三套 node 测试。
- `plugin/client.js` 已由 `python tools/build_plugin.py --strict` 重建，`PLUGIN_VERSION = "1.1.0"`，sha256 `141c7f48af9d…`（317,657 字符）。
- 文档更新：`CHANGELOG.md`（顶部 `## 1.1.0 — 2026-12-17（Nightcord 夜聊室）`）、`README.md`、`README.zh.md`、`plugin/README.md`、`plugin/docs/DETAIL.md`、`plugin/locale/{zh,en}.json`。三处口径一致：开关 `nightcordChat` 默认开、记录路径 `<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json`、延迟区间 10–30 s、版本 1.1.0、R12 偏差、R8 声明。
- 发行包：`dist/nightcord-at-25-plugin-v1.1.0.zip`（417.0 KB，30 条目，SHA256 `2aa71b08be7ec74a83ceef1ef24c87f064f54214ffba7e81bc6e0d4091d6f714`）；`npm pack --dry-run` 确认 30 个文件含 `src/host/*`、`src/client/*`、`locale/*`、`docs/*`、`index.js`、`client.js`。

## 3. 门禁命令输出摘要

| 命令 | 结果 |
|---|---|
| `python tools/build_plugin.py --strict` | OK，新增客户端体积 216,186 B / 307,200 B（余量 91,014 B） |
| `python tools/build_plugin.py --check` | `[OK] client.js 最新（317657 字符，sha256=141c7f48af9d）` |
| `python tools/check_skin.py --skin skin` | `[PASS] 契约校验通过` |
| `python tools/test_skin.py` | 41 通过 / 0 失败 |
| `node --test tools/test_plugin_runtime.mjs` | 6 / 6 |
| `node --test tools/test_nightcord_host.mjs` | 87 / 87 |
| `node --test tools/test_nightcord_client.mjs` | 43 / 43 |
| `python tools/pack_plugin.py` | 打包 → `dist/nightcord-at-25-plugin-v1.1.0.zip`，30 条目 |
| `python tools/pack_plugin.py --check` | `[OK] … 与 plugin/ 一致（30 条目）` |
| `cd plugin && npm pack --dry-run` | 30 files，418.4 kB（未实际发布） |

## 4. 未执行的外部动作（本版一律不做）

- `cd plugin && npm publish`（公开 npm）
- `pwsh -File tools/publish_public.ps1 …`（公开仓库快照）
- `git push`（远端推送）
- `git tag plugin-v1.1.0`（本地 tag 也未打，留给用户决定）

## 5. 未来公开发布前待办

1. 替换 `plugin/src/client/assets/avatar-*.png` 为自绘/占位头像、移除 `page.css` 内嵌字体改用系统字体栈（或取得授权），更新 `assets/README.md` 登记。
2. 替换后重跑 T11 体积校验、T09 对比度检查、T12 全部测试与 `pack_plugin.py`。
3. 完成 T00 §B 探针清单与 T13 真机验收并回填 `docs/tasks/notes/T13-acceptance.md`。
4. 按需执行 `npm publish` / `publish_public.ps1` / 打 `plugin-v1.1.0` tag。

## 6. 待用户完成

- **T00 §B 真机探针（B1–B8）** 与 **T13 真机验收（1–11）**：需要在本机 DSH 桌面端实际加载插件、跑模型调用并观察面板/SSE/时序；步骤见 `docs/tasks/notes/T00-spike.md` §B 与 `docs/tasks/T13-live-acceptance.md`。完成后回填结果，若发现宿主实际行为与 T00 源码核对有出入，再按回填结果做小修复。
