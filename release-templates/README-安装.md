# 25时·Nightcord见。 · 安装说明

DSH（DeepSeek Harness）的《世界计划》25 时同人配色皮肤。**__SKIN_KIND__**。

## 包里有什么

```
install.cmd      双击这个
install.ps1      安装脚本本体（install.cmd 会调用它）
nightcord-at-25\ 皮肤本体（__SKIN_COUNT__ 个文件）
skin-center\     前置插件「皮肤中心」（Apache-2.0，来自 @linxin666/dsh-client-ui-skin-center 0.4.22）
LICENSE          本项目许可（BSD 3-Clause）
NOTICE           非官方同人声明 + 底座声明
```

## 怎么装

1. **把压缩包完整解压**（别在压缩包里直接双击）。
2. 双击 `install.cmd`。
   它会：把皮肤放进 `%USERPROFILE%\.dsh\skins\nightcord-at-25`（旧版自动备份）；
   没装「皮肤中心」时，把随包插件解到 `%USERPROFILE%\.dsh\bundles\@linxin666\dsh-client-ui-skin-center`。
3. 按窗口里提示，在 DSH 里点两下：
   - 设置 → 插件 → 添加插件 → 选上面那个 `dsh-client-ui-skin-center` 目录（已装过皮肤中心就跳过）；
   - 设置 → 皮肤中心 → 「25时·Nightcord见」→ 应用。

不用重启系统，也不用改 DSH 程序目录。皮肤只影响界面观感，功能不变。

## 明暗

跟着 DSH 的外观设置走：设置 → 通用 → 外观 → 浅色 / 深色 / 跟随系统。
__HOOKS_NOTE__

## 装不上怎么办

- **窗口一闪就没了**：右键 `install.cmd` → 以管理员身份运行不必要；更可能是没解压完整，确认
  `nightcord-at-25\skin.json` 存在。
- **DSH 里看不到皮肤**：确认「插件」里皮肤中心这一行是启用状态；然后在新的刷新后页面打开皮肤中心。
- **想还原**：删掉 `%USERPROFILE%\.dsh\skins\nightcord-at-25` 即可回到默认；旧版本备份在
  `%USERPROFILE%\.dsh\backups\`。

## 许可与声明

- 本项目：BSD 3-Clause，见 `LICENSE`。
- 底座 observatory 的 BSD-3 声明：见 `NOTICE`。
- 随包的「皮肤中心」插件是第三方作品（Apache-2.0），版权归其作者，包内附带其 `LICENSE`，本项目未作修改。
- 非官方同人作品，与 SEGA / Colorful Palette / DeepSeek 无关联；PJSK 名称与角色归其权利人所有。
