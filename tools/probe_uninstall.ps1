# probe_uninstall.ps1 — 卸载开发用探针 nc-probe，还原 profile 的 package.json。
# 用法：pwsh -File tools/probe_uninstall.ps1
param(
    [string]$ProfileDir = (Join-Path $env:USERPROFILE '.dsh\profiles\desktop')
)
$ErrorActionPreference = 'Stop'

$pkgPath = Join-Path $ProfileDir 'package.json'
$bakPath = Join-Path $ProfileDir 'package.json.bak-nightcord-probe'
$linkPath = Join-Path $ProfileDir 'node_modules\nc-probe'

if (Test-Path -LiteralPath $linkPath) {
    # junction 用 rmdir 只删链接本身，不删目标目录
    cmd /c rmdir "$linkPath" | Out-Null
    Write-Host "[unlink] 已移除 $linkPath"
} else {
    Write-Host "[unlink] 不存在：$linkPath"
}

if (Test-Path -LiteralPath $bakPath) {
    Copy-Item -LiteralPath $bakPath -Destination $pkgPath -Force
    Write-Host "[restore] 已还原 $pkgPath（备份保留在 $bakPath）"
} else {
    Write-Host "[warn] 未找到备份 $bakPath，请手动从 package.json 删除 nc-probe 依赖与 bundles 条目"
}

Write-Host ''
Write-Host '[OK] 探针已卸载。请完全退出并重新打开 DSH，然后到 设置 → 插件 确认列表里只剩原插件。'
