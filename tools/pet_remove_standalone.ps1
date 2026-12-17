# pet_remove_standalone.ps1 — 桌宠并入 dsh-skin-nightcord-at-25 后，从 DSH 桌面 profile 移除旧的独立桌宠插件。
# 用法：pwsh -File tools/pet_remove_standalone.ps1
# 做四件事（只动 profile，不删除 D:\wp2\white-miku-haruki 源码）：
#   1) 备份 profile 的 package.json 为 package.json.bak-nightcord-pet-remove
#   2) 从 dependencies 删除 @local/white-miku-pet
#   3) 从 dsh.profile.bundles 删除 @local/white-miku-pet
#   4) 删除 node_modules/@local/white-miku-pet 链接（cmd rmdir 只删链接本身）
param(
    [string]$ProfileDir = (Join-Path $env:USERPROFILE '.dsh\profiles\desktop')
)
$ErrorActionPreference = 'Stop'

$pkgPath = Join-Path $ProfileDir 'package.json'
$bakPath = Join-Path $ProfileDir 'package.json.bak-nightcord-pet-remove'
$linkPath = Join-Path $ProfileDir 'node_modules\@local\white-miku-pet'

if (-not (Test-Path -LiteralPath $pkgPath)) { throw "找不到 profile 的 package.json：$pkgPath" }

if (-not (Test-Path -LiteralPath $bakPath)) {
    Copy-Item -LiteralPath $pkgPath -Destination $bakPath
    Write-Host "[backup] 已备份 -> $bakPath"
} else {
    Write-Host "[backup] 备份已存在，保留原备份：$bakPath"
}

$pkg = Get-Content -LiteralPath $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json -AsHashtable
$changed = $false
if ($pkg.ContainsKey('dependencies') -and $pkg['dependencies'] -and $pkg['dependencies'].ContainsKey('@local/white-miku-pet')) {
    $pkg['dependencies'].Remove('@local/white-miku-pet')
    $changed = $true
    Write-Host "[edit] 已从 dependencies 移除 @local/white-miku-pet"
}
$profileNode = $pkg['dsh']['profile']
if ($profileNode -and $profileNode.ContainsKey('bundles')) {
    $bundles = @($profileNode['bundles']) | Where-Object { $_ -ne '@local/white-miku-pet' }
    $profileNode['bundles'] = $bundles
    $changed = $true
    Write-Host "[edit] 已从 dsh.profile.bundles 移除 @local/white-miku-pet"
}
if ($changed) {
    $json = $pkg | ConvertTo-Json -Depth 20
    [System.IO.File]::WriteAllText($pkgPath, $json + "`n", [System.Text.UTF8Encoding]::new($false))
}

if (Test-Path -LiteralPath $linkPath) {
    # junction / symlink 用 rmdir 只删链接本身，不删 D:\wp2 下的源码
    cmd /c rmdir "$linkPath" | Out-Null
    Write-Host "[unlink] 已移除 $linkPath"
} else {
    Write-Host "[unlink] 不存在：$linkPath"
}

Write-Host ''
Write-Host '[OK] 旧独立桌宠插件已从 profile 移除。接下来：'
Write-Host '  1) 确认合并版 dsh-skin-nightcord-at-25（1.1.0+）已装好并启用（可用 tools/t13_install.ps1 或 npm install 本地路径）'
Write-Host '  2) 完全退出并重新打开 DSH'
Write-Host '  3) 设置 → 插件 应只剩 dsh-skin-nightcord-at-25，且只出现一只桌宠'
