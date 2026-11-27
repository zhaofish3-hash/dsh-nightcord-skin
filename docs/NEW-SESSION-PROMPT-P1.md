# 新会话任务提示词 · DSH Nightcord 皮肤（P1 收尾 + P2）

> 用法：新会话第一条消息整段粘贴（或让模型先读本文件）。写于 2026-11-27，暂停点 HEAD `0d589d8`。

---

DSH「25时、Nightcord见。」皮肤项目，接手继续。先读这三份，再动手：

1. `D:\remove\dsh-nightcord-skin\docs\HANDOFF-P1.md`（交接文档：环境、已交付、恢复清单、口径、工具、风险）
2. `D:\remove\dsh-nightcord-skin\PROGRESS.md` 的「暂停点」一节
3. `D:\remove\dsh-nightcord-skin\docs\design-facts.md` 的 §P1 与 `docs\token-map.md` §0

**一句话现状**：P0 已完成并验收（tag `p0-v0.1.0`），皮肤正在运行（active=nightcord-at-25）；P1 第一批 PASS，P1 第二批实现+评审 PASS，停在 4 条 nice-to-have 里的 N9（按钮过渡），未做最终验收；P2 未开始。

**环境要点（别重查、别重装）**
- 仓库 `D:\remove\dsh-nightcord-skin`，独立 git；当前 HEAD `0d589d8`，工作区干净；`%USERPROFILE%\.dsh\skins\nightcord-at-25` 与仓库 `skin/` 逐字节一致。
- 皮肤中心 `@linxin666/dsh-client-ui-skin-center@0.4.22` 已装并 live；bloom 主题已临时禁用。
- GUI 端口每次启动会变：从系统提示里抄 Web GUI URL，先 `$env:DSH_GUI_URL='http://127.0.0.1:<port>'`，所有 tools 都读它（`gui_shot.py` / `capture_screens.py` / `dump_tokens.py` / `activate_skin.py` / `verify_p0.py`）。
- playwright 只有 python 版，脚本一律 `.py`；截图已带 `--disable-lcd-text --force-color-profile=srgb`。

**本阶段任务（按序）**
1. 收 P1 第二批尾巴：N9 按钮过渡实测（全局 `body button` 会替换宿主 `.3s cubic-bezier` → 收窄到明确选择器或去掉；session 行过渡保留；`[role='menuitem']` 过渡**默认回退**，维持 design-facts v2.4「菜单项动效未做」）；builder 出三勾矩阵并 commit；若 button 选择器改动，architect 更 docs v2.4.2（§P1.9/P1-15/§P1.12 各一处）。
2. reviewer 轻量复审 → verifier 最终验收（`check_p1b.py` A–J + 受影响屏重拍 + token 回归 0 + console 0）。
3. 收尾：`docs/p1-acceptance-batch2.md` + PROGRESS 定稿 + 知识库《任务总结 … P1》。
4. 之后做 P2（先跟用户确认范围）：light 版 `#F5F5F9`「空 SEKAI」苍白基调（**不许反色**）→ 四张 preview（明暗 × 空态/长对话，schema 要求成对）→ README + 非官方声明 + attribution（自绘 SVG 来源）。
5. 证据标准不变：颜色语义残留 0、官方 token 缺失 0、WCAG 正文 ≥4.5 / UI ≥3、每屏 1440×900 截图 + computed 数字，不许「看着差不多」。

**已定口径（不要推翻）**：#884499 只给选中/当前项/徽标；#9B6BFF 只给焦点；hero 25:00 用 `label-tertiary #9C93B8`；行距 24px 保留（22px 要用户拍板）；token 白名单 335 冻结、**不新增 `--dsw-*`**；白名单外官方现行名走 patches `body{}`；定位常数走 §P1.7 P1-12 豁免；refs 只内部分析、不进分发物；不改官方包/node_modules/cordis.patch.yml、不写 TS。

**团队**：本轮剩余工作含实现（builder）、文档（architect）、评审（reviewer）、独立验收（verifier），建议用共享任务板小批次派工：写范围分开（skin/ vs docs/ vs .team/*），依赖用 blockedBy 串好；收尾后把结论写回仓库 docs/reviews/ 与 PROGRESS。用户已授权这套团队用法。

**汇报格式（每轮结尾 5 行）**：做了什么 / 证据（路径+数字）/ 卡在哪 / 下一步 / 需要用户做的事。需要用户动手的写清「去哪、做什么、带回什么」。
