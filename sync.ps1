# 同步仓库 skin/ → DSH 皮肤目录（纯资产皮肤，零构建）
# 用法：pwsh -NoProfile -File sync.ps1 [-DryRun]
#   -DryRun 只列出将被复制/删除的文件，不动磁盘
# 目标固定为 %USERPROFILE%\.dsh\skins\nightcord-at-25（可用 DSH_SKINS_HOME 覆盖父目录）
param([switch]$DryRun)

# 让 python 的 UTF-8 中文提示在本机 PowerShell 控制台正常显示
try { [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new() } catch { }

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Join-Path $repo 'skin'

$skinsRoot = if ($env:DSH_SKINS_HOME) { $env:DSH_SKINS_HOME } else { Join-Path $env:USERPROFILE '.dsh\skins' }
$dst = Join-Path $skinsRoot 'nightcord-at-25'

if (-not (Test-Path $src)) { throw "源目录不存在: $src" }
if (-not (Test-Path (Join-Path $src 'skin.json'))) { throw "缺少 skin/skin.json: $src" }

# 静态校验：存在 tools/check_skin.py 就先跑，失败即停
$checker = Join-Path $repo 'tools\check_skin.py'
if (Test-Path $checker) {
    & python $checker --skin $src
    if ($LASTEXITCODE -ne 0) { throw "皮肤校验未通过（exit $LASTEXITCODE），停止同步" }
} else {
    Write-Warning "未找到 tools/check_skin.py，跳过静态校验"
}

if (-not (Test-Path $skinsRoot)) {
    if ($DryRun) { Write-Host "[dry-run] 将创建: $skinsRoot"; exit 0 }
    New-Item -ItemType Directory -Force -Path $skinsRoot | Out-Null
}

$rcArgs = @($src, $dst, '/MIR', '/NJH', '/NJS', '/NDL', '/NP', '/R:1', '/W:1')
if ($DryRun) { $rcArgs += '/L' }
& robocopy @rcArgs | Out-Null
$code = $LASTEXITCODE
if ($code -ge 8) { throw "robocopy 失败（exit $code）" }
if ($DryRun) { Write-Host "[dry-run] 未写入；目标: $dst" } else { Write-Host "已同步 → $dst" }
