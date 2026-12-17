# npm 发版指南（`dsh-skin-nightcord-at-25` · 1.2.0 更新包）

> 包名：`dsh-skin-nightcord-at-25` · 仓库：`D:/remove/dsh-nightcord-skin` · 发布目录：`plugin/`
> registry：`https://registry.npmjs.org/` · **npm 当前 latest：`1.2.0`**（2026-12-18 发布；此前 latest 为 `1.0.2`，1.1.0 未单独发到 npm）· 本次目标 `1.2.0` 已发布（一次性覆盖 1.1.0 夜聊室 + 1.2.0 白Miku）
> 最后更新：2026-12-18（已发布）
>
> 发布结果：提交 `ea00622` / tag `plugin-v1.2.0`；tarball shasum `8853e0c49708908e9e639364c329b433b2305761`（66 文件 / 9,594,610 B unpacked）；zip `dist/nightcord-at-25-plugin-v1.2.0.zip` SHA256 `b7c4c79ea0d40f9e68a2aa949a6017913d3549019ab88d388e5b35fb313b9fca`；registry time.modified `2026-12-17T18:21:01.365Z`（02:21:01 CST）。



---

## 0. TL;DR（命令清单）

```bash
cd D:/remove/dsh-nightcord-skin

# ① 改版本号 + 文档（见 §1，手工编辑）
#    plugin/package.json version 1.1.0 -> 1.2.0；CHANGELOG / README / DETAIL / locale 同步

# ② 重建并跑全部门禁（见 §2）
python tools/build_plugin.py --strict
python tools/build_plugin.py --check
python tools/check_skin.py --skin skin
python tools/test_skin.py
node --test tools/test_plugin_runtime.mjs
node --test tools/test_nightcord_host.mjs
node --test tools/test_nightcord_client.mjs
node tools/verify_pet_bundle.mjs
python tools/pack_plugin.py

# ③ 本地预览包内容（不发布）
cd plugin
npm pack --dry-run
npm publish --dry-run

# ④ 登录并发布（需 npm 账号 + 2FA OTP）
npm whoami
npm publish --access public          # publishConfig.access=public，可省略 --access
# 若账号开了 2FA 且要求 OTP：npm publish --access public --otp=123456

# ⑤ 验证
npm view dsh-skin-nightcord-at-25 version dist-tags time.modified
npm view dsh-skin-nightcord-at-25@1.2.0 dist.tarball

# ⑥ 打 tag 并推送（见 docs/git-push.md）
cd ..
git tag -a plugin-v1.2.0 -m "plugin v1.2.0"
git push origin plugin-v1.2.0
```

---

## 1. 发布前版本升级 checklist（1.1.0 → 1.2.0）

### 1.1 必改文件

| 文件                                       | 改什么                                                                                                                                                                                                                                           |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugin/package.json`                    | `version`: `1.1.0` → `1.2.0`；`description` 补 1.2.0 要点（白初音独立 Agent 桌宠气泡/记忆/知识库总结/右键菜单/在线开关/危机关怀开关）；`keywords` 可补 `agent`、`memory`、`knowledge-base`；`files`/`exports` 不需要动（新增的 `src/host/*`、`src/client/*` 已被 `src` 覆盖）                         |
| `plugin/client.js`                       | **不要手改**：`python tools/build_plugin.py --strict` 会从 `package.json` 的 version 重新注入 `PLUGIN_VERSION` 并重建                                                                                                                                        |
| `CHANGELOG.md`                           | 顶部 `## 1.2.0-dev（进行中 · 白初音独立 Agent + 夜聊室增强）` → `## 1.2.0 — 2026-12-18（白初音独立 Agent + 夜聊室增强）`，把「阶段一…阶段六 / 修复」收拢为正式条目                                                                                                                            |
| `plugin/docs/DETAIL.md`                  | 顶部「版本：`1.1.0`」→ `1.2.0`；补 1.2.0 功能段（白初音独立 Agent、气泡对话、点名插话、记忆、知识库总结、右键菜单、`settings.json` 全部设置项、在线开关、网名、用户资料）                                                                                                                                   |
| `plugin/README.md`                       | 版本号 + 设置项清单：`nightcordChat / whiteMikuPet / backupOnClear / mikuAutoMemory / crisisCare（默认关）/ mikuModel / mikuKnowledgeBase / petScale / petOpacity`；白初音 Agent 说明（独立会话 `miku-nightcord-at-25`、模型跟随默认或 `mikuModel`、本地记忆路径、知识库「Nightcord 夜聊总结」） |
| `plugin/locale/zh.json` / `en.json`      | `description` 补 1.2.0 新功能一句（保持与 README 口径一致；中英各一份）                                                                                                                                                                                            |
| `README.md` / `README.zh.md`             | 夜聊室节补 1.2.0 功能清单与设置项；「已知偏差与限制」补 R8 素材提醒（见 §1.3）                                                                                                                                                                                               |
| `docs/tasks/notes/T13-acceptance.md`     | 版本行 `plugin/client.js` 字符数/sha 更新为重建后的值                                                                                                                                                                                                       |
| `docs/tasks/notes/HANDOFF-2026-12-17.md` | 末尾续做记录补一行 1.2.0 发布信息（版本、zip SHA256、npm 发布结果）                                                                                                                                                                                                  |

> 口径一致性检查：`grep -rn "1\.1\.0" README*.md plugin/README.md plugin/docs/DETAIL.md plugin/locale CHANGELOG.md`，除历史章节外不应残留把当前版本写成 1.1.0 的句子。

### 1.2 版本号联动

- `tools/build_plugin.py` 第 ~530 行从 `plugin/package.json` 读 `version` 写入 `client.js` 的 `const PLUGIN_VERSION = "x.y.z";` → 改版本号后必须重跑 `python tools/build_plugin.py --strict` 再提交。
- `tools/pack_plugin.py` 产物名 `dist/nightcord-at-25-plugin-v<version>.zip` 也来自 `package.json`。

### 1.3 R8 素材与公开分发口径（重要）

- `plugin/src/client/assets/avatar-*.png`（4 张）来自 `discord-clone.html` 官方素材裁剪；`plugin/lib/assets/model/*`（桌宠模型，4.7 MB）为 Live2D/SEGA 同人使用。`T14-release.md` 的原口径是「未过公开发布闸门，仅本机自用，公开发布前须替换头像」；**npm 上此前只有 1.0.2，1.1.0 从未发到 npm**（2026-12-17 实测）。
- 本次 1.2.0 维护者决定沿用 1.1.0 现状直接发布（不替换头像）；如后续版本要更严格地公开分发，可先替换 4 张头像（`plugin/src/client/assets/README.md` 有替换清单）再发。

---

## 2. 发布前门禁（全部通过才能发）

```bash
cd D:/remove/dsh-nightcord-skin
python tools/build_plugin.py --strict        # 重建 client.js；体积预算 300 KB（当前约 197 KB）+ 桌宠 bundle 2 MB
python tools/build_plugin.py --check         # [OK] client.js 最新（sha256 会随版本号变）
python tools/check_skin.py --skin skin       # [PASS]
python tools/test_skin.py                    # 41 / 41
node --test tools/test_plugin_runtime.mjs    # 6 / 6
node --test tools/test_nightcord_host.mjs    # 189 / 189
node --test tools/test_nightcord_client.mjs  # 90 / 90
node tools/verify_pet_bundle.mjs             # 23 项通过
python tools/pack_plugin.py                  # dist/nightcord-at-25-plugin-v1.2.0.zip（记下 KB / 条目数 / SHA256）
```

> `npm publish` 时 `plugin/package.json` 的 `prepublishOnly` 会自动再跑 `test_nightcord_host`、`test_nightcord_client`、`test_plugin_runtime` 三套测试（在 `plugin/` 目录下调用 `../tools/...`），**因此必须在仓库的 `plugin/` 目录里执行 npm publish**，不能把 `plugin/` 单独拷出去发。
> 若改了客户端源（`plugin/src/client/*.js` / `page.css` / `miku-menu.js` / `miku-bubble.js`），务必先 `python tools/build_plugin.py`（不带 `--check`）重建 `client.js`。

---

## 3. 检查 npm 包内容（不发布）

```bash
cd D:/remove/dsh-nightcord-skin/plugin
npm pack --dry-run
```

核对点：

- 文件清单应包含：`index.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`icon.svg`、`README.md`、`LICENSE`、`NOTICE`、`src/host/*`、`src/client/*`（含 `assets`、`page.css`、`miku-menu.js`、`miku-bubble.js`）、`src/pet/*`、`lib/assets/model/*`、`docs/*`；
- **不应包含**：`node_modules/`、`tools/`（含 `probe-plugin`）、`dist/`、`shots/`、`*.test.*`、`plugin/package.json.bak*`；
- 条目数参考：1.1.0 时 59 个文件（4.8 MB package / 9.3 MB unpacked）；1.2.0 会多出若干 host/client 源与 docs。
- 包内版本：`npm pack --dry-run` 输出 `dsh-skin-nightcord-at-25@1.2.0`；`client.js` 里 `PLUGIN_VERSION = "1.2.0"`。
- 由于 npm 上从 1.0.2 直接跳到 1.2.0，发布说明 / GitHub Release 正文请同时写清 1.1.0（夜聊室+桌宠）与 1.2.0（白Miku 独立 Agent+增强）的变更。

---

## 4. 登录与发布

### 4.1 登录

```bash
npm whoami                 # 已登录会打印用户名（如 zhaofish3-hash）
npm login                  # 未登录：按提示在浏览器完成登录（或 npm login --auth-type=web）
npm config get registry    # 应为 https://registry.npmjs.org/
```

> 账号需要是包 `dsh-skin-nightcord-at-25` 的 owner/maintainer；2FA 建议开启（`npm profile get` 可看）。

### 4.2 发布

```bash
cd D:/remove/dsh-nightcord-skin/plugin
npm publish --dry-run      # 最后确认一次（会跑 prepublishOnly 测试）
npm publish                # 正式发布；publishConfig.access=public 已写，无需 --access
# 账号开启 2FA 且要求 OTP 时：
npm publish --access public --otp=123456
```

- 发布过程会自动执行 `prepublishOnly`：三套 node 测试任一失败都会中止发布。
- **实测（npm 11.21.3，2026-12-18）**：用 web 登录拿到的 token 直接 `npm publish` 仍会报 `EOTP`；输出被重定向（非 TTY）时 npm 只打印脱敏 URL 就退出。需在真实控制台窗口里跑 `npm publish`：它会打印完整的 `https://www.npmjs.com/auth/cli/<id>` 并提示「Press ENTER to open in the browser...」；在浏览器打开该 URL、用 passkey 完成 2FA 后回控制台按 Enter，它轮询 doneUrl 拿到一次性口令并重试上传 → `PUT 202`（being processed）；约 5 分钟后 registry 才出现 1.2.0。期间 `npm view` 仍显示旧 latest，别据此重发（同版本会冲突）。
- 常见错误：
  - `EPUBLISHCONFLICT` / `403 You cannot publish over the previously published versions` → 该版本号已存在，不能重发同一版本；改 `package.json` 版本（如 1.2.1）重来。
  - `EOTP` → 补 `--otp=xxxxxx` 或先 `npm login`。
  - `E403` → 账号无发布权限 / 需要 2FA / 包名被占（先 `npm owner ls dsh-skin-nightcord-at-25`）。
  - `prepublishOnly` 失败 → 按测试输出修代码后重跑 `build_plugin.py` 再发。

---

## 5. 发布后验证

```bash
npm view dsh-skin-nightcord-at-25 version dist-tags time.modified
npm view dsh-skin-nightcord-at-25@1.2.0 dist.tarball dist.shasum
```

- `dist-tags.latest` 应为 `1.2.0`；`time.modified` 是刚刚。
- 用临时目录冒烟安装（不污染本机 profile）：
  ```bash
  mkdir /tmp/npm-smoke && cd /tmp/npm-smoke
  npm pack dsh-skin-nightcord-at-25@1.2.0     # 或 npm install dsh-skin-nightcord-at-25@1.2.0
  ```
  检查 tarball 里 `client.js` 的 `PLUGIN_VERSION = "1.2.0"` 与 `plugin/src/host/miku-agent.js` 等新文件存在。
- 在 DSH 里做一次真实安装验证（任选其一）：
  - `dsh plugin add dsh-skin-nightcord-at-25`（或 DSH 插件页搜索安装）
  - 或把 `dist/nightcord-at-25-plugin-v1.2.0.zip` 上传到 GitHub Release 供手动下载
- 验收重点：夜聊室四人的新网名/在线开关/右键菜单/白Miku 气泡对话/点名插话/总结进知识库/`crisisCare` 默认关。真机验收清单见 `docs/tasks/notes/T13-acceptance.md`。

---

## 6. 打 tag、Release 与回滚

### 6.1 tag 与 GitHub Release

```bash
cd D:/remove/dsh-nightcord-skin
git tag -a plugin-v1.2.0 -m "plugin v1.2.0：白初音独立 Agent + 夜聊室增强"
git push origin plugin-v1.2.0
```

GitHub Release 可上传 `dist/nightcord-at-25-plugin-v1.2.0.zip`（与 npm 包同源，记录 SHA256）。推送流程见 `docs/git-push.md`。

### 6.2 回滚 / 补救

- **发布后 72 小时内**且无其他包依赖：`npm unpublish dsh-skin-nightcord-at-25@1.2.0`（注意 npm 政策：unpublish 后同一版本号 24 小时内不能再发；尽量少用）。
- **超过 72 小时 / 已被安装**：不要 unpublish，改用
  ```bash
  npm deprecate dsh-skin-nightcord-at-25@1.2.0 "1.2.0 有已知问题，请升级到 1.2.1"
  ```
  然后修代码、升版本到 `1.2.1` 重新走 §1–§5。
- `npm dist-tag add dsh-skin-nightcord-at-25@1.0.2 latest` 可把 `latest` 指回旧版（旧版仍可安装），但已安装用户不会自动回退，仍需 `deprecate` 提示。

---

## 7. 本次 1.2.0 新增的包内容速查

- 宿主新增：`src/host/settings.js`（settings.json 9 键白名单：`nightcordChat / whiteMikuPet / backupOnClear / mikuAutoMemory / crisisCare / mikuModel / mikuKnowledgeBase / petScale / petOpacity`）、`src/host/miku.js`（hub + 别名/历史工具）、`src/host/miku-agent.js`（白Miku 独立 Agent）、`src/host/miku-memory.js`、`src/host/miku-summary.js`。
- 客户端新增：`src/client/miku-menu.js`（桌宠右键菜单）、`src/client/miku-bubble.js`（说话气泡/输入气泡）；`page.js` 网名、在线开关、`mikuLines` 渲染、`setUserProfile`。
- 新路由：`GET|POST /nightcord-at-25/settings`、`GET /nightcord-at-25/me`、`GET /nightcord-at-25/miku/events`、`POST /nightcord-at-25/miku/say`、`GET /nightcord-at-25/miku/status`、`GET /nightcord-at-25/miku/memory`、`POST /nightcord-at-25/miku/summarize`、`POST /nightcord-at-25/miku/reset`。
- 新增设置项：`crisisCare`（默认 `false`）、`mikuKnowledgeBase`（默认 `Nightcord 夜聊总结`）等——详见 `plugin/docs/DETAIL.md` 与 `README.zh.md` 设置节。
- 运行数据位置（不进包）：`~/.dsh/nightcord-at-25/`（`sessions/`、`settings.json`、`miku/memory.md`）、白Miku 独立会话 `~/.dsh/sessions/--C-Users-Lenovo-.dsh-nightcord-at-25-miku--/miku-nightcord-at-25/`。
