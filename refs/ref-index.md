# refs 索引 · Nightcord 画面参考

> 建立/更新：2026-11-27（lead 会话，本机实测）
> 本目录只做内部分析，**不进 `skin/`、不随皮肤分发、不上架**。
> 两套图：`discord/`（结构）· `sekai/`（25ji 与游戏内画面）。

## 0. 一页结论

| 参考 | 性质 | 状态 | 用途 |
|---|---|---|---|
| Discord 官方主视觉 + 官方帮助中心截图 | 结构 | ✅ 12 张（含消息行/输入条/空态） | **主结构参考** |
| ぷちセカ#05 的 Nightcord 通话画面 | 形态+气质 | ✅ 2 帧（B 站镜像抽帧） | 六边形头像框、成员色描边、尾巴状态标签 |
| 官方「作業風景」完整界面 | 气质 | ❌ bot 校验挡住（代理已开也不行） | 唯一完整公开画面，仍缺 |
| 官方「作業風景」视频封面 | 气质 | ✅ 1280×720 | 暗度/光源/饱和度校准 |
| 现成 Nightcord×Discord 主题 | 策略 | ✅ 两套已拆（palette + 映射） | 变量-only 路线、#884499 只做 brand |
| sekai.best 剧情回放 | — | ⚠️ **文本模式，不给画面** | 只能查剧集与台词 |
| 官方单元页 unite05 | 次要 | ✅ HTTP 200 | 官方色与字气质 |

## 1. 实测记录

| # | 目标 | 方法 | 结果 |
|---|---|---|---|
| 1 | `pjsekai.sega.jp/character/unite05/index.html` | web_fetch | 200，有正文。是官网单元介绍页，**不是** Nightcord 界面 |
| 2 | 官方作业风景播放列表 `PLiFNg5fXiX30V5cUTQ9wZ6C6XUNk9Vuqy` | `yt-dlp --flat-playlist` | 公开 3 条：`JgSV96MQC6Q`/`3r8xtntA3ZU`/`iirpWIYpSKw`，各 28800 s（8h），2021-07-29/30 |
| 3 | ぷちセカ#05 `zWX62wtKofk` | `yt-dlp --print` | public，154 s，2022-02-10 |
| 4 | 三段视频的媒体流 | `ffmpeg -i <direct url>` | ❌ `googlevideo:443` 连接失败（Error -138）；`Test-NetConnection` 为 False |
| 4b | 用户开代理（UniClash `127.0.0.1:7993`）后重试 | `yt-dlp --proxy` / curl | 代理可用（`i.ytimg.com` 200，直连 000）。但 `yt-dlp` 仍被 **bot 校验**拦（换 tv/web_embedded/ios/mweb 均失败）；watch 页无 `streamingData` |
| 4c | Piped / Invidious 公共实例 | curl（走代理） | ❌ `pipedapi.kavin.rocks` 525、`inv.nadeko.net` 403、`yewtu.be` 403 |
| 4d | ぷちセカ#05 B 站镜像 `BV1Sq4y1b76G` | `yt-dlp -f 30032` + ffmpeg 抽帧 | ✅ **成功**：拿到 Nightcord 通话画面两帧（六边形头像框 + 成员色描边 + 尾巴状态标签） |
| 5 | YouTube 缩略图 `i.ytimg.com/vi/<id>/maxresdefault.jpg` | Invoke-WebRequest | ✅ **200，可下载**（这是唯一能拿到的官方画面素材） |
| 6 | `yt-dlp --list-thumbnails`（想取 storyboard） | yt-dlp | ❌ 触发 "Sign in to confirm you're not a bot"，放弃 |
| 7 | `sekai.best` | web_fetch + playwright | 200，Sekai Viewer 1.21.6，游戏数据 7.1.0 |
| 8 | `sekai.best/storyreader` | playwright 截图 | ✅ 有活动/组合/角色/卡牌剧情入口 |
| 9 | 组合剧情 → 25 时 → 第 1 章 | playwright | ✅ 12 集列表，路由 `/storyreader/unitStory/school_refusal/1` |
| 10 | 进「真夜中のサークル」一集 | playwright | ⚠️ **文本回放**：只有背景/音乐/SNS 文字/音效，无游戏画面 |
| 11 | `storage.sekai.best` | HEAD | 405（桶根不许 HEAD，host 可达） |
| 12 | `pjsk.moe` | HEAD | 200 |
| 13 | 4Gamer 2021 报道页 | 抓图 | 只有主视觉，无 UI 截图 |
| 14 | pixiv 百科「ナイトコード」 | 抓图 | 只有同人图缩略图，但词条本身给足了事实：画面公开于作业风景视频 / ぷちセカ#5 / 三丽鸥絵名☆4 卡面 |
| 15 | The Verge / Engadget 报道页 | playwright | ❌ 配图懒加载 + 只有 banner 尺寸，抓不到正文图 |
| 16 | Wikimedia Commons 搜 `Discord screenshot` | API | 部分可用（一条消息行、角色色名字、时间戳），分辨率低，只作佐证 |
| 17 | `support.discord.com` 帮助文章 | playwright + 页面内 fetch | ✅ **拿到了**：消息行、消息输入条、空频道空态（1600×900 / 1872×1268）。直连图片会 IPv6 `ETIMEDOUT`，必须用页面内 `fetch` + base64 落盘 |

## 2. 本机工具实况

| 工具 | 状态 |
|---|---|
| ffmpeg | ✅ 8.1.1（WinGet） |
| yt-dlp | ✅ 有，但当前被 YouTube 风控（"not a bot"） |
| python | ✅ 3.14；**playwright 1.60.0 已装** |
| node | ✅ v24.22.1；**没有 playwright npm 模块** → 脚本写 `.py`，别写 `.mjs` |
| chromium | ✅ `%LOCALAPPDATA%\ms-playwright\chromium-1223` |

## 3. 两套图

### 3.1 `discord/` — 结构（已齐）
`01`–`06` 来自官网主视觉；`07`–`10` 来自 Discord 官方帮助中心（Sending Messages / Text Channels），补上了**消息行、消息输入条、空频道空态**。品牌色一律不用。详见 `discord/README.md`。

### 3.2 `sekai/` — 25ji 与游戏内画面（部分）
官方视频封面 2 张、剧集列表 3 张、剧情回放详情 1 张、4Gamer 转载 2 张。
缺口：**Nightcord 界面本体没有**。详见 `sekai/README.md`。

### 3.3 `themes/` — 现成的 Nightcord × Discord 主题（策略参考）
两套：`watatomo/nightcord.theme`（MIT，变量-only，0 个哈希类名）与 `Tetralink/Nightcord-at-25-00-discord-theme`（无 LICENSE，344 个哈希类名）。色板、变量映射、可抄/不可抄全部记在 `themes/README.md`，不要再去 GitHub 重新翻。

## 4. 下一步（需用户拍板）

1. **要真画面** → 让 `*.googlevideo.com` 出网（用户操作），我写 `yt-dlp --download-sections` + ffmpeg 抽帧脚本，取 3–5 帧。
2. **不要真画面** → 结构全用 Discord 那套，气质用封面 + 设定文字校准；UI 细节（成员列表形态、通话条位置）按 DSH 结构自定，design-facts 里标"自定，无参考"。
3. 补 Discord 消息流/输入框：需登录客户端（用户操作），或另找官方长图。

## 5. 探针脚本

`tools/probe_story.py`、`probe_links.py`、`probe_unit_list.py`、`probe_unit_25.py`、`probe_play.py`、`probe_discord_pages.py`、`probe_screen_sources.py`、`probe_media_images.py` —— 都是只读探针，可重跑。
