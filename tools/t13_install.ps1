# t13_install.ps1 — 把工作区的 1.1.0 插件临时装进 DSH 桌面 profile（T13 真机验收用）。
# 用法：pwsh -File tools/t13_install.ps1
# 做四件事：
#   1) 备份 profile 的 package.json 为 package.json.bak-nightcord-t13（已存在则保留）
#   2) 记录原 node_modules/dsh-skin-nightcord-at-25 链接目标到 .t13-state.json（卸载时还原用）
#   3) 把该链接改指向 D:\remove\dsh-nightcord-skin\plugin，并把 package.json 里的依赖改成同一路径
#   4) 提示重启 DSH
# 不碰 ~/.dsh 的会话、凭据与 cordis.patch.yml；不删除 D:\dsh-plugins\nightcord-at-25-v102\plugin。
param(
    [string]$ProfileDir = (Join-Path $env:USERPROFILE '.dsh\profiles\desktop'),
    [string]$PluginDir = 'D:\remove\dsh-nightcord-skin\plugin'
)
$ErrorActionPreference = 'Stop'

$pkgPath = Join-Path $ProfileDir 'package.json'
$bakPath = Join-Path $ProfileDir 'package.json.bak-nightcord-t13'
$statePath = Join-Path $ProfileDir '.t13-state.json'
$linkPath = Join-Path $ProfileDir 'node_modules\dsh-skin-nightcord-at-25'

if (-not (Test-Path -LiteralPath $pkgPath)) { throw "找不到 profile 的 package.json：$pkgPath" }
if (-not (Test-Path -LiteralPath (Join-Path $PluginDir 'package.json'))) { throw "找不到插件目录：$PluginDir" }

# 1) 备份 package.json
if (-not (Test-Path -LiteralPath $bakPath)) {
    Copy-Item -LiteralPath $pkgPath -Destination $bakPath
    Write-Host "[backup] 已备份 -> $bakPath"
} else {
    Write-Host "[backup] 备份已存在，保留原备份：$bakPath"
}

# 2) 记录原链接目标（只在第一次记录；重复运行不覆盖）
if (-not (Test-Path -LiteralPath $statePath)) {
    $originalTarget = $null
    if (Test-Path -LiteralPath $linkPath) {
        $item = Get-Item -LiteralPath $linkPath -Force
        if ($item.LinkType) {
            $t = $item.Target
            if ($t -is [array]) { $t = $t[0] }
            $originalTarget = [string]$t
        }
    }
    $state = [ordered]@{ originalLinkTarget = $originalTarget; installedAt = (Get-Date).ToString('o') }
    [System.IO.File]::WriteAllText($statePath, ($state | ConvertTo-Json) + "`n", [System.Text.UTF8Encoding]::new($false))
    Write-Host "[state] 已记录原链接目标：$originalTarget -> $statePath"
} else {
    Write-Host "[state] 状态文件已存在：$statePath"
}

# 3) 改链接与 package.json 依赖
if (Test-Path -LiteralPath $linkPath) {
    # junction / symlink 用 rmdir 只删链接本身，不删目标目录
    cmd /c rmdir "$linkPath" | Out-Null
    Write-Host "[unlink] 已移除原链接 $linkPath"
}
New-Item -ItemType Junction -Path $linkPath -Target $PluginDir | Out-Null
Write-Host "[link] 已建立 junction：$linkPath -> $PluginDir"

$pkg = Get-Content -LiteralPath $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json -AsHashtable
if (-not $pkg.ContainsKey('dependencies') -or $null -eq $pkg['dependencies']) { $pkg['dependencies'] = [ordered]@{} }
$pkg['dependencies']['dsh-skin-nightcord-at-25'] = 'link:D:/remove/dsh-nightcord-skin/plugin'
$json = $pkg | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText($pkgPath, $json + "`n", [System.Text.UTF8Encoding]::new($false))
Write-Host "[edit] 已把依赖 dsh-skin-nightcord-at-25 指向工作区 -> $pkgPath"

$ver = (Get-Content -LiteralPath (Join-Path $PluginDir 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json).version
Write-Host ''
Write-Host "[OK] 1.1.0 插件（$ver）已临时安装。接下来："
Write-Host '  1) 完全退出并重新打开 DSH（或菜单「重启应用与 Host」）'
Write-Host '  2) 设置 → 插件，确认 dsh-skin-nightcord-at-25 版本为 1.1.0 且已启用'
Write-Host '  3) 在 DSH 主窗口按 F12 打开 DevTools Console / Network，按 T13 清单逐项验收'
Write-Host '  4) 测完运行 tools/t13_uninstall.ps1 还原到原 1.0.2 链接'
