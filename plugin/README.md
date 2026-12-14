# dsh-skin-nightcord-at-25

「25時、ナイトコードで。」的 DSH 主题插件：把 DeepSeek Harness 界面换成凌晨一点的房间 ——
暗色是只有四个人的空房，浅色是同一间屋开了灯。同一份样式管明暗两套，跟随宿主外观设置；
标题栏那三颗夜标记圆点是**真按钮**，点一下切换暗/亮。

![暗色：凌晨一点只有四个人的房间](docs/preview-dark.jpg)

![浅色：同一间房间开了灯](docs/preview-light.jpg)

- 需要 DSH `>=0.3.0-rc.2` `<0.4.0-0`
- 只改观感：不动宿主文件、不联网、无远程资源
- 139 个 token 全部来自官方白名单，不新增 `--dsw-*`

## 安装

```bash
# 在 profile 目录里装（不是项目目录）
cd %USERPROFILE%\.dsh\profiles\desktop
npm install dsh-skin-nightcord-at-25
```

然后 DSH → **设置 → 插件** → 启用 `dsh-skin-nightcord-at-25`，无需重启。
之后点标题栏三色点，或走 **设置 → 通用 → 外观** 切换明暗（两者始终同步）。

不用 npm 也可以：把仓库的 `plugin/` 目录整个放进
`%USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-skin-nightcord-at-25\`。

## 冲突

- **与皮肤中心二选一**。检测到 `<html>` 上有 `data-dsh-skin` / `data-dsh-custom-theme`（别的皮肤已激活）时，
  本插件整体让位：不覆盖 token、不注入样式、不装按钮。对方撤掉后自动接管。
- **其它主题插件（Bloom 等）没有可检测标记**，只能人工保证同一时间只开一个，否则颜色与背景会混叠。

## 已知限制

- 浅色主题下代码块 / toast / tooltip 仍是深色底 —— 官方 shiki 调色板与静态浅色浮层的既有行为。
- 浅色 `state-success` 对画布 4.41:1（< 4.5），已知债。
- `:has()` 需要 Chromium 105+。

## 许可

BSD 3-Clause。非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联；
不含官方立绘、logo 或游戏截图。完整声明见 `NOTICE`。

更详细的实现说明、开发与门禁命令见 [`docs/DETAIL.md`](docs/DETAIL.md)。
