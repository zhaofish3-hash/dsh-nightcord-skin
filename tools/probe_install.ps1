# probe_install.ps1 — 把开发用探针 nc-probe 装进 DSH 桌面 profile（T00 真机验证用）。
# 用法：pwsh -File tools/probe_install.ps1
# 做三件事：备份 package.json → 追加 nc-probe 依赖与 bundles 条目 → 在 node_modules 建 junction。
# 不改动现有皮肤插件 dsh-skin-nightcord-at-25 的链接，不碰 ~/.dsh 的会话与凭据。
param(
    [string]$ProfileDir = (Join-Path $env:USERPROFILE '.dsh\profiles\desktop'),
    [string]$ProbeDir = 'D:\remove\dsh-nightcord-skin\tools\probe-plugin'
)
$ErrorActionPreference = 'Stop'

$pkgPath = Join-Path $ProfileDir 'package.json'
$bakPath = Join-Path $ProfileDir 'package.json.bak-nightcord-probe'
if (-not (Test-Path -LiteralPath $pkgPath)) { throw "找不到 profile 的 package.json：$pkgPath" }
if (-not (Test-Path -LiteralPath (Join-Path $ProbeDir 'package.json'))) { throw "找不到探针目录：$ProbeDir" }

if (-not (Test-Path -LiteralPath $bakPath)) {
    Copy-Item -LiteralPath $pkgPath -Destination $bakPath
    Write-Host "[backup] 已备份 -> $bakPath"
} else {
    Write-Host "[backup] 备份已存在，保留原备份：$bakPath"
}

$pkg = Get-Content -LiteralPath $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json -AsHashtable
if (-not $pkg.ContainsKey('dependencies') -or $null -eq $pkg['dependencies']) { $pkg['dependencies'] = [ordered]@{} }
$pkg['dependencies']['nc-probe'] = 'link:D:/remove/dsh-nightcord-skin/tools/probe-plugin'

$profileNode = $pkg['dsh']['profile']
$bundles = @($profileNode['bundles'])
if ($bundles -notcontains 'nc-probe') { $bundles += 'nc-probe' }
$profileNode['bundles'] = $bundles

$json = $pkg | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText($pkgPath, $json + "`n", [System.Text.UTF8Encoding]::new($false))
Write-Host "[edit] 已写入 nc-probe 依赖与 bundles 条目 -> $pkgPath"

$linkPath = Join-Path $ProfileDir 'node_modules\nc-probe'
if (-not (Test-Path -LiteralPath $linkPath)) {
    New-Item -ItemType Junction -Path $linkPath -Target $ProbeDir | Out-Null
    Write-Host "[link] 已建立 junction：$linkPath -> $ProbeDir"
} else {
    Write-Host "[link] 已存在：$linkPath"
}

Write-Host ''
Write-Host '[OK] 探针已安装。接下来：'
Write-Host '  1) 完全退出并重新打开 DSH（或菜单里的「重启应用与 Host」）'
Write-Host '  2) 设置 → 插件，确认 nc-probe 在列表中且已启用'
Write-Host '  3) 在 DSH 主窗口按 F12 打开 DevTools Console，执行 __NC_PROBE__.env()'
Write-Host '  4) 测完运行 tools/probe_uninstall.ps1 还原'
