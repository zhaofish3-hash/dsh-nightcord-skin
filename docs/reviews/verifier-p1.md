# P1 细节皮验收 20261127-083605（iter r3）
- GUI：http://127.0.0.1:55626   skin='nightcord-at-25'
- 汇总：pass=22 fail=0 warn=0 info=0

## A 25:00 时钟

- anchor=[data-conversation-header-corner] has_2500=True tabular=True font=12px/16px 字距=0.96px color=rgb(133, 123, 160) contrast=5.04

## B 输入卡线

- idle_line=True focus_line=True idle色=#2A2440 focus色=#9B6BFF（focus token=#9B6BFF/#9B6BFF，匹配=True）对比度=5.42 card_bg=rgb(18, 11, 34)

## C 用户轮左缘

- applied=True 实现=bubble border=['0px', 'rgb(237, 234, 247)'] accent=True shadow=rgb(136, 68, 153) 2px 0px 0px 0px inset

## D 成员圆点

- applied=True colors=#8888CC, #BB6688, #CCAA88, #DDAACC, #BB6688 hash_mismatch=0 zoom=D:\remove\.team\verifier\tools\..\shots\p1-r3\p1-dots-zoom.png

## E 成员色对比度（对 #0B0814）

- kanade #BB6688：5.07（色相 336°）
- mafuyu #8888CC：6.08（色相 240°）
- ena #CCAA88：9.13（色相 30°）
- mizuki #DDAACC：10.10（色相 320°）
- 色相区分：{"mafuyu_hue": 240.0, "mizuki_hue": 320.0, "hue_diff_deg": 80.0, "rgb_distance": 91.5, "note": "4px 下可辨性以 p1-dots-zoom.png 人工判读为准"}

## F 回归

- skin=nightcord-at-25 body=335 html=23 official_missing=0 color_residual=0

## G 边界

- 1280x800：overflowX=False card=[416, 659, 712, 99]
- 1920x1080：overflowX=False card=[616, 939, 952, 99]

## H 行距对比

- {"files": {"24": true, "22": true}, "size": [[1440, 900], [1440, 900]], "diff_ratio": 0.00388}

## I 长文本（12 行草稿，不发送）

- applied=True card=[464, 503, 774, 355] inView=True overflowX=False inputScroll=[292, 292] shot=D:\remove\.team\verifier\tools\..\shots\p1-r3\p1-longtext-24.png

## 全部结果

- [PASS] `A.clock` 25:00 出现（锚点 [data-conversation-header-corner]，content="25:00", 12px/16px, 字距 0.96px, color=rgb(133, 123, 160), tabular-nums）
- [PASS] `A.clock.contrast` 25:00 文字对侧栏底对比度 5.04 ≥ 3:1（caption 档建议 ≥4.5:1）
- [PASS] `B.composer.host_shadow` 宿主 box-shadow 未被覆盖（idle 层数=4）
- [PASS] `B.composer` 输入卡底缘线：idle=True focus=True（border idle=['1px', 'rgba(42, 36, 64, 0.3)'] / focus=['1px', 'rgb(155, 107, 255)']，宿主 box-shadow 层数=4）
- [PASS] `B.composer.focus` focus 线 = 焦点语义 token #9B6BFF（#9B6BFF）
- [PASS] `B.composer.contrast` focus 线 #9B6BFF 对卡片底 rgb(18, 11, 34) 对比度 5.42 ≥ 3:1
- [PASS] `I.longtext` 12 行草稿：输入卡在视口内、无横向溢出（card=[464, 503, 774, 355]，输入区 scrollH/clientH=[292, 292]）
- [PASS] `C.userrow` 用户轮左缘 2px #884499 生效（实现=bubble，border=0px rgb(237, 234, 247)，shadow='rgb(136, 68, 153) 2px 0px 0px 0px inset'）
- [PASS] `D.dots` 侧栏成员圆点生效：4px、命中成员色 4 种（#8888CC, #BB6688, #CCAA88, #DDAACC）
- [PASS] `D.dots.hash_rule` 圆点颜色与 UUID 末位哈希规则一致（同一会话颜色稳定）
- [PASS] `E.member.kanade` 成员色 #BB6688 对侧栏底对比度 5.07 ≥ 3:1（色相 336°）
- [PASS] `E.member.mafuyu` 成员色 #8888CC 对侧栏底对比度 6.08 ≥ 3:1（色相 240°）
- [PASS] `E.member.ena` 成员色 #CCAA88 对侧栏底对比度 9.13 ≥ 3:1（色相 30°）
- [PASS] `E.member.mizuki` 成员色 #DDAACC 对侧栏底对比度 10.10 ≥ 3:1（色相 320°）
- [PASS] `E.member.hue` 真冬 #8888CC 与瑞希 #DDAACC 色相差 80°（≥15°，4px 下应可辨；以放大特写人工确认为准）
- [PASS] `F.tokens.skin` token 快照 skin=nightcord-at-25，body 335 / html 23
- [PASS] `F.tokens.missing` 官方 token 缺失 0
- [PASS] `F.tokens.residual` 颜色语义残留 0
- [PASS] `F.console` console error 0
- [PASS] `G.edge.1280x800` 输入卡 focus 态不溢出（card=[416, 659, 712, 99]）
- [PASS] `G.edge.1920x1080` 输入卡 focus 态不溢出（card=[616, 939, 952, 99]）
- [PASS] `H.lineheight` 行距两图差异可辨（差异像素占比 0.0039），需人工确认长文本无截断：D:\remove\dsh-nightcord-skin\shots\p1-lineheight-24.png / D:\remove\dsh-nightcord-skin\shots\p1-lineheight-22.png
