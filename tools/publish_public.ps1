#!/usr/bin/env pwsh
<#
  publish_public.ps1 — 把当前工作区做成一条脱敏快照提交，推到公开仓库的 main。

  设计：公开库只放「干净快照」，本地开发史（含早期带真实会话标题的截图）不推。
  - 每次发布 = 在远端 main 之后追加一个提交（线性、可 fast-forward）
  - 提交内容 = 当前 git 索引（先 git add -A），已忽略的 dist/ shots/ refs/ 不会进去

  用法：
    pwsh -File tools/publish_public.ps1 -Message "docs: ..."
    pwsh -File tools/publish_public.ps1 -Message "..." -DryRun

  前置：git status 看清楚要发布什么；author 用 -AuthorName/-AuthorEmail 覆盖。
#>
param(
    [Parameter(Mandatory = $true)][string]$Message,
    [string]$Remote = 'origin',
    [string]$Branch = 'public',
    [string]$RemoteBranch = 'main',
    [string]$AuthorName = 'zhaofish3-hash',
    [string]$AuthorEmail = '252742527+zhaofish3-hash@users.noreply.github.com',
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)

# 明确排除：这些目录/文件永远不进公开快照
$forbidden = @('shots/', 'dist/', 'refs/', 'docs/research-prompts.md')

git add -A
$tree = (git write-tree).Trim()

$bad = git ls-tree -r --name-only $tree | Where-Object {
    $p = $_
    $forbidden | Where-Object { $p -eq $_ -or $p.StartsWith($_) }
}
if ($bad) {
    Write-Error ("公开快照里出现不该发布的路径：`n  " + ($bad -join "`n  "))
    exit 1
}

$env:GIT_AUTHOR_NAME = $AuthorName
$env:GIT_AUTHOR_EMAIL = $AuthorEmail
$env:GIT_COMMITTER_NAME = $AuthorName
$env:GIT_COMMITTER_EMAIL = $AuthorEmail

$parent = git rev-parse --verify --quiet "refs/heads/$Branch"
if ($LASTEXITCODE -eq 0 -and $parent) {
    $commit = (git commit-tree $tree -p $parent.Trim() -m $Message).Trim()
} else {
    $commit = (git commit-tree $tree -m $Message).Trim()
}

$count = (git ls-tree -r --name-only $commit | Measure-Object).Count
Write-Host "tree   : $tree"
Write-Host "commit : $commit  ($count 个文件)"
Write-Host "parent : $(if ($parent) { $parent.Trim() } else { '(root)' })"

git branch -f $Branch $commit *> $null

if ($DryRun) {
    Write-Host "DryRun：未推送，也未移动本地 $Branch。确认后去掉 -DryRun 重跑。"
    exit 0
}

$env:GIT_TERMINAL_PROMPT = '0'
$env:GCM_INTERACTIVE = 'never'
git push $Remote "${commit}:refs/heads/$RemoteBranch"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "已推送：$Remote $RemoteBranch = $commit"
