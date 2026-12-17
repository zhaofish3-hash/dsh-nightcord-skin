# t13_uninstall.ps1 — 还原 T13 真机验收对 DSH 桌面 profile 的临时改动。
# 用法：pwsh -File tools/t13_uninstall.ps1
# 做三件事：移除指向工作区的 junction → 还原 package.json 备份 → 重建指向原 1.0.2 插件的 junction。
param(
    [string]$ProfileDir = (Join-Path $env:USERPROFILE '.dsh\profiles\desktop')
)
$ErrorActionPreference = 'Stop'

$pkgPath = Join-Path $ProfileDir 'package.json'
$bakPath = Join-Path $ProfileDir 'package.json.bak-nightcord-t13'
$statePath = Join-Path $ProfileDir '.t13-state.json'
$linkPath = Join-Path $ProfileDir 'node_modules\dsh-skin-nightcord-at-25'

if (Test-Path -LiteralPath $linkPath) {
    cmd /c rmdir "$linkPath" | Out-Null
    Write-Host "[unlink] 已移除临时链接 $linkPath"
} else {
    Write-Host "[unlink] 不存在：$linkPath"
}

if (Test-Path -LiteralPath $bakPath) {
    Copy-Item -LiteralPath $bakPath -Destination $pkgPath -Force
    Write-Host "[restore] 已还原 $pkgPath（备份保留在 $bakPath）"
} else {
    Write-Host "[warn] 未找到备份 $bakPath，请手动把 package.json 的 dsh-skin-nightcord-at-25 依赖改回原值"
}

$target = $null
if (Test-Path -LiteralPath $statePath) {
    $state = Get-Content -LiteralPath $statePath -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($state.originalLinkTarget) { $target = [string]$state.originalLinkTarget }
}
if (-not $target) { $target = 'D:\dsh-plugins\nightcord-at-25-v102\plugin' }
if (Test-Path -LiteralPath $target) {
    New-Item -ItemType Junction -Path $linkPath -Target $target | Out-Null
    Write-Host "[link] 已恢复 junction：$linkPath -> $target"
} else {
    Write-Host "[warn] 原目标不存在：$target（请检查 D:\dsh-plugins\nightcord-at-25-v102\plugin）"
}
if (Test-Path -LiteralPath $statePath) { Remove-Item -LiteralPath $statePath -Force }

Write-Host ''
Write-Host '[OK] 已还原 profile。请完全退出并重新打开 DSH，到 设置 → 插件 确认版本回到 1.0.2。'
Write-Host '     若验收时改过 cordis.patch.yml（nightcordChat: false），请一并删掉该 config 行。'
