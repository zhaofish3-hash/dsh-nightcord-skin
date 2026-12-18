# npm 发布指南（`dsh-skin-nightcord-at-25` · 下一次 1.2.1）

> 仓库：`D:\remove\dsh-nightcord-skin` · 发布目录 `plugin\` · registry `https://registry.npmjs.org/`
> 写于 2026-12-18 审计修复与真机复测之后；**只写步骤，尚未执行发布**。
> 当前基线：本地 `main` @ `67e9f3f`（再提交本文件后有一条 docs 提交），`origin/main` @ `6dc63ee`，npm latest = `1.2.0`，`plugin/package.json` = `1.2.0`。
> 下一次发布目标：**`1.2.1`**（`1.2.0` 已发布，不能重发；如果换别的版本号，把下文的 `1.2.1` 全部替换）。
> 相关：[git-push.md](./git-push.md)、[CHANGELOG.md](../CHANGELOG.md) 顶部「未发布 — 2026-12-18（v1.2.0 审计修复）」、[真机冒烟文档](./smoke-test-audit-fix-2026-12-18.md)

本次发布内容：审计报告 F-01–F-11 的修复、独立评审补修、真机冒烟发现的 `stopSse` `reader.cancel()` 未捕获 AbortError 修复，以及对应回归测试/文档。没有新增设置键，没有改包名。

---

## 0. TL;DR（命令清单，按顺序）

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'

# ① 手动改版本：plugin/package.json -> 1.2.1；CHANGELOG/DETAIL/README 当前版本口径同步
#    （见 §1；本指南不替你改版本）

# ② 重建 + 全部门禁（§2）
python tools/build_plugin.py --strict
python tools/build_plugin.py --check
node --test tools/test_nightcord_host.mjs       # 209 / 209
node --test tools/test_nightcord_client.mjs     # 99 / 99
node --test tools/test_plugin_runtime.mjs       # 6 / 6
node tools/verify_pet_bundle.mjs
python tools/pack_plugin.py                     # 可选：zip + SHA256

# ③ 把版本变更和文档按 git-push.md 提交并推 main；等 skin-check 绿

# ④ 预览包（不会上传）
Set-Location 'D:\remove\dsh-nightcord-skin\plugin'
npm whoami
npm config get registry
npm pack --dry-run

# ⑤ 在真实控制台窗口里发布（2FA / passkey 见 §4）
npm publish

# ⑥ 验证 registry，然后按 git-push.md §4 打并推 plugin-v1.2.1 tag
```

---

## 1. 发布前版本升级（1.2.0 → 1.2.1）

### 1.1 必改项

| 文件 | 改什么 |
|---|---|
| `plugin/package.json` | `"version": "1.2.0"` → `"version": "1.2.1"`。其他字段不动；`publishConfig.access` 仍是 `public`。 |
| `plugin/client.js` | **不要手改**。由 `python tools/build_plugin.py --strict` 从新版本号重建，内嵌 `PLUGIN_VERSION = "1.2.1"`。 |
| `CHANGELOG.md` | 顶部 `## 未发布 — 2026-12-18（v1.2.0 审计修复）` → 正式标题 `## 1.2.1 — 2026-12-18（v1.2.0 审计修复）`；把下面那行「版本号未变（仍是 1.2.0）…未发 npm…」替换成实际发布事实（提交/tag/tarball shasum/registry 时间，发布后再填）。顶部「插件 v1.2.0」的当前版本概述同步到 `v1.2.1`；`## 1.2.0` 及更早的历史段保持不动。 |
| `plugin/docs/DETAIL.md` | 开头「版本：`1.2.0`」→「版本：`1.2.1`」。功能段里的「1.2.0 新增」是历史叙事，不改。 |
| `README.md` / `README.zh.md` | 只改「当前版本」口径的少量当前状态行（例如 mainline 概述里的 `plugin/ v1.2.0`、包版本 `@1.2.0`、文件树/内容表的 `v1.2.0`）；带 `(1.2.0)` 的功能历史段不动。用 `git grep -n "1\.2\.0" -- README.md README.zh.md plugin/README.md plugin/docs/DETAIL.md plugin/locale CHANGELOG.md` 人工过一遍。 |
| `plugin/README.md` | 如果开头/安装段的当前版本引用是 `1.2.0`，同步 `1.2.1`；功能段历史不改。 |
| `plugin/locale/*.json` | 文案里的「1.2.0 新增」是历史介绍，可不动；如果改了文案，`node --test tools/test_plugin_runtime.mjs` 会兜底。 |

> 注意 `plugin/package.json` 的 `description` 里写的是“(1.1.0) / (1.2.0)”功能来源，不是当前版本号，不需要改。

### 1.2 改完版本号后必须重建

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
python tools/build_plugin.py --strict
python tools/build_plugin.py --check
```

- `--strict` 重建 `plugin/client.js`；如果忘跑，`--check` 会报 `client.js 与源不一致`。
- 不要用旧 1.2.0 的 `client.js` 去发 1.2.1；包内 `PLUGIN_VERSION` 会不一致。
- 重建后再跑 §2 全部门禁。

### 1.3 版本一致性快照（发布前）

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
(Get-Content plugin\package.json -Raw | ConvertFrom-Json).version      # 1.2.1
Select-String -LiteralPath plugin\client.js -Pattern 'PLUGIN_VERSION = "1\.2\.1"' | Select-Object -First 1
(Get-FileHash plugin\client.js -Algorithm SHA256).Hash
Get-Item plugin\client.js | Select-Object Length
```

把 `client.js` 的字符数/字节数/SHA256 记到发布记录里；`CHANGELOG` 发布事实在 npm 成功后再填。

### 1.4 R8 素材合规（沿用现状，不重新决定授权）

1.2.0 已经按维护者决定带着现有 4 张头像与 Live2D 模型素材发布；1.2.1 只是审计修复，没有新增素材。如果这次要收紧公开分发口径，先按 `plugin/src/client/assets/README.md` 替换头像再发；否则照旧并在发布说明中沿用 1.2.0 的 R8 素材说明（`README.md` / `README.zh.md` 的「已知偏差」段）。不把这个合规决定偷偷改掉。

---

## 2. 发布前门禁（全部通过才能发）

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
node --test tools/test_nightcord_host.mjs        # 209 pass / 0 fail
node --test tools/test_nightcord_client.mjs      # 99 pass / 0 fail
node --test tools/test_plugin_runtime.mjs        # 6 pass / 0 fail
node tools/verify_pet_bundle.mjs                 # “桌宠 bundle 校验通过”
python tools/build_plugin.py --check             # exit 0
```

- 这三套已经覆盖客户端源码、宿主（含 miku-agent/summary/store/routes）、运行时契约和桌宠调度器，合计 314 条；另加 `verify_pet_bundle` 和 `build_plugin.py --check`。
- Python 皮肤门禁：`python tools/check_skin.py --skin skin` 和 `python tools/test_skin.py` 需要外部 `DSH_OFFICIAL_TOKENS` 白名单。本机没有就跳过，**由 push 触发的 GitHub Actions 去拉白名单来跑**；在发布记录里写清是哪边跑的，不能把「没跑」算成通过。
- 本机若已设置：可照常跑这两条，应 `[PASS]` / 41 通过。
- 可选 zip（手动安装/GitHub Release 附件，不是 npm 必需步骤）：
  ```powershell
  python tools/pack_plugin.py
  Get-FileHash dist\nightcord-at-25-plugin-v1.2.1.zip -Algorithm SHA256
  ```
  产物在 `dist/`（不入库，但被 `.gitignore` 忽略）。zip 与 npm 包同源。

---

## 3. 提交、推送、等 CI

发版前把版本变更和文档做成一个 release commit（不要夹带别的），按 [git-push.md](./git-push.md) 推 `main`：

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
git status -sb
git diff --stat
git diff -- plugin/package.json CHANGELOG.md plugin/docs/DETAIL.md | Select-Object -First 80
# 确认只包含版本号/文档/client.js 重建 + 本指南

# 显式列表 add，不要 git add -A
git add plugin/package.json plugin/client.js CHANGELOG.md README.md README.zh.md plugin/README.md plugin/docs/DETAIL.md
git commit -m "release(plugin): v1.2.1 — v1.2.0 审计修复"
git push origin main
```

- 推完看 GitHub Actions 的 `skin-check`（`https://github.com/zhaofish3-hash/dsh-nightcord-skin/actions`）：**绿了才 npm publish**。CI 会跑 Node 22 下的 host/client 等（本地是 Node 26，要留意版本差异）。
- 若 CI 红：修、补 commit、再推、再等；不要跳过 CI 发布。
- push 与 npm 发布是两件事：此时 npm latest 还是 1.2.0，直到 §4/§5 成功。

---

## 4. 登录、2FA 与 npm publish

### 4.1 登录状态

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin\plugin'
npm whoami                       # 期望 zhaofish3（owner/maintainer）
npm config get registry          # 期望 https://registry.npmjs.org/
node --version; npm --version    # 本轮基线 v26.15.0 / 11.21.3
```

- 未登录 / E401：`npm login --auth-type=web`（会在浏览器里用 security key / passkey 登录；需要 npm 账号有该包发布权限）。
- 账号需是 `dsh-skin-nightcord-at-25` 的 owner/maintainer；不确定时 `npm owner ls dsh-skin-nightcord-at-25`。
- 不要把 token 写进命令参数、仓库、`docs` 或历史记录，也不要修改全局 npmrc 来绕过登录。

### 4.2 包预览（不发布）

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin\plugin'
npm pack --dry-run
```

核对：

- 包名 `dsh-skin-nightcord-at-25@1.2.1`；`plugin/package.json` 在包里版本为 1.2.1；`client.js` 的 `PLUGIN_VERSION` 也是 1.2.1。
- 文件应包含 `index.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`icon.svg`、`README.md`、`LICENSE`、`NOTICE`、`src/host/*`、`src/client/*`、`src/pet/*`、`lib/assets/model/*`、`docs/*`。
- **不应包含**：`node_modules/`、`tools/`、`dist/`、`shots/`、`*.test.*`、`*.bak*`。
- 想要看实际 tarball 内容可在临时目录 `npm pack dsh-skin-nightcord-at-25@1.2.1`；不要在仓库里留下 `.tgz`。

### 4.3 发布

**务必在真实控制台窗口里跑**（不要重定向输出，不是后台子进程），因为 npm 的 2FA web 流程会打印一次性 URL 并要求按 Enter：

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin\plugin'
npm publish
# publishConfig.access 已写 public，不用再传 --access（传也可以）
# 如果你有 authenticator 的 6 位码，也可以 npm publish --otp=123456
```

- `prepublishOnly` 会自动再跑：`tools/test_nightcord_host.mjs` + `test_nightcord_client.mjs` + `test_plugin_runtime.mjs` + `verify_pet_bundle.mjs` + `build_plugin.py --check`。所以必须在**仓库的 `plugin\` 目录**里执行；把 `plugin` 单独拷出去发布过不了 `../tools/...` 和 `--check`。任何一步红都会中止发布。
- 本机实测（npm 11.21.3，2026-12-18 发布 1.2.0 时）web 登录后的 token 直接 publish 仍可能 `EOTP`；输出被重定向时它只打印脱敏 URL 就退出。正确做法：真实控制台里 `npm publish` → 屏幕给出完整的 `https://www.npmjs.com/auth/cli/<id>` 和 `Press ENTER to open in the browser...` → 在 Chrome 打开该 URL，用 security key / passkey 完成 2FA → 回控制台按 Enter → npm 轮询 doneUrl 并重试上传。
- 成功时 npm 会打印 `+ dsh-skin-nightcord-at-25@1.2.1`，进程 exit 0；上传可能是 `PUT 202 being processed`。**registry 可能滞后几分钟到约 5 分钟**（1.2.0 实测 02:16→02:21 才出现），不要因为 `npm view` 暂时还是 1.2.0 就重发同一个版本。

常见错误：

| 错误 | 含义 / 处理 |
|---|---|
| `EPUBLISHCONFLICT` / `403 You cannot publish over the previously published versions` | 版本号已存在（包括 1.2.0 或 1.2.1 已发）。不能重发同版本；看是不是忘了 bump，或是否上次其实成功了（先去 registry 验证）；要修就 bump 下一个 patch。 |
| `EOTP` | 账号要求 2FA：用真实控制台 web 2FA 流程，或 `--otp=xxxxxx`。 |
| `E403` | 无发布权限 / 2FA / 包名归别人；`npm owner ls` 核对 owner。 |
| `prepublishOnly` 失败 | 按输出修（可能只是 `build_plugin.py --check` 发现忘了重建），重跑 §2；不要用 `--ignore-scripts` 绕过。 |
| `ENEEDAUTH` / `E401` | 重新 `npm login --auth-type=web`；不要在命令里写死 token。 |

---

## 5. 发布后验证

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin\plugin'
npm view dsh-skin-nightcord-at-25 dist-tags --json --prefer-online
npm view dsh-skin-nightcord-at-25@1.2.1 version dist.tarball dist.shasum --json --prefer-online
npm view dsh-skin-nightcord-at-25 time.modified --json --prefer-online
```

期望 `dist-tags.latest` = `1.2.1`，`@1.2.1` 能查到，`time.modified` 刚刚更新。若视图还是旧值：等一会儿加 `--prefer-online` 再看，**不要立刻重发**。

下载 tarball 校验（在临时目录，避免污染仓库）：

```powershell
$smokeDir = Join-Path $env:TEMP 'nightcord-npm-verify'
New-Item -ItemType Directory -Force -Path $smokeDir | Out-Null
Set-Location $smokeDir
npm pack dsh-skin-nightcord-at-25@1.2.1 --prefer-online
# 记下输出的 .tgz 名；npm view ... dist.shasum 是 tarball 的 SHA1
Get-FileHash .\*.tgz -Algorithm SHA1
```

再解包后核对：`package/package.json` 的 `version === '1.2.1'`；`plugin/client.js` 里 `PLUGIN_VERSION = "1.2.1"`；包含审计修复源码（如 `plugin/src/host/miku-agent.js` 的 `pendingModel`）和新的测试文档说明。

可选的真机安装验收（不要覆盖 desktop 的 repo link）：

- 用临时 profile / 空白 DSH 环境 `dsh plugin add dsh-skin-nightcord-at-25@1.2.1`，或从 npm 下载 tarball 安装；按 [冒烟执行文档](./smoke-test-audit-fix-2026-12-18.md) 的核心项再走一次。
- 因为 desktop profile 当前是 `link:D:/remove/dsh-nightcord-skin/plugin`，它加载的是工作区 `1.2.1` 源码，不是 registry 包的验证证据；要验证 npm 包需独立环境。

---

## 6. 打 tag、GitHub Release 与回滚

### 6.1 tag / Release（npm 发布成功后）

按 [git-push.md](./git-push.md) §4：

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
git tag -a plugin-v1.2.1 -m "plugin v1.2.1：v1.2.0 审计修复"
git push origin refs/tags/plugin-v1.2.1
```

- 只推这个 tag，不要 `git push --tags`。旧 `plugin-v1.2.0`（→ `ea00622`）保持不动。
- 可选把 `dist\nightcord-at-25-plugin-v1.2.1.zip` 挂 GitHub Release，并记录 SHA256；不是 npm 必需。
- 发布结果回填 `CHANGELOG.md` 的 `1.2.1` 段、发布提交/tag、tarball shasum、zip SHA256、`time.modified`。

### 6.2 回滚 / 补救

- 发布命令失败但版本未上传：修完重跑 §2 后重试同版本（确认 registry 确实没有 `1.2.1` 再试）。
- `1.2.1` 已发出但有问题：不要在 1.2.1 上重发。修复 → 升 `1.2.2` 重走本指南；必要时 `npm deprecate dsh-skin-nightcord-at-25@1.2.1 "已知问题，请升级 1.2.2"`。`npm unpublish` 受 npm 政策/时限约束、会破坏已装用户；只有确认未扩散且符合政策才用。
- `dist-tags` 指回旧版：`npm dist-tag add dsh-skin-nightcord-at-25@1.2.0 latest` 只影响新安装，已安装用户不会自动降级；要对问题版本 `npm deprecate`。每次 dist-tag 修改后用 `npm view ... dist-tags` 复核。

---

## 7. 发布前 checklist

```text
□ 已决定这次是 1.2.1（不是重发 1.2.0）；plugin/package.json version = 1.2.1
□ CHANGELOG 顶部未发布段已改正式 1.2.1 段；DETAIL 当前版本、README 当前版本口径同步
□ plugin/client.js 已用 build_plugin --strict 重建；无手改；含 PLUGIN_VERSION 1.2.1
□ host 209/209、client 99/99、plugin_runtime 6/6、verify_pet_bundle、build_plugin --check 全过
□ （若本机有 token）check_skin / test_skin 通过；或已记明由 push 后 CI 跑
□ release commit 干净、已按 git-push.md 推 main；GitHub Actions skin-check 绿
□ npm whoami = 有发布权限的账号；registry = https://registry.npmjs.org/
□ npm pack --dry-run 里版本 1.2.1、文件清单正确、无 tools/dist/node_modules
□ npm publish 在真实控制台完成 passkey/2FA 成功；没有因暂时看不到而重发
□ npm view dist-tags.latest = 1.2.1；下载 tarball 的 SHA1 与 dist.shasum 一致、包内版本/PLUGIN_VERSION=1.2.1
□ npm 成功后才打并推 plugin-v1.2.1（指向 release commit）；未动 plugin-v1.2.0
□ CHANGELOG 发布事实回填；报告里写清未做项（如未做真实新包安装验收）
```
