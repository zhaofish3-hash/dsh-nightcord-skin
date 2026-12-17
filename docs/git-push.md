# Git Push 指南（v1.2.0 当前口径）

> 仓库：`D:/remove/dsh-nightcord-skin` · 远端 `origin` = `https://github.com/zhaofish3-hash/dsh-nightcord-skin.git`
> 最后更新：2026-12-18 · 适用版本：`1.2.0`（白初音独立 Agent + 夜聊室增强，开发在 `feat/1.1.0-nightcord` 分支）

---

## 0. 当前仓库状态（推之前先看）

| 项 | 现状 |
|---|---|
| 当前分支 | `feat/1.1.0-nightcord`（HEAD = 最新提交） |
| 远端 `origin/main` | `c51c593 docs: 记录插件已发布到 npm` |
| 本分支与 `origin/main` 关系 | **严格领先 65 个提交**（含文档提交；merge-base = `origin/main` 尖端）→ 可直接 fast-forward 推 `main`，也可先推特性分支开 PR |
| 远端特性分支 | 尚无 `origin/feat/1.1.0-nightcord` |
| 本地其他分支 | `main`（落后 `origin/main` 6 个提交，勿直接推）、`dev`（`7f97fbe` v1.0.1）、`release/1.0.2-0.3-compat` |
| 提交作者 | 已配置 `zhaofish3-hash <252742527+zhaofish3-hash@users.noreply.github.com>` |
| 凭据 | Windows 凭据管理器里的 `git:https://zhaofish3-hash@github.com`（HTTPS） |
| 版本号 | `plugin/package.json` 仍是 `1.1.0`；CHANGELOG 顶部为 `## 1.2.0-dev（进行中）`——**发布前先按 `docs/npm-publish.md` §1 升到 1.2.0** |

> 旧版 `docs/git-push.md` 里「只推 public 快照、本地 main 不推」是 v0.4/v0.5 纯皮肤时代的口径；现在 `origin/main` 已包含插件包（`plugin/`），仓库就是完整源码库。`tools/publish_public.ps1`（脱敏快照脚本）只在需要把工作区快照追加到 `origin/main` 时用，日常开发直接推分支即可。

---

## 1. 推之前必跑（全绿再推）

```bash
cd D:/remove/dsh-nightcord-skin

python tools/build_plugin.py --strict          # 重建 plugin/client.js（改了 client 源必须跑）
python tools/build_plugin.py --check           # 必须 [OK] client.js 最新
python tools/check_skin.py --skin skin         # [PASS] 契约校验通过
python tools/test_skin.py                      # 41 通过 / 0 失败
node --test tools/test_plugin_runtime.mjs      # 6 / 6
node --test tools/test_nightcord_host.mjs      # 189 / 189
node --test tools/test_nightcord_client.mjs    # 90 / 90
node tools/verify_pet_bundle.mjs               # 桌宠 bundle 校验通过
python tools/pack_plugin.py                    # 打包 dist/nightcord-at-25-plugin-v<version>.zip（记下 SHA256）
```

> **CRLF 坑**：`build_plugin.py --check` 按字节比对 `client.js`。用 Python 写源码时务必 `open(..., 'w', encoding='utf-8', newline='\n')` 保持 LF，否则会报「client.js 与源不一致」。
> **版本号**：`PLUGIN_VERSION` 由 `build_plugin.py` 从 `plugin/package.json` 注入 `client.js`；升版本后必须重跑 `build_plugin.py`（不带 `--check`）再提交。

---

## 2. 提交与检查（工作区）

```bash
git status                         # 确认只有预期改动；dist/ shots/ refs/ node_modules 被 .gitignore 忽略
git diff --stat
git add -A
git commit -m "release(plugin): v1.2.0 ..."
```

**永远不进仓库**（`.gitignore` 已拦，仍建议肉眼确认）：
- `dist/`（打包产物）、`shots/`（含真实会话标题的截图）、`refs/`（内部分析）、`docs/research-prompts.md`、`tools/_*.py`、`plugin/node_modules`（桌宠重打包时的 junction，用完要删）、`~/.dsh/` 下的任何运行数据。

---

## 3. 推送（二选一）

### 方式 A（推荐）：先推特性分支，再合并 main

```bash
git push -u origin feat/1.1.0-nightcord
# 到 GitHub 开 PR（base: main ← compare: feat/1.1.0-nightcord），检查 Files changed 后 Merge
```

合并后同步本地：

```bash
git checkout main
git fetch origin
git pull --ff-only origin main
```

### 方式 B：直接推 main（fast-forward）

因为 `feat/1.1.0-nightcord` 是 `origin/main` 的直接后代，可一条命令 fast-forward：

```bash
git push origin HEAD:main
# 或先快进本地 main 再推：
git checkout main && git merge --ff-only feat/1.1.0-nightcord && git push origin main
```

### 打标签（发布 npm 版本后）

```bash
git tag -a plugin-v1.2.0 -m "plugin v1.2.0：白初音独立 Agent + 夜聊室增强"
git push origin plugin-v1.2.0
```

> 历史标签 `v0.4.x / v0.5.x / p4-*` 属于纯皮肤时代，**不要** `git push --tags`（会连旧标签一起推）。

### 验证推送结果

```bash
git fetch origin
git log --oneline origin/main -5
git status -sb                     # 应显示与 origin/main 同步（或分支已 upstream）
```

---

## 4. 本次待推送内容概览（1.2.0-dev，约 65 个提交）

主要功能提交（由旧到新）：

| 提交 | 内容 |
|---|---|
| `e38326b` | v1.2 阶段一：四人网名（K/雪/enana/Amia）、侧栏在线开关、用户资料 `setUserProfile` |
| `25d1e64` | 阶段二：运行时设置 `settings.json` + `/settings` API、桌宠右键菜单 `miku-menu.js` |
| `935d360` | 阶段三：白Miku 通道 `miku.js` + `/miku/events` `/miku/say`、气泡 `miku-bubble.js` |
| `6743abf` | 阶段四：白Miku 独立 Agent（`agents.create` + preset + persona + `/miku/say`）、宿主 `/me` |
| `bfa5eba` | 阶段五：点名白Miku 先插话、公开/私聊可见性边界、页面渲染 `mikuLines` |
| `751c2bb` | 阶段六：本地记忆自动写入、知识库总结（`miku-summary.js`）、菜单快捷动作接实 |
| `d4beb83` `f4400cd` | 修复：白Miku 会话头补 `meta.cwd`（历史加载 `session/not-found`）、测试隔离 |
| `d5bea7e` | 修复：followup 补 `role:'user'`（`DeepSeek Messages transport failed`） |
| `a4d2a1e` `f70dd3d` | 修复：会话创建/恢复竞争与旧会话校验失败自愈（隔离 `.broken-<ts>`） |
| `accbe90` `1741b57` | 白Miku 人设按原卡 05 重写 → 五个人设按母本扩写到 2–3k 字 |
| `37cc8ba` | 危机关怀 `[CARE]` 改为可开关设置 `crisisCare`（默认关） |
| `f633dd7` | 五张人设边界补回母本「敏感议题…忠实呈现，不加安全提示」 |

新增文件：`plugin/src/host/{settings,miku,miku-agent,miku-memory,miku-summary}.js`、`plugin/src/client/{miku-menu,miku-bubble}.js`、`tools/test_nightcord_{settings,menu,miku_bubble,miku_agent,miku_memory,miku_summary}.mjs`、`docs/v1.2-miku-agent-plan.md`、`docs/tasks/notes/v12-probe-result.md` 等；`tools/probe-plugin/`（nc-probe 探针）也在仓库里，属开发工具（不打包进 npm 包与 zip）。

---

## 5. 推送前自检清单

```
□ python tools/build_plugin.py --check      → [OK] client.js 最新（版本号与 package.json 一致）
□ python tools/pack_plugin.py               → dist/nightcord-at-25-plugin-v1.2.0.zip，记下 SHA256
□ 全部门禁通过（见 §1）
□ git status                                → 只有预期改动；无 dist/ shots/ refs/ node_modules
□ CHANGELOG 顶部已从 1.2.0-dev 改为 1.2.0 正式标题（若本次是正式发版）
□ plugin/package.json version 已升到 1.2.0（若本次要发 npm）
□ 文档版本号一致：README.md / README.zh.md / plugin/README.md / plugin/docs/DETAIL.md / plugin/locale/*.json
□ 推送后 git fetch && git log origin/main -3 确认
```

---

## 6. 常见问题

**Q：push 被拒（non-fast-forward / rejected）？**
```bash
git fetch origin
git log --oneline HEAD..origin/main     # 远端有而我没有的
git log --oneline origin/main..HEAD     # 我有而远端没有的
```
先合并/变基远端提交再推；不要 `--force`。

**Q：能不能强推？**
只在确认无人协作、且明确要改写历史时用 `git push --force-with-lease`；常规发版用新提交（`git revert` 回滚再推）。

**Q：本地 `main` 显示 behind origin/main 6？**
本地 `main` 停在 `c88b9f7`，`origin/main` 已前进到 `c51c593`（含 npm 发布相关提交）。不要直接 `git push origin main`（会被拒）；按 §3 方式 A/B 用 `feat/1.1.0-nightcord` 快进或合并。

**Q：探针 nc-probe 要推吗？**
`tools/probe-plugin/` 是仓库里的开发探针源码（已跟踪），随仓库推送没问题；它不会进 `plugin/` 的 npm 包或 `dist/*.zip`。你本机 profile 里安装的探针用 `pwsh -File tools/probe_uninstall.ps1` 卸载（不涉及仓库）。

**Q：推送后 npm 还没发，用户装到的是什么？**
npm 上仍是旧版本（实测 `npm view dsh-skin-nightcord-at-25 version` → **1.0.2**，1.1.0 并未发到 npm，README 里“已发布”是旧口径）；`dsh plugin add dsh-skin-nightcord-at-25` 只会拿到 npm 已发布的 1.0.2。要让用户拿到 1.2.0（含 1.1.0 夜聊室 + 1.2.0 白Miku），需要按 `docs/npm-publish.md` 执行 `npm publish`，发布说明里应同时列出 1.1.0 与 1.2.0 的变更。
