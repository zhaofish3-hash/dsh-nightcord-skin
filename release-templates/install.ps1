param([switch]$NoOpen)

# 25时·Nightcord见。· 一键安装脚本
#
# 做三件事：
#   1. 把皮肤目录复制到 %USERPROFILE%\.dsh\skins\nightcord-at-25（旧版先备份）
#   2. 检查 DSH 是否已装「皮肤中心」插件；没装就把随包的 skin-center 解到
#      %USERPROFILE%\.dsh\bundles\@linxin666\dsh-client-ui-skin-center
#   3. 打印剩下的两步（添加插件 / 应用皮肤）
#
# 不联网、不改 DSH 程序目录、不动 profile 里的配置文件。

$ErrorActionPreference = 'Stop'

$here      = Split-Path -Parent $MyInvocation.MyCommand.Path
$skinSrc   = Join-Path $here 'nightcord-at-25'
$pluginSrc = Join-Path $here 'skin-center'
$dshHome   = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }

Write-Host ''
Write-Host '  25时·Nightcord见。 · DSH 皮肤安装' -ForegroundColor Magenta
Write-Host '  ---------------------------------' -ForegroundColor DarkGray
Write-Host "  DSH 目录：$dshHome"
Write-Host ''

if (-not (Test-Path $dshHome)) {
    Write-Host '  [x] 没找到 .dsh 目录。请先安装 DSH 并启动一次，再回来运行本脚本。' -ForegroundColor Red
    Write-Host ''
    exit 1
}
if (-not (Test-Path (Join-Path $skinSrc 'skin.json'))) {
    Write-Host '  [x] 这个压缩包不完整：缺少 nightcord-at-25\skin.json。请完整解压后再运行。' -ForegroundColor Red
    Write-Host ''
    exit 1
}

# 1) 皮肤
$dest = Join-Path $dshHome 'skins\nightcord-at-25'
New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
if (Test-Path $dest) {
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $bak = Join-Path $dshHome "backups\nightcord-at-25-$stamp"
    New-Item -ItemType Directory -Force -Path (Split-Path $bak) | Out-Null
    robocopy $dest $bak /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
    Write-Host "  旧版已备份 -> $bak" -ForegroundColor DarkGray
}
New-Item -ItemType Directory -Force -Path $dest | Out-Null
robocopy $skinSrc $dest /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Host "  [x] 复制皮肤失败（robocopy $LASTEXITCODE）。关掉 DSH 再试。" -ForegroundColor Red
    exit 1
}
Write-Host "  [ok] 皮肤已安装 -> $dest" -ForegroundColor Green

# 2) 前置插件「皮肤中心」
$hasPlugin = $false
$profilesDir = Join-Path $dshHome 'profiles'
if (Test-Path $profilesDir) {
    foreach ($p in Get-ChildItem $profilesDir -Directory -ErrorAction SilentlyContinue) {
        $pj = Join-Path $p.FullName 'package.json'
        if ((Test-Path $pj) -and ((Get-Content $pj -Raw) -match 'dsh-client-ui-skin-center')) {
            $hasPlugin = $true
            Write-Host "  [ok] 已装皮肤中心（profile：$($p.Name)）" -ForegroundColor Green
        }
    }
}

$needAdd = $false
$stable = ''
if (-not $hasPlugin) {
    if (-not (Test-Path (Join-Path $pluginSrc 'package.json'))) {
        Write-Host '  [!] 包里没有 skin-center 插件目录，请到皮肤市场自行安装插件。' -ForegroundColor Yellow
    }
    else {
        $stable = Join-Path $dshHome 'bundles\@linxin666\dsh-client-ui-skin-center'
        New-Item -ItemType Directory -Force -Path (Split-Path $stable) | Out-Null
        robocopy $pluginSrc $stable /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
        Write-Host "  [ok] 前置插件已就位 -> $stable" -ForegroundColor Green
        $needAdd = $true
    }
}

# 3) 下一步
Write-Host ''
if ($needAdd) { Write-Host '  还差两步（都在 DSH 界面里）：' -ForegroundColor Cyan } else { Write-Host '  还差一步（在 DSH 界面里）：' -ForegroundColor Cyan }
$step = 1
if ($needAdd) {
    Write-Host "   $step. 设置 -> 插件 -> 添加插件 -> 选这个目录：" -ForegroundColor Cyan
    Write-Host "      $stable" -ForegroundColor Cyan
    Write-Host '      （装完若提示重启，就重启 DSH）' -ForegroundColor DarkGray
    $step = $step + 1
    if (-not $NoOpen) {
        try { Start-Process explorer.exe (Join-Path $dshHome 'bundles\@linxin666') } catch { }
    }
}
Write-Host "   $step. 设置 -> 皮肤中心 -> 选「25时·Nightcord见」-> 应用" -ForegroundColor Cyan
Write-Host ''
Write-Host '  明暗跟随 DSH 外观设置（设置 -> 通用 -> 外观）。' -ForegroundColor DarkGray
Write-Host ''
