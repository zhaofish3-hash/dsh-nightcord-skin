# T14 · 文档与发布 1.1.0

> 状态：✅ 完成（2026-12-17，本机打包与文档；T13 真机验收待用户回填） ｜ 阶段：M4 ｜ 依赖：T12（测试全绿）、T13（真机验收通过） ｜ 预估：0.5 d
> 产出：`plugin/package.json`（1.1.0）、`CHANGELOG.md`、`README.md`、`README.zh.md`、`plugin/README.md`、`plugin/docs/DETAIL.md`、`dist/nightcord-at-25-plugin-v1.1.0.zip`、git 提交（本地）
> **发布范围（2026-12-17 拍板）**：1.1.0 **仅本机自用**——只出本地 zip 与本地提交，**不执行 `npm publish`、不推送公开仓库**；公开发布留到后续版本。

## 背景

1.1.0 把一个"只改观感"的主题插件扩成了会**调用当前模型、写本地记录、接管主面板**的功能包。发布工作的重点不是改版本号，而是：把新增行为与边界如实写进文档（用户知情）、过 R8 资产版权闸门、跑完全部门禁、产出可复现的发行包，并明确哪些步骤需要用户确认后才能执行（npm 发布、推送公开仓库）。

## 必读输入

1. `docs/nightcord-chat-feasibility.md` §1（D1–D7）、§8（R8 / R12）、§11（非目标）。
2. `docs/tasks/notes/T10-settings.md`、`T12-tests.md`、`T13-acceptance.md`（已知问题）。
3. `CHANGELOG.md`（格式与口吻：`## 版本 — 日期（副标题）` + `### 新增 / 变更 / 修复 / 已知限制`）、`README.md`、`README.zh.md`、`plugin/README.md`、`plugin/docs/DETAIL.md`。
4. `tools/pack_plugin.py`、`tools/build_plugin.py`（T11 后含 `--strict`）、`plugin/package.json`。
5. `git tag --list`（皮肤 tag 为 `v0.4.x`/`v0.5.x`；插件 1.0.x 未打 tag，本版可新建 `plugin-v1.1.0`，以团队习惯为准）。

## 实现要求

### 1. R8 资产来源登记（本版不公开发布，只登记不替换）

- 1.1.0 仅本机自用：`plugin/src/client/assets/` 可沿用 `discord-clone.html` 的官方裁剪头像，`page.css` 可内嵌其字体子集。
- 逐文件核对 `plugin/src/client/assets/README.md` 的来源/尺寸/字节登记是否完整（T09 产出），并把结论写进 `docs/tasks/notes/T14-release.md`（逐文件：来源 / 是否已替换 / 结论）。
- **公开发布闸门（本版不触发，留给后续版本）**：若未来要 `npm publish` 或推公开仓库，必须先替换为自绘/占位头像与系统字体栈（或移除），替换后重跑 T11 体积、T09 对比度与 T12 测试。在 `CHANGELOG.md`「已知限制」与 README「许可/非官方」段写明"当前包内含官方素材裁剪，仅限本机自用，公开发布前须替换"。

### 2. 版本与元数据

- `plugin/package.json`：`version: "1.1.0"`；`description` 更新为涵盖夜聊室（英文，与 locale 口径一致）；`keywords` 增补 `chat` / `nightcord-at-25` 等；`engines.dsh` **保持** `>=0.3.0-rc.2 <0.4.0-0`；`files` 覆盖 `src/host`、`src/client`（T11 已校验）；`scripts.prepublishOnly` 用 T12 更新后的版本。
- `plugin/cordis.patch.yml` 如需示例 config 注释可加（不写死 `nightcordChat: false`）。

### 3. 文档（如实、克制、不夸大）

- `CHANGELOG.md` 顶部新增 `## 1.1.0 — 2026-12-XX（Nightcord 夜聊室）`：
  - `### 新增`：chat 预设自动进入夜聊页、4 人串行 2–3 轮、`[PASS]`/`[CARE]`、记录与指纹、SSE + 轮询兜底、`nightcordChat` 开关（默认开）、`#nc-pet-slot` 空位与 `petLines` 字段（为桌宠项目预留）。
  - `### 变更`：插件定位由纯换肤扩展为"换肤 + 夜聊室"；README/描述口径更新；构建脚本多文件拼接与 300 KB 预算。
  - `### 已知偏差与限制`：R12（模型调用绕开 DSH 会话日志，用量/审计/导出不可见，每条记录含 usage）；侧栏"未开始/无标题/被复用"瑕疵（D3）；串行延迟 10–30 s（R5/R13）；`[CARE]` 求助文案为通用建议不含具体热线；R8 素材结论。
  - `### 验证`：7 条命令 + T13 清单结论摘要。
- `README.zh.md` / `README.md`：
  - 开头定位改写（不再只说"只改观感"）：皮肤部分保持原描述，新增「夜聊室（1.1.0）」一节：只对 `chat` 预设会话生效；会调用你在 DSH 里配置的模型（每条台词一次调用，串行）；记录只存本机 `<DSH_HOME>/nightcord-at-25/`；不联网（除模型调用）、无遥测；如何关闭（`cordis.patch.yml` 片段）与清空记录；如何从源码构建。
  - 「许可 / 非官方」段保持并补充：夜聊室角色台词由模型生成，不代表官方设定；R8 素材声明。
- `plugin/README.md`（npm 包首页）：同步精简版；`plugin/docs/DETAIL.md`：新增「夜聊室」一节（触发条件、开关、记录路径、隐私、体积）。
- 三处文档中的数字/口径必须一致（开关名 `nightcordChat`、路径、默认开、延迟区间、版本号）。

### 4. 构建、打包与门禁

```bash
python tools/build_plugin.py --strict
python tools/build_plugin.py --check
python tools/check_skin.py --skin skin
python tools/test_skin.py
node --test tools/test_plugin_runtime.mjs
node --test tools/test_nightcord_host.mjs
node --test tools/test_nightcord_client.mjs
python tools/pack_plugin.py
python tools/pack_plugin.py --check
cd plugin && npm pack --dry-run   # 核对实际打包清单含 src/host、src/client、locale、docs、index.js、client.js
```

- 全部通过后提交：`git add` 相关文件（不要带 `dist/`、`shots/`、`refs/`、`docs/tasks/notes/` 里的脱敏证据按仓库 .gitignore 规则判断）→ 提交信息 `chore(plugin): release v1.1.0（Nightcord 夜聊室）`；按团队习惯决定是否打 `plugin-v1.1.0` tag（本地，不推送）。
- **本版不执行的外部动作**：`npm publish`、`publish_public.ps1` 推公开仓库、`git push` —— 一律不做；在 `T14-release.md` 末尾列出"未来公开发布前待办"（替换素材、过 R8 闸门、npm publish、公开快照）。
- `docs/tasks/notes/T14-release.md`：R8 来源登记结论、版本与文件清单、各命令输出摘要、未执行的外部动作、最终 git 状态。

## 验收标准

- [ ] R8 来源登记结论明确（逐文件：来源 / 是否已替换）；本版未执行 `npm publish` / 推送公开仓库 / `git push`。
- [ ] 7 条门禁命令 + `pack_plugin.py --check` + `npm pack --dry-run` 全过；`dist/` 产出 `nightcord-at-25-plugin-v1.1.0.zip`。
- [ ] 版本号、CHANGELOG、三份 README/DETAIL、locale 元数据口径一致；文档包含：开关默认开与关闭方式、记录路径、R12 偏差、延迟区间、R8 声明。
- [ ] git 工作区干净（除按约定不入库的 `dist/` 等）；提交信息符合规范。
- [ ] 任务文档状态行改为 `✅ 完成（YYYY-MM-DD）`。

## 禁止事项

- 不跳过失败的门禁；不在 R8 未过闸门时执行 `npm publish` 或推送公开仓库。
- 不在文档里承诺未实现的能力（如并行发言、私聊、云同步、桌宠已接入）；不写"无任何网络请求"这类与模型调用矛盾的表述。
- 不手改 `plugin/client.js`；不把测试临时文件、真机截图原文（含会话内容/凭据）提交进仓库。
