# Git Push 指南

> 适用仓库：`dsh-nightcord-skin`（DSH 皮肤《25时·Nightcord见》）
> 文档状态：随仓库维护 · 最后更新 2026-12-02

本文说明：如何把本仓库推到远端（GitHub / Gitee 等）、推哪些内容、哪些东西**不推**，
以及两个版本（v0.4.0 分发版 / v0.5.0 本地自用版）的分工。

---

## 0. 先看结论（TL;DR）

| 项 | 结论 |
|---|---|
| 当前远程 | `origin` = `https://github.com/zhaofish3-hash/dsh-nightcord-skin.git`（公开） |
| 远端内容 | 只有 `main` 一条线性历史，起点是**脱敏快照**；本地开发史不在远端 |
| 分支布局 | `main` = **v0.4.0 公开版**（13 文件，纯 CSS）；`v0.5.0` = 自用版（15 文件，含 hooks + 自签 provenance） |
| 本地分支 | `main`（完整开发史，**不推**）/ `public`（对外快照，最新一条已在远端） |
| 标签 | 本地 `p0-v0.1.0` / `p2-v0.2.0` / `p4-v0.4.0` / `p9-v0.5.0` —— **不推**（指向的旧提交里带真实截图） |
| 分发包 | `dist/nightcord-at-25-v0.4.0.zip`（13 文件，纯 CSS，无 hooks，含 LICENSE/NOTICE） |
| 本地自用 | `dist/nightcord-at-25-v0.5.0.zip`（15 文件，含受信 hooks.mjs） |
| **不推的东西** | `dist/`、`shots/`（整目录，截图含真实会话标题与工作区名）、`refs/`、`docs/research-prompts.md` |
| 推之前必跑 | `python tools/release.py check`（31 项完整性巡检） |

---

## 1. 推之前：为什么先跑巡检

本仓库有一条硬约束：**`skin/skin.css` 是生成物**，由 `tools/gen_skin_css.py` 从
`docs/token-map.json` 生成，**禁止手改**。而 `skin/hooks.mjs` 与
`skin/dsh-market.provenance.json` 是成对的——改了 hooks 或 manifest 却没重签
provenance，宿主要判 tampered 并拒绝执行 hooks。

所以推送前的检查不是形式：

```bash
cd <repo>

# 1) 完整性巡检（31 项：静态契约 / 清单 / manifest / 资产 / 预览 / 凭据 /
#    部署一致 / 文档数字 / git 干净）
python tools/release.py check

# 2) 若改过 skin.json / hooks.mjs / patches.css —— 必须重签 provenance
python tools/sign_provenance.py

# 3) 再跑一次巡检确认全绿
python tools/release.py check
```

`check` 失败时**先修再推**，不要绕过。

---

## 2. 远程与身份

### 2.1 远端现状

公开仓库已建好并已推送首条脱敏快照：

- 地址：`https://github.com/zhaofish3-hash/dsh-nightcord-skin`
- 可见性：Public
- 远端 `main`：一条线性历史，起点是「脱敏快照」提交，不含本地开发史与旧截图

### 2.2 remote 已配置

```bash
git remote -v
# origin  https://github.com/zhaofish3-hash/dsh-nightcord-skin.git (fetch)
# origin  https://github.com/zhaofish3-hash/dsh-nightcord-skin.git (push)
```

换机器时补一次：`git remote add origin https://github.com/zhaofish3-hash/dsh-nightcord-skin.git`，
凭据走 Windows 凭据管理器里已有的 `git:https://zhaofish3-hash@github.com`。

### 2.3 提交作者

本地仓库配置仍是占位值（`Python Learner / python.learner@example.com`），
但**公开快照的提交作者显式写死为** `zhaofish3-hash <252742527+zhaofish3-hash@users.noreply.github.com>`，
由 `tools/publish_public.ps1` 注入，不依赖本地 `git config`。

---

## 3. 推送

### 3.1 为什么本地 main 不推

本地 `main` 有完整开发史，早期提交里存的是**带真实会话标题的验收截图**和本机绝对路径。
这些内容进了远端就撤不回来（fork、缓存、Event API 都会留副本），所以远端只收**当前工作区的脱敏快照**。

### 3.2 发布一条新快照

```powershell
cd <repo>

# 1) 先看清楚要发布什么（被忽略的 dist/ shots/ refs/ 不会进快照）
git status

# 2) 巡检
python tools/release.py check

# 3) 预演：只建提交不推
pwsh -File tools/publish_public.ps1 -Message "docs: 更新说明" -DryRun

# 4) 正式推
pwsh -File tools/publish_public.ps1 -Message "docs: 更新说明"
```

脚本做的事：`git add -A` → 取当前索引成树 → 以 `public` 为父建提交 →
推 `public:refs/heads/main` → 更新本地 `public` 分支。
另外它会**拦下** `shots/`、`dist/`、`refs/`、`docs/research-prompts.md` —— 出现即报错退出。

### 3.3 标签与历史

```bash
# 不要推：这些标签指向的旧提交里带真实截图
# git push origin --tags
```

远端只保留线性快照历史。要用某个阶段的代码，从本地标签 checkout，
或本地跑 `python tools/release.py pack --ref p4-v0.4.0-sanitized` 重新出包。

> **0.4.1 起（旧 ref 卫生）**：`release.py pack --ref` 会断言包内 `preview/*.jpg`
> 与当前工作区的脱敏基线逐字节一致；不一致直接拒绝打包（旧标签 `p4-v0.4.0` 的
> 预览图带真实会话标题，从它打不出来包了）。标签保留只为本地复现，**永远不推**。

---

## 4. 两个版本的分工（重要）

| | **v0.4.0（分发版）** | **v0.5.0（本地自用版）** |
|---|---|---|
| 标签 | `p4-v0.4.0-sanitized`（= `p4-v0.4.0` 树 + 脱敏预览） | `p9-v0.5.0`（= commit `a855c30`） |
| 文件数 | **13** | **15** |
| 组成 | skin.json / skin.css / patches.css / README×2 / assets×2 / preview×4 | 上述 + `hooks.mjs` + `dsh-market.provenance.json` |
| 主题切换 | 跟随宿主外观设置（无按钮） | **三色点一键切换暗/亮** |
| JS | 无（纯 CSS） | 一份受信 `hooks.mjs` |
| provenance | 无 | 自签（见下方风险） |
| 适合 | **对外分发 / 分享给他人** | **本机自用** |
| 包 | `dist/nightcord-at-25-v0.4.0.zip` | `dist/nightcord-at-25-v0.5.0.zip` |

### 为什么 v0.4.0 更适合对外分发

v0.5.0 的 `skin/dsh-market.provenance.json` 是**本项目自签**的可执行身份锁——
它绕过的是宿主对「用户目录皮肤执行 hooks」的信任门禁（没有它，宿主返回
HTTP 403 `hooks-require-review`）。

- **本机自用**：自签没问题，NOTICE 里已如实登记「自签、非市场来源」。
- **对外分发**：一份「未经官方市场审查却自称可执行」的凭证随包走，容易让人误以为
  它经过了官方审查。要分发给别人，应走官方创意工坊/市场流程，由**市场方**铸造
  provenance，而不是分发自签版本。

所以：**对外发布用 v0.4.0；本机留着 v0.5.0**。

### 重新打包 v0.4.0（从 git 复现）

```bash
cd <repo>

# 从标签打包（不改动工作区、不改动当前已安装版本）
python tools/release.py pack --ref p4-v0.4.0-sanitized

# 校验：字节可复现（重打两次 SHA256 相同）
python tools/release.py pack --ref p4-v0.4.0-sanitized
```

产物固定时间戳 → 同样的 tree 永远打出同样的字节。

---

## 5. 分发包与安装

### 5.1 DSH 的皮肤安装形态

DSH 的社区皮肤**不是插件、不是安装包**，就是一个普通目录：

```
%USERPROFILE%\.dsh\skins\<skin-id>\
```

把 `nightcord-at-25-v0.4.0.zip` 解压，把里面的 `nightcord-at-25/` 整个目录放进
`~/.dsh/skins/` 即可。**无需重启 DSH**，重开卡片或刷新页面即被 skin-center 收录。

### 5.2 用本项目的工具安装

```bash
# 安装（自动备份旧版 → 原子落位）
python tools/release.py install --zip dist/nightcord-at-25-v0.4.0.zip

# 安装后校验：逐字节 + catalog 收录 + active 指向
DSH_GUI_URL=http://127.0.0.1:<port> python tools/release.py verify
```

> `DSH_GUI_URL` 的端口每次 DSH 启动都会变。**不要硬编码**，用探测脚本拿：
> ```powershell
> $ports = Get-NetTCPConnection -LocalAddress 127.0.0.1 -State Listen |
>          Select-Object -ExpandProperty LocalPort -Unique
> foreach ($p in $ports) {
>   try { $r = Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$p/api/skin-center/v2/active" -TimeoutSec 2
>         if ($r.StatusCode -eq 200) { "FOUND http://127.0.0.1:$p" } } catch {}
> }
> ```

---

## 6. 推送前自检清单

```
□ python tools/release.py check           → 31/31 PASS
□ git status                              → 知道这次要发布哪些文件
□ 确认 shots/ dist/ refs/ research-prompts 不在索引里（publish_public.ps1 会兜底拦）
□ 新预览图里没有真实会话标题 / 工作区名 / 用户名（肉眼过一遍 4 张）
□ 若改过 hooks/manifest/patches：已跑 sign_provenance.py
□ pwsh -File tools/publish_public.ps1 -Message "..." -DryRun  → 看文件数对不对
```


---

## 7. 常见问题

**Q：推上去的仓库里有 `skin/hooks.mjs` 和 `skin/dsh-market.provenance.json`，有问题吗？**
仓库是**源码库**，包含全部工作成果是正常的，对外分发才需要用 v0.4.0 包。
但请注意：仓库里的 provenance 是自签的，NOTICE 已如实登记。

**Q：能只推 v0.4.0 的历史吗？**
不建议改写历史。`p4-v0.4.0` 标签已经指到那个提交，别人可以从标签 checkout 出纯 CSS 版本：
```bash
git checkout p4-v0.4.0
```

**Q：push 被拒绝（non-fast-forward）？**
说明远端有你没有的提交。先 `git fetch origin` 看差异，确认不是别人推的再决定：
```bash
git fetch origin
git log --oneline origin/main..main   # 我有而远端没有的
git log --oneline main..origin/main   # 远端有而我没有的
```

**Q：换机器后如何恢复？**
```bash
git clone <repo-url>
cd dsh-nightcord-skin
python tools/release.py check
python tools/release.py install
```
注意 `core.autocrlf=true` 的 Windows：仓库已用 `.gitattributes`（`eol=lf`）钉住，
否则 `gen_skin_css.py --check` 的字节校验会因 CRLF 失效。

**Q：能删掉远端上的某个提交吗？**
不建议。若确需重写历史，`git push --force-with-lease`（比 `--force` 安全），
但**只在确认无人协作**时使用。

---

## 8. 相关文件

| 文件 | 作用 |
|---|---|
| `HANDOFF.md` | 全量项目交接（环境 / 机制 / 冻结口径 / 验收 / 风险） |
| `PROGRESS.md` | 阶段流水与验收结论 |
| `docs/design-facts.md` | 唯一事实源（每个数值的依据与证据） |
| `docs/token-map.json` | 机器源（139 token × 明暗双值） |
| `tools/release.py` | 巡检 / 打包 / 安装 / 校验 |
| `tools/sign_provenance.py` | provenance 重签（改 hooks 或 manifest 后必跑） |
| `NOTICE` | 非官方声明与素材归属 |
