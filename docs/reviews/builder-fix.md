# builder · task-4 修复记录（fix.md）

> 上游：reviewer `task-3` 结论 **PASS，must-fix = 0**（`.team/reviewer/review.md` §0/§9）。
> 本任务没有阻塞项要修；按 Lead 拍板只收 3 条 skin/ 相关 nice-to-have，范围不扩大。
> 实现上下文见 `.team/builder/build.md` §6.2（v1.2 最终态）与 §6.3（presented-file 修复）。

## 1. must-fix 处置

**0 条**，无需修复。reviewer 的 9 条 nice-to-have 里，6 条属 Lead 验收证据/仓库收尾（未提交文件、
verify-catalog.json、p0-3-dark-5 截图等），不在 builder 的 skin/ 实现范围；skin/ 相关 3 条按 Lead
指示全部收下（第 4 条 reviewer 建议保留防御性写法，已补注释；第 8 条收窄选择器放 P1）。

## 2. 本轮改动（commit `fbe77ec`，一个 commit）

1. `skin/patches.css` 第 6 节 presented-file 两条：同值字面量 → token 引用（防 token 漂移）
   - `background-color: var(--dsw-alias-bg-layer-2);`（值 #1B1030）
   - `color: var(--dsw-alias-link);`（值 #A98BE0）
   实跑确认 computed 值不变：卡底 `rgb(27,16,48)`（= #1B1030）、图标 `rgb(169,139,224)`（= #A98BE0），
   token 变量 `--dsw-alias-bg-layer-2=#1B1030` / `--dsw-alias-link=#A98BE0` 在元素上正常解析。
2. `tools/gen_skin_css.py` + `skin/skin.css` 生成头：版本从 `docs/token-map.json` 的 `version` 读，
   头注释由「token-map v1.0」变为「token-map **v1.2**」；重生成后 139 条 token 值零变化。
3. `skin/patches.css` 死锚点注释（不删，保可移植性）：`[data-pane='sidebar']`、`[data-pane='details']`、
   `[data-dsh-frame]` 各补一句「旧 shell 兼容锚点，当前 0.2.2-rc.5 live DOM 未命中，规则由同组
   `[data-slot]`/`[data-dsh-surface]`/`[data-phase]` 生效」；4 个 `!important` 处补「与 observatory
   一致的防御性写法」说明（对应 reviewer §5 #2/#4）。

## 3. 回归（全部实跑，全绿）

```powershell
python tools\gen_skin_css.py            # 139 条，与 token-map.json 一致
python tools\gen_skin_css.py --check    # PASS：139 条值与 token-map 一致
python tools\gen_skin_css.py --out shots\_regen-check.css   # 与仓库 skin.css 逐字节一致
                                     # SHA256 6D36B582A8920FF1D7A77834B9DCDD17C80782FEBB12165450D7190D664C2E48
python ..\.team\architect\verify_skin_files.py   # PASS（0 warn）
python tools\check_skin.py --skin skin           # PASS：139 条白名单内 + patches 2 条逃逸舱（2 warning，0 error）
python tools\test_skin.py                        # 26 通过 / 0 失败
pwsh -NoProfile -File sync.ps1                   # PASS → ~/.dsh/skins/nightcord-at-25
python tools\dump_tokens.py --out shots\tokens-nightcord-final2.json --baseline shots\tokens-baseline-default.json
python tools\classify_residual.py shots\tokens-nightcord-final2.residual.json
```

- dump：skin=nightcord-at-25、dark=True、colorScheme=dark；**html 23 / body 335 token**、
  **官方 token 缺失 0**；比较 341 / 变 140 / 残留 201。
- classify：**颜色语义残留 0**（残留 201 均为非颜色：font/radius/corner-shape/focus-ring-width/
  backdrop-filter，属 implementation-plan §2.2 允许项）。
- 视觉回归：`shots/p0-2-dark-6.png`（presented-file 卡；computed 值同上，肉眼与 -5 版一致）。
- 「139 条值仍等于 token-map」确认：`gen_skin_css.py --check` PASS + 逐字节重生成一致（SHA256 相同）。

## 4. 剩余风险

1. reviewer §5 的 #6/#7（验收证据缺口：verify-catalog.json、p0-3-dark-5 不是代码块屏）属 Lead/verifier
   收尾范围，builder 不动。
2. 非颜色残留 201 条按 implementation-plan §2.2 允许；若 verifier 用更严口径判 shadow/elevation，
   需再核（不影响 skin 代码正确性）。
3. light 模式（P2）、shiki 语法高亮紫化（P1-6）、第三方面板（P1）仍按原计划延后。
4. patches 的 `[data-pane]`/`[data-dsh-frame]` 为旧 shell/桌面端兼容锚点，当前 shell 不消费（惰性规则），
   已在注释标明来源与现状。

## 5. 结论

- review must-fix 全部关闭（本来为 0；本轮只做 Lead 指定的 3 条 nice-to-have）。
- 回归全绿：check_skin / gen --check / verify_skin_files / test_skin 26/26 / live dump（缺失 0、颜色残留 0）。
- 改动范围受控：只动 `skin/skin.css`（生成头注释）、`skin/patches.css`（2 处 var + 注释）、
  `tools/gen_skin_css.py`（版本读入），未改 token 值、未改 docs、未碰其它文件。
- commit：`fbe77ec`（实现）→ PROGRESS 记录（提交后填）。
