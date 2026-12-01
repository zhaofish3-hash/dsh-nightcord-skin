# task-1 交接 · 实现方案与接口契约（architect）

> 状态：完成（token-map 已验收；design-facts / implementation-plan 转 task-6 继续）
> 上位交付物（builder 直接执行）：
> - `docs/token-map.md` —— 139 个唯一 token × 目标值（口径 B+，v1.2；`--dsw-font-family` 有意不声明），按底稿附录 A 分组，含 19 条 legacy 删除依据、39 条补齐、2 条 patches 逃逸舱、WCAG 自检 15/15。
> - `docs/token-map.json` —— 机器可读（`tokens` / `patchesExtraTokens` / `contrast`），builder 可脚本生成 skin.css，verifier 可逐条比对。
> - `docs/design-facts.md`、`docs/implementation-plan.md` —— 由 task-6 续产；评审以 design-facts 为「非 token 数值唯一出处」。

## 关键边界（实现者不得自行拿捏）
1. `skin/skin.css` = 单 `:root` 块、139 条声明（v1.2）、全部 335 白名单内、值逐条等于 token-map.json；禁 `rgba()/color-mix()/url()/@import`；不写 dark-theme 块。
2. `skin/skin.json` 走 v2 fail-closed：未知字段整份拒绝；`id=nightcord-at-25`、`accent=#884499`、`contributes.stylesheet=skin.css`、`patches=patches.css`、preview 两条都必须真实存在；P0 无 `facets`/hooks。
3. `skin/patches.css` 只做宿主未 token 化的面；目标 ≤12 条规则、`!important` ≤8、`[class*=]` 0；两条白名单外官方名（`--dsw-alias-hovercard-bg` / `--dsw-alias-toast-action`）放这里。
4. 验证命令：`python .team\architect\verify_skin_files.py`（A manifest / B token 逐条 / C patches / D preview）+ `powershell -File sync.ps1` 后设置→皮肤试穿。
5. 回滚：`sync.ps1 -Remove`（删 `%USERPROFILE%\.dsh\skins\nightcord-at-25`）即回默认；仓库侧 `git checkout -- skin/`。

## 风险（交给 Lead/verifier 盯）
- R1 皮肤中心未装/版本不符 → 加载器不认本地目录（Lead 前置）。
- R2 token 快照偏旧：官方现有 59 个白名单外 token，P0 只补了 2 个进 patches，其余走官方默认（多为中性灰，P1 再补）。
- R3 第三方面板（better-sidebar/knowledge/context）未逐个验证，掉色按 P1 处理。
- R4 preview 需试穿后截图补齐，缺文件时 verify 会 FAIL（预期，不是 bug）。
