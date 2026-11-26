# PROGRESS · DSH「25时、Nightcord见。」皮肤

> 本文件记决策、阶段状态、commit hash。细节见 `docs/`，历史见 git log。

## 决策（已拍板）

| 日期 | 决策 | 理由 |
|---|---|---|
| 2026-11-27 | 主强调色 `#884499`（官方组合色），只给选中态/徽标/当前项；`#9B6BFF` 降级为 hover/发光辅助，不同时大用 | 官方辨识度；底稿 §2.2 与 refs/themes 结论一致 |
| 2026-11-27 | P0 只做暗色（dark-only），light 放 P2 | 工期与气质优先；「凌晨一点」是暗的 |
| 2026-11-27 | 底座 = observatory（BSD-3, css-only, 236 token, patches 1 个 `[class*=]`） | 底稿 §5 首选：语义锚点齐全、母题（刻度）与 25:00 同构 |
| 2026-11-27 | 不读浏览器 cookie、不追官方 8 小时视频；按 ぷちセカ 两帧定形态 | 用户授权边界 + YouTube bot 校验挡死；design-facts 标「自定，无像素依据」 |
| 2026-11-27 | 皮肤 id 固定 `nightcord-at-25`，不复用任何工坊皮肤 id | 底稿 R5 |
| 2026-11-27 | 只加载皮肤中心，`dsh-bloom-theme` 让位（临时禁用，可恢复） | 底稿 R4，两个主题抢 token |

## 阶段状态

- [x] 前置调研（底稿 FEASIBILITY / refs / 皮肤中心 contracts）
- [x] 上游底盘克隆：`D:\remove\_upstream\dsh-skins`（BSD-3，含 skin-center 源码与 65 套内置皮肤）
- [ ] 仓库骨架 + 底盘原样 + NOTICE + sync.ps1（builder，进行中）
- [ ] design-facts / token-map / implementation-plan（architect）
- [ ] skin.json / skin.css / patches.css 改写（builder）
- [ ] 集成、试穿、截图自查、WCAG（lead / verifier）
- [ ] 评审 + 回归

## 流水

- 2026-11-27 04:1x：建立仓库骨架：`.gitignore`、`NOTICE`（BSD-3 全文 + 非官方声明）、
  `sync.ps1`（校验后 robocopy `/MIR` 到 `%USERPROFILE%\.dsh\skins\nightcord-at-25`）、
  `skin/` 拷入 observatory 原样。commit 待填。
