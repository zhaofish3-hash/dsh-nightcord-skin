# Git Push 指南

> 适用仓库：`dsh-nightcord-skin`（DSH 皮肤《25时·Nightcord见》）
> 文档状态：随仓库维护 · 最后更新 2026-12-02

本文说明：如何把本仓库推到远端（GitHub / Gitee 等）、推哪些内容、哪些东西**不推**，
以及两个版本（v0.4.0 分发版 / v0.5.0 本地自用版）的分工。

---

## 0. 先看结论（TL;DR）

| 项 | 结论 |
|---|---|
| 当前远程 | **未配置**（`git remote -v` 为空）——推之前需先添加 |
| 分支 | `main`（单分支，70 次提交，无其它本地分支） |
| 标签 | `p0-v0.1.0` / `p2-v0.2.0` / `p4-v0.4.0` / `p9-v0.5.0` |
| 分发包 | `dist/nightcord-at-25-v0.4.0.zip`（11 文件，纯 CSS，无 hooks） |
| 本地自用 | `dist/nightcord-at-25-v0.5.0.zip`（13 文件，含受信 hooks.mjs） |
| **不推的东西** | `dist/`（分发包）、`shots/tokens-*`（过程快照）、`docs/research-prompts.md` |
| 推之前必跑 | `python tools/release.py check`（21 项完整性巡检） |

---

## 1. 推之前：为什么先跑巡检

本仓库有一条硬约束：**`skin/skin.css` 是生成物**，由 `tools/gen_skin_css.py` 从
`docs/token-map.json` 生成，**禁止手改**。而 `skin/hooks.mjs` 与
`skin/dsh-market.provenance.json` 是成对的——改了 hooks 或 manifest 却没重签
provenance，宿主要判 tampered 并拒绝执行 hooks。

所以推送前的检查不是形式：

```bash
cd /d/remove/dsh-nightcord-skin

# 1) 完整性巡检（21 项：静态契约 / 清单 / manifest / 资产 / 预览 / 凭据 /
#    部署一致 / 文档数字 / git 干净）
python tools/release.py check

# 2) 若改过 skin.json / hooks.mjs / patches.css —— 必须重签 provenance
python tools/sign_provenance.py

# 3) 再跑一次巡检确认全绿
python tools/release.py check
```

`check` 失败时**先修再推**，不要绕过。

---

## 2. 配置远程仓库

### 2.1 在远端建仓

在 GitHub / Gitee 上新建一个**空仓库**（不要勾选 "Add a README"，否则历史会冲突）。

建议：

- 仓库名：`dsh-nightcord-skin`
- 描述：`PJSK《25時、ナイトコードで。》同人配色皮肤（DSH / DeepSeek Harness）`
- 可见性：**Public**（本项目是同人作品，欢迎协作）或 Private（自用）

### 2.2 添加 remote

```bash
cd /d/remove/dsh-nightcord-skin

# SSH（推荐，无需每次输密码）
git remote add origin git@github.com:<你的账号>/dsh-nightcord-skin.git

# 或 HTTPS
git remote add origin https://github.com/<你的账号>/dsh-nightcord-skin.git

# 确认
git remote -v
# origin  git@github.com:<你的账号>/dsh-nightcord-skin.git (fetch)
# origin  git@github.com:<你的账号>/dsh-nightcord-skin.git (push)
```

### 2.3 身份确认（防止提交作者信息错乱）

```bash
git config user.name  "你的名字"
git config user.email "你的邮箱@example.com"
```

仓库当前值是 `Python Learner / python.learner@example.com`（占位）。
**推之前改成你自己的**，否则提交历史里会留下错误的作者信息。

> 只想改这个仓库、不影响全局：`git config user.name ...`（在仓库目录下执行即可）。

---

## 3. 推送

### 3.1 首次推送

```bash
cd /d/remove/dsh-nightcord-skin

git status                  # 确认工作区干净（research-prompts.md 除外，它已被忽略策略放行）
git log --oneline -3        # 确认要推的提交
git push -u origin main
```

`-u` 建立上游追踪，之后直接 `git push` 即可。

### 3.2 后续推送

```bash
git add -A -- . ':!docs/research-prompts.md'
git commit -m "..."
git push
```

### 3.3 推标签（版本发布）

标签是**发布动作**，建议只在确认版本验收通过后推：

```bash
# 本仓库的标签约定：p<阶段>-v<版本>，见既有 p0-v0.1.0 / p2-v0.2.0
git push origin p4-v0.4.0     # 分发版标记
git push origin p9-v0.5.0     # 自用版标记（可选）
git push origin --tags        # 或一次推全部
```

---

## 4. 两个版本的分工（重要）

| | **v0.4.0（分发版）** | **v0.5.0（本地自用版）** |
|---|---|---|
| 标签 | `p4-v0.4.0`（= commit `5b35f5c`） | `p9-v0.5.0`（= commit `a855c30`） |
| 文件数 | **11** | **13** |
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
cd /d/remove/dsh-nightcord-skin

# 从标签打包（不改动工作区、不改动当前已安装版本）
python tools/release.py pack --ref p4-v0.4.0

# 校验：字节可复现（重打两次 SHA256 相同）
python tools/release.py pack --ref p4-v0.4.0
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
□ python tools/release.py check           → 21/21 PASS
□ git status                              → 工作区干净
□ git config user.name / user.email       → 已改成你的身份
□ git remote -v                           → origin 已配置
□ 确认 .gitignore 覆盖 dist/ 与 shots/tokens-*
□ 若改过 hooks/manifest：已跑 sign_provenance.py
□ 若发版：标签已建（p<阶段>-v<版本>）
□ 分发包用的是 v0.4.0（不含 hooks/provenance）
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
