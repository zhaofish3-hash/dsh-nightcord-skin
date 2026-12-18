# Git Push 指南（2026-12-18 审计修复后）

> 仓库：`D:\remove\dsh-nightcord-skin` · 远端 `origin` = `https://github.com/zhaofish3-hash/dsh-nightcord-skin.git`
> 适用：`main` 上审计修复及之后的提交（代码快照 `67e9f3f`；本文件所属的 docs 提交只改文档）
> 相关：[npm-publish.md](./npm-publish.md)（下一次发布目标 **1.2.1**，尚未发）、[冒烟执行文档](./smoke-test-audit-fix-2026-12-18.md)
> 本文只写执行步骤；写文档时**尚未 push**。

## 0. 写文档时的仓库状态

| 项 | 状态（2026-12-18 18:20 左右，只读核对） |
|---|---|
| 本地分支 / HEAD | `main` / `67e9f3f`（`docs: record passing post-fix smoke retest`） |
| `origin/main` | `6dc63ee`（v1.2.0 发布记录） |
| 领先情况 | 写文档时 **ahead 12**：审计修复 7 个代码提交 + 5 个文档提交；提交这两份发布文档后会再多 1 个 docs 提交 |
| 已有发布 tag | `plugin-v1.2.0` → `ea00622`（旧发布提交，不要再动） |
| npm | latest = `1.2.0`；**本次审计修复还没有发到 npm** |
| 插件版本 | `plugin/package.json` = `1.2.0`（**尚未 bump**；发 npm 前必须按 npm 文档升到 `1.2.1`） |
| 远端协议 / 凭据 | HTTPS + Windows GCM；author 已配置；本机没有 `gh`，Actions 用浏览器看 |

12 个待推提交按从旧到新：

```text
52dde4f docs: 新增本地仓库代码审计指南（v1.2.0 快照）
a7ca311 fix(plugin): inject newest complete memory lines within shared limit
d379929 fix(plugin): bound knowledge summaries to the newest transcript window
21c05ef fix(plugin): isolate turn ownership and cancel abandoned Miku interjections
946ebb5 fix(client): drop stale room session on detach and recover Miku SSE
0528434 fix(plugin): share explicit model routing and surface pending Miku model changes
80c9226 fix(build): wire full Node gates and stop pet build writing tracked sources
b5d55f8 fix(plugin): close review-found timeout, stale response and status races
5110026 docs: add real smoke test execution guide
28a1a20 fix(client): swallow rejected reader.cancel while stopping SSE
bad9ebc docs: record first live smoke results and blank-session behavior
67e9f3f docs: record passing post-fix smoke retest
```

> 顺序提醒：**只推修复** → 直接按 §2。**同时发 1.2.1** → 先按 npm 文档 §1–§2 改版本、重建 `client.js`、提交 release commit；然后回到这里推 `main`，等 CI 绿，再 npm publish，成功后回来按 §4 打 tag。

## 1. 推送前检查（全绿再推）

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'

git status -sb
# 期望工作区干净；提交这两份文档后应为 ## main...origin/main [ahead 13]
# 若出现未跟踪文件：先看是什么，不要把 smoke 证据 / shots / dist / 运行数据带进提交

git branch --show-current                         # main
git log --oneline origin/main..HEAD              # 应只有上面那 12 个（加本文档提交）
git log --oneline HEAD..origin/main              # 期望空：远端没有本地缺的提交
git diff --check origin/main..HEAD               # exit 0

# 自动门禁（2026-12-18 审计修复后的基线）
node --test tools/test_nightcord_host.mjs        # 209 pass / 0 fail
node --test tools/test_nightcord_client.mjs      # 99 pass / 0 fail
node --test tools/test_plugin_runtime.mjs        # 6 pass / 0 fail
node tools/verify_pet_bundle.mjs                 # 通过
python tools/build_plugin.py --check             # exit 0（client.js 与源同源）
```

补充：

- 若 `build_plugin.py --check` 失败，先看是不是改了 `plugin/src/client/*` 没重建：`python tools/build_plugin.py --strict` 后再 `--check`，把新的 `plugin/client.js` 一起提交。不要手改 `client.js`。
- Python 皮肤门禁需要外部 token 白名单：`DSH_OFFICIAL_TOKENS`。本机没设时可以跳过，由 push 后的 Actions 拉 npm 包里的白名单来跑；不要拿「没跑」当通过。本地若已有该文件：`python tools/check_skin.py --skin skin`、`python tools/test_skin.py`。
- 若这次真的 bump 了版本：确认 `plugin/package.json`、`plugin/docs/DETAIL.md` 的当前版本行、`CHANGELOG.md` 顶部、重建后的 `client.js` 是同一次改动，并已在同一个 release commit 里。

## 2. 推送 main（fast-forward）

因为本地 `main` 是 `origin/main` 的直接后代，不需要合并，也不需要 force：

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
git fetch origin
git merge-base --is-ancestor origin/main HEAD; Write-Output "is_ancestor_exit=$LASTEXITCODE"
# 期望 0（exit code 会写到 $LASTEXITCODE，PowerShell 里用看 $? 的方式也可）

git log --oneline HEAD..origin/main
# 仍应为空；若不为空：远端有新提交。先读上面的提交，合并/变基并重跑门禁，不要直接 force

git push --dry-run origin main
git push origin main
```

- 不要在推之前 `git add -A` 或自己造 merge commit；当前 12 个审计/文档提交就按原样推上去。
- 如果 dry-run 显示 rejected / non-fast-forward：停止，按 §5 处理。
- **不要** `git push --tags`；只推 `main`（需要 tag 时按 §4 显式推单个 tag）。

### 推完立即核对

```powershell
git fetch origin
git status -sb
# 期望：## main...origin/main（不再 ahead / behind）

git rev-parse HEAD
git rev-parse origin/main
# 两个 SHA 必须相同

git log --oneline origin/main -5
```

之后看 GitHub Actions：`https://github.com/zhaofish3-hash/dsh-nightcord-skin/actions` 的 `skin-check`。推送 `main` 会触发它；重点看它是否真的跑了这几步：

- `夜聊宿主测试（9 个模块）` → 209 个测试全过（Node 22 上首次实跑需留意）
- `夜聊客户端与桌宠调度器测试（6 个模块）` → 99 个测试全过
- `桌宠 bundle 完整性` → 通过
- 原有的 `build_plugin.py --check`、Python 皮肤检查、`test_plugin_runtime`、安装脚本语法、对比度

**CI 没绿之前不要 npm publish，也不要打 tag。** 如果只是把修复推上 GitHub、暂不发布：到这里结束即可——npm 上的 1.2.0 没变化，用户不会自动拿到修复。

## 3. 只推修复 / 连发版怎么区分

| 这次想做什么 | 要做的事 |
|---|---|
| 只把审计修复推到 GitHub | 按 §1–§2 推 `main`；不改 `plugin/package.json`（保持 `1.2.0`），**不打** `plugin-v1.2.1` tag，不跑 npm 发布 |
| 发布 1.2.1 到 npm | 先按 [npm-publish.md](./npm-publish.md) §1–§2：版本改 `1.2.1`、重建 `client.js`、更新 CHANGELOG/DETAIL、提交 release commit；再回 §1–§2 推 `main`；等 CI 绿；npm publish；成功后按 §4 打 tag |
| npm 发完才允许打的 tag | `plugin-v1.2.1`（当前 `plugin-v1.2.0` 仍指向旧的 `ea00622`，不要覆盖或移动） |

> **不要**为了发版去 `git tag -f plugin-v1.2.0`；也不要重发 1.2.0。npm 已有 `1.2.0`，同版本重发会被拒绝；下一次版本是 `1.2.1`。

## 4. 发布成功后打 tag

以下只在 npm 发布已经成功且 `1.2.1` 已在 registry 可见之后做。

```powershell
Set-Location 'D:\remove\dsh-nightcord-skin'
$releaseVersion = '1.2.1'
$releaseTag = "plugin-v$releaseVersion"

git status -sb                     # 干净
git rev-parse HEAD                 # 记下 release commit（应与 npm 源一致）
git tag --list $releaseTag         # 期望空（不存在）
git tag -a $releaseTag -m "plugin v$releaseVersion：v1.2.0 审计修复"
git push origin "refs/tags/$releaseTag"
```

核验：

```powershell
git cat-file -t $releaseTag                   # tag（annotated）
git rev-parse "$releaseTag^{commit}"          # 应等于 npm 发布所用 release commit
git ls-remote --tags origin "refs/tags/$releaseTag"
# 输出里的对象应是 tag 对象（不是旧 ea00622），且 refs/tags/plugin-v1.2.0 仍指向旧值
```

- 如果发版提交之后又推了只改 docs 的提交，`HEAD` 已经不是 release commit：tag 要显式指向那次 release commit 的 SHA（`git tag -a $releaseTag <release-sha> -m ...`），别把版本 tag 打在只有文档的提交上。
- 可选 GitHub Release：把 `dist/nightcord-at-25-plugin-v1.2.1.zip` 作为附件；zip 的 SHA256 用 `Get-FileHash` 记录。上传前确认 zip 的 `package.json` 是 1.2.1。
- 不发 npm 就不打 `plugin-v1.2.1`；历史标签（`plugin-v1.2.0` 以及更早的纯皮肤 tag）一律不要动。

## 5. 凭据与常见问题

**当前凭据**：远端是 HTTPS；本机使用 Windows GCM 缓存（账号 `zhaofish3-hash`）。本次只读核对：remote 没有把 token 写进 URL，仍为 `https://github.com/zhaofish3-hash/dsh-nightcord-skin.git`。

- 若 `git push` 提示登录失败/凭据过期：
  ```powershell
  & 'D:\Git\ucrt64\bin\git-credential-manager.exe' github login --device --no-ui
  ```
  按屏幕输出的 GitHub device URL + code 在浏览器授权（本机 Chrome 已登录 `zhaofish3-hash`）；不要在终端参数、文档或提交里写 token。
- `! [rejected] main -> main (fetch first)` / non-fast-forward：
  ```powershell
  git fetch origin
  git log --oneline HEAD..origin/main     # 先看远端多出来的提交是什么
  git log --oneline origin/main..HEAD     # 看自己领先的
  ```
  把远端提交合并或 rebase 到本地，重跑 §1 全部门禁，再推。**不要 `--force` / `--force-with-lease`** 推共享的 `main`。
- push 失败不会影响本地提交；当前不需要 reset。若已经误推了不想要的提交到共享 main：用 `git revert <bad-sha>` 产生一个回退提交再推（不要改写历史）。
- Actions 红：先看红了哪一步——`prepublishOnly` 也会再跑 Node 三套 + bundle + build check；修复后新开 commit 并推，再等 CI。**不要绕过**。
- 不能 `git push --tags`（会带出旧皮肤 tag）；只显式推你要的那个 tag。
- push 之后 npm 仍是旧的 `1.2.0` 属正常：git 远端与 npm registry 是两件事；要让用户通过 npm 安装拿到修复，必须继续做 npm 发布文档。
