# dsh-nightcord-skin 代码审计指南

> 写给另一个会话里的审计者。  
> 审计对象：`D:\remove\dsh-nightcord-skin`，v1.2.0 快照，2026-12-18 写。  
> 本文件是方法、边界和交付标准，不替你做结论。

## 0. 一句话开场（可直接粘给审计会话）

> 请在本地仓库 `D:\remove\dsh-nightcord-skin` 做一次**只读代码审计**，先读仓库里的 `docs/code-audit-guide.md`。目标是评估整体代码合理性：架构与边界、关键链路可靠性、失败与权限边界、测试是否真的兜底。最后给出带文件行号、触发场景和证据的分级发现，以及「如果只修 5 个地方先修哪」。不要改文件、不要提交/推送/发布、不要装或停用插件、不要调用真实模型，也不要读用户的聊天记录和凭据。

## 1. 审计目标与边界

### 1.1 看什么

这次要回答的是「这套代码整体上讲不讲得通」，不是重复跑一遍验收，也不是挑格式。

1. **架构是否合理**：模块怎么切、职责清不清、依赖是不是单向、有没有让复杂度失控的中心文件。
2. **核心链路是否站得住**：正常路径对不对，异常、并发、重试、重连、卸载时会不会卡死、串状态、丢数据。
3. **边界是否守住**：路由鉴权、会话隔离、HTML 注入、路径穿越、提示注入、敏感数据落盘与日志。
4. **工程是否可持续**：测试是不是在测真东西、门禁接没接全、构建产物是否同源、文档与代码是否对得上。
5. **值不值得继续演进**：哪些复杂度是产品需要的，哪些是历史堆积；如果只能改五处，优先哪里。

### 1.2 不要做什么

- **只读**。不改仓库任何文件，不 `git add/commit/push`；不 `npm publish`；不改 `~/.dsh` 的 profile、插件配置、皮肤或知识库。
- **不装、不启停、不调用真实模型**。不贡献真实模型额度，不用插件管理器，不在浏览器里做真机操作。
- **不读用户隐私数据**。包括 `~/.dsh/nightcord-at-25/` 下的真实聊天记录、`miku/memory.md`、知识库文档，以及任何凭据文件。要验证存储格式就去看测试夹具、源码或自己用临时目录构造。
- **不把生成物当手写代码审**：`plugin/client.js`、`plugin/src/pet/pet-bundle.js` 是构建产物，`plugin/src/pet/vendor/`、`plugin/lib/assets/model/` 是第三方/数据文件。发现要落回源文件（`src/client/*.js`、`src/runtime.js`、`src/pet/*.js` 等）。
- **不读 `shots/`、`refs/`、`docs/research-prompts.md`**，这些不是可分发材料，可能含本机真实信息。
- 允许读代码、git 历史、文档与测试；可以跑只读检查。需要写临时复现脚本时，放系统临时目录，用完清理，不落到仓库。

### 1.3 先建立一个好心态

- 文档、注释、提交信息都是「作者的说法」，审计要以代码和可复现的行为为准。
- 「测试全绿」只是基线，不等于设计合理。要说清测试没覆盖什么、断言有没有可能假阳性。
- 宁要 5 个扎实的高价值发现，也不要 40 条风格噪音。不要为了凑数把偏好写成缺陷。

## 2. 审计快照（先核对，再引用）

写这份指南时：

| 项 | 值 |
|---|---|
| 仓库 | `D:\remove\dsh-nightcord-skin` |
| 分支 / HEAD | `main` / `6dc63ee`（docs: 记录 v1.2.0 发布结果） |
| 上一个提交 | `ea00622`（release(plugin): v1.2.0 — 白初音独立 Agent + 夜聊室增强） |
| tag | `plugin-v1.2.0` → `ea00622` |
| npm | `dsh-skin-nightcord-at-25@1.2.0`，latest = 1.2.0 |
| 工作区 | 写指南时干净 |

开工先跑：

```powershell
cd D:\remove\dsh-nightcord-skin
git status -sb
git log --oneline -3
git describe --tags --always
```

如果 HEAD 已经不是 `6dc63ee`，在报告里写清你实际审的提交，并说明旧发现是否仍适用。本仓库版本号在 `plugin/package.json`，不要在没核对的情况下写「当前版本」。

## 3. 代码地图与体量

先看 `plugin/package.json`（包名、版本、files、exports、`engines.dsh`、`prepublishOnly`）和 `plugin/index.js`（宿主入口），再看这张表。

| 区域 | 主要文件 | 职责 | 建议重点看 |
|---|---|---|---|
| 宿主装配 | `plugin/index.js`、`plugin/cordis.patch.yml` | `inject = ['webServer', 'llm']`；按配置装配路由、编排器、白初音、桌宠；卸载清理 | 开关组合、缺依赖时降级、装配/卸载是否对称 |
| 宿主路由 | `plugin/src/host/routes.js`（~967 行） | HTTP 路由注册、请求校验、SSE hub、`callModel` | 鉴权继承、参数边界、连接泄漏、错误码、返回内容 |
| 编排 | `plugin/src/host/orchestrator.js`（~737 行） | 严格串行 2–3 轮、随机顺序、超时与失败熔断、stop | 状态机、锁与并发、abort、失败计数、异步竞态 |
| 提示词 | `plugin/src/host/prompt.js`、`cards.js` | 人设卡、房间规则、拼消息、解析/截断台词 | 注入面、解析边界、开关与规则是否一致 |
| 存储 | `plugin/src/host/store.js` | `<DSH_HOME>/nightcord-at-25/sessions/<sid>.json`；原子写、损坏备份、崩溃恢复、300 轮上限 | 路径校验、同步 IO 阻塞、并发写、损坏恢复 |
| 设置 | `plugin/src/host/settings.js` | `settings.json` 9 键、校验、与 cordis/默认值的优先级 | 类型/范围校验、原子写、优先级、部分成功 |
| 白初音 | `plugin/src/host/miku.js`、`miku-agent.js`（~1175 行）、`miku-memory.js`、`miku-summary.js` | 事件 hub、独立 Agent 会话、气泡 SSE、本地记忆、知识库总结 | 队列/并发、事件捕获、超时取消、记忆注入、总结与失败降级 |
| 客户端运行时 | `plugin/src/runtime.js` | 换肤、三色点按钮、冲突让位、侧栏盖章、生命周期清理 | 宿主 DOM 锚点耦合、MutationObserver 泄漏、幂等 |
| 夜聊客户端 | `plugin/src/client/trigger.js`、`store-client.js`、`page.js` | 进入/退出 watcher；数据层 SSE + 250 ms 轮询回退；页面渲染 | 共享 `NC` 可变状态、重连竞态、XSS、卸载清理 |
| 白初音前端 | `plugin/src/client/miku-menu.js`（~975 行）、`miku-bubble.js`（~952 行） | 桌宠右键菜单/设置 UI、说话气泡/输入气泡、miku SSE | 事件监听泄漏、点透、乐观更新与回滚 |
| 桌宠 | `plugin/src/pet/{register,layer,pet-core,PetView,scheduler,theme}.js`、`build.mjs` | Live2D overlay：注册、层、动作池、调度、主题 | 事件/RAF/定时器清理、命中测试、主题切换、失败降级 |
| 构建 | `tools/build_plugin.py`、`pack_plugin.py`、`plugin/src/pet/build.mjs` | 拼接 `src/runtime.js` + `src/client/*.js` + pet bundle 成 `plugin/client.js`；注入版本与资产；打 zip | 生成物与源同源、预算、文件清单、可复现 |
| 测试 | `tools/test_*.mjs`（18 个）以及 `test_skin.py` 等 | Node 内置测试 + Python 断言 | 覆盖真实性、mock 是否自证、门禁接线 |

生成物与数据不要逐行读：`plugin/client.js`（约 2.07 M 字符）、`plugin/src/pet/pet-bundle.js`（约 1.76 MB）、`plugin/src/pet/vendor/`、`plugin/lib/assets/`、`dist/`、`shots/`、`refs/`。搜索时把它们排除，例如 `git grep -n -E "pattern" -- plugin/src/host plugin/src/client plugin/src/runtime.js`（client 目录不含 bundle）；查 pet 时加 `':(exclude)plugin/src/pet/pet-bundle.js'` 之类的 pathspec（注意 PowerShell 引号）。

客户端不是 ES module：`trigger.js`、`store-client.js`、`page.js`、`miku-menu.js`、`miku-bubble.js` 与 `runtime.js` 被构建脚本按顺序拼进同一个 IIFE，共享 `NC` 对象和少量全局常量。这层「约定出来的耦合」值得单独看。

## 4. 推荐审计顺序

先花约三成时间拿到全局图，再深挖。不要一上来就从 1000 行的文件第一行读到最后一行。

### 4.1 先画自己的图（别照抄文档）

1. 读 `plugin/package.json`、`plugin/index.js`，搞清楚宿主拿到什么、注入什么、什么时候返回空操作。
2. 扫 `tools/build_plugin.py` 头部注释与拼接列表，弄清客户端产物的组成部分和注入点（`PLUGIN_VERSION`、`NIGHTCORD_CSS`、`NIGHTCORD_ASSETS`、pet bundle 位置）。
3. 用几句话写出**实际**架构：宿主侧有哪些对象、谁调谁、共享状态放哪；客户端怎么分五个文件（trigger / store-client / page / miku-menu / miku-bubble）；SSE 和轮询如何切换。
4. 再对比 `README.zh.md`、`plugin/docs/DETAIL.md`、`docs/v1.2-miku-agent-plan.md` 的说法。差异本身就是审计材料（文档可能滞后，也可能是实现偏差）。

### 4.2 追五条主链路（从入口到落盘/上屏，再走异常）

**A. 加载—挂载—卸载**
`plugin/index.js` → 路由注册 → 客户端 `runtime.js` / `trigger.js` → 夜聊面板挂载 → 停用或关闭开关时清理。
看：两个开关（`nightcordChat`、`whiteMikuPet`）与 `settings.json` 的关系；装配一半失败会怎样；停用后监听器、定时器、SSE、按钮、样式、`data-nightcord-stamped` 是否真清干净；重复挂载是否幂等。

**B. 一轮夜聊**
`POST /turn` → 校验/锁 → `orchestrator` → 调模型/解析 → 落盘 → SSE → `store-client` → `page`。
再看：`stop`、超时、连续失败、SSE 断线/重连、刷新恢复、多窗口同时发送（是否 409）、发送早于 SSE 建连、轮询回退、清空/备份。

**C. 白初音私聊与点名插话**
桌宠点击 → 气泡输入 → `POST /nightcord-at-25/miku/say` → `miku-agent` 队列 → 捕获 assistant 输出 → `miku-hub` SSE → 气泡。
看：串行队列、thinking 状态、60 s 超时与 `agent.cancel`、`mention` 插话与四人轮的时序、失败是否伪台词、私聊是否真的不入 record/四人上下文、历史 `mikuLines` 是否重放。

**D. 记忆与知识库总结**
`settings.json` → `miku-memory` 读写裁剪 → 提示注入；`miku-summary` 收集公开内容 → 生成或模板兜底 → 知识库创建/写入。
看：只含公开内容的断言是否严谨；记忆超 8000 字边界；注入到 system prompt 的风险；知识库不存在/API 不可用/生成失败；并发总结；`mikuKnowledgeBase` 改名后的查找与建库。

**E. 桌宠生命周期**
`src/pet/register.js` → slot 注册 → `layer.js` → `PetView.js` / `pet-core.js` / `scheduler.js` → 主题与透明穿透。
看：动画循环、监听器、slot 卸载清理；`<720px`、`<480px` 分支；诊断开关默认零开销的声称是否成立。

### 4.3 带着扫描器找热点（只列方向，不是结论）

| 模式 | 想清楚什么 |
|---|---|
| `catch {}` / 只 `console.warn` | 是不是把错误吞掉后状态卡住？降级有没有让用户看见/恢复？日志里会不会带私密内容？ |
| `setTimeout` / `setInterval` / `requestAnimationFrame` / `addEventListener` | 是否有对称清理？回调触发时组件/会话已销毁怎么办？代次计数器够不够？ |
| `fetch` / `getReader` / `AbortController` | 是否可取消？流分片跨 chunk 的解析是否健壮？重连后旧请求回来会不会污染新状态？ |
| `innerHTML` / `insertAdjacentHTML` | 插入的模型台词、用户消息、昵称是否转义？把消息里的 `<img onerror>` 之类当成测试输入想一想。 |
| `JSON.parse` / 读磁盘 | 坏文件、旧版 schema、写一半、权限拒绝怎么处理？ |
| `writeFileSync` / `renameSync` / `unlink` | 原子性、Windows 占用重试、多进程/多窗口同时写；同步 IO 会不会阻塞事件循环。 |
| `os.homedir` / `DSH_HOME` / `settings.json` 路径 | 路径穿越、符号链接、名字来自用户输入时的校验。 |
| `localStorage` 键 | 跨账号/跨会话共享导致串数据？旧版本遗留值？JSON 解析失败？ |
| 宿主内部 API | `ctx.agents`、`agentPresets.mount`、`deepseekAccount.lastProfile`、`ctx.get('knowledge')`… 是否有官方契约可依？降级路径是否真的可用？ |
| 魔法数字 | `20000`、`60000`、`90000`、`45000`、`300`、`8000`、`12`、`2000`、`1500`、`250` ms 等分散在哪些文件？是否相互依赖/可能不一致？ |

依赖 DSH 本身的 API/plugin 约定时，先加载 `dsh-doc` skill 查官方说明，再判断仓库的用法是否合规；不要仅凭记忆。

### 4.4 测试与门禁：看「真的跑了吗」「真的能抓到吗」

发版时实际跑过的基线（2026-12-18）：

```powershell
python tools/test_skin.py                       # 41/41
node --test tools/test_plugin_runtime.mjs       # 6/6
node --test tools/test_nightcord_host.mjs       # 189/189
node --test tools/test_nightcord_client.mjs     # 90/90
node tools/verify_pet_bundle.mjs                # 通过
python tools/build_plugin.py --check            # pass
python tools/check_skin.py --skin skin          # [PASS]
```

18 个 `tools/test_*.mjs` 里，`plugin/package.json` 的 `prepublishOnly` 只串了 host、client、runtime 三套；`.github/workflows/skin-check.yml` 只跑了 runtime（以及 Python 侧）。其他单测文件（`test_nightcord_miku_agent.mjs`、`test_nightcord_routes.mjs`、`test_nightcord_orchestrator.mjs`…）是否存在但没接进发布/CI 门禁，是审计要回答的问题，不要只看「仓库里有测试」。

审计时重点看：

- 这些测试是单元级还是靠大量 mock 把 `ctx`/DOM 全伪出来？断言的产出是否来自真实函数而不是复制一份逻辑；
- 哪些失败模式**没有**测试：并发双击发送、SSE 断线重连、回合进行中卸载插件、多窗口、磁盘只读/写失败、坏 JSON、超长输入、非法 sessionId、XSS 字样、记忆裁剪边界、知识库失败、Agent 超时/取消、主题冲突时的接管；
- 覆盖不到的分支是否集中在 `miku-agent.js`（1,175 行）这种最大文件里；
- 文档写的「全部门禁通过」覆盖了哪些、没覆盖哪些，会不会给人过强信心。

### 4.5 文档与实现对表

不用逐字读全部文档，抽这些：

- `CHANGELOG.md` 的 `## 1.2.0`：承诺了哪些能力/默认值/限制；
- `README.zh.md` / `plugin/README.md` / `plugin/docs/DETAIL.md`：设置项、默认值、限制、路径；
- `plugin/src/host/settings.js` 的 `DEFAULTS` / `SCHEMA` 就是默认值与范围的第一手来源；
- `docs/tasks/notes/HANDOFF-2026-12-17.md`、`docs/v1.2-miku-agent-plan.md`：能看出阶段计划与「待做」，检查是否还有遗留的占位/承诺。

找「文档说已实现、代码里没有」「代码行为与承诺不一致」「过期说法留在用户可见处」三类。特别留意 1.2.0 发布文档自己承认的 R8 素材问题，别评价为意外。

## 5. 发现怎么分级、怎么写

### 5.1 级别

| 级别 | 定义（举例） |
|---|---|
| **P0 严重** | 可利用的越权/跨会话数据泄露、路径穿越导致任意写、远程代码执行、必然的数据丢失或宿主崩溃。 |
| **P1 高** | 核心链路在常见条件下坏掉：回合卡死无法恢复、双击发送产生并发双回合、插话/私聊边界被破坏、记忆污染、隐私内容写进本不该写的记录。 |
| **P2 中** | 特定边界下的错误、慢泄漏（监听器/连接）、明显性能或可维护性问题，有实际触发场景但不阻断主流程。 |
| **P3 低 / 建议** | 命名、注释与实现小出入、重复常量、可选重构。 |

级别按「影响 × 触发难度」给，不按「改起来麻烦不麻烦」。文档与实现的小偏差归 P3；只有误导用户做危险操作才升级。

### 5.2 每条发现必须有

1. 位置：`相对路径:行号`（必须是源码，不指向 `plugin/client.js` 或 `pet-bundle.js`）。
2. 证据：3–8 行关键代码或可复现步骤；说明你**已经确认**它会发生，而不是猜测。
3. 触发：什么输入/时序会走到；后果是什么。
4. 为什么现有保护挡不住（或根本没保护）。
5. 建议方向：一句话到一段，不需要写完整补丁。
6. 不确定的写成「待确认」，并写清需要验证什么；不要混进已确认表格。

### 5.3 不要写的

- 纯格式、命名偏好、个人风格；没有触发场景的「理论上可能」；
- 把测试通过当结论；
- 把生成物里看到的现象当源文件缺陷（先回到 `src/` 找来源）；
- 没有读过代码只凭文件名/注释猜的问题。

## 6. 报告模板

把报告直接发在会话里（不要写进被审计仓库，除非用户明确要求另存）。

```markdown
# dsh-nightcord-skin v1.2.0 代码审计报告（只读）

审计快照：分支 main @ <实际 HEAD>；范围：plugin/src、plugin/index.js、相关 tools/测试；未改任何文件。

## 一、结论（3–5 句）
最值得肯定的：…
最需要优先处理的：…

## 二、实际架构与数据流（用自己的话）
- 宿主侧：
- 客户端：
- 五条主链路各一段：

## 三、分级发现
| ID | 级别 | 标题 | 位置 | 触发/证据 | 影响 | 建议 |
|---|---|---|---|---|---|---|
| F-01 | P1 | … | `plugin/src/host/…:123` | … | … | … |
…按 P0→P3 排序…

（每条的详细展开写在表后，保留关键代码片段。）

## 四、测试与门禁评估
- 哪些真正跑了；
- 哪些只「存在」没接入；
- 最值得补的 3 个测试场景。

## 五、文档与实现不一致
…

## 六、未能验证 / 待确认
…

## 七、如果只修 5 个地方（按顺序）
1. …
```

## 7. 可疑热点（是问题清单，不是结论）

这些是写指南时看到的值得先问一句的地方，审计者要自己验证，不要照抄成发现：

- **共享可变 `NC` + IIFE 拼接**：`client/` 五个文件靠加载顺序和 `NC.*` 挂载互相调用。检查有没有隐蔽的顺序依赖、重复初始化、状态跨 session 残留、全局泄漏。
- **`miku-agent.js` 体量大**：一个文件同时管会话创建/恢复、人设与记忆注入、流式捕获、超时、队列、重置。重点看「上一轮工具调用/流事件晚到」和「dispose 之后才完成的 await」；`assistant-stream` 的文本归属是否会串。
- **`orchestrator.js` 的计时器与失败计数**：超时、stop、卸载三条路径是否都会清掉计时器与 `AbortController`；`running` 记录在异常路径上会不会永久卡住。
- **`store.js` 的同步 fs**：在请求路径上读/写最多 300 轮的 JSON；乐观情况下没问题，但多窗口同时写同一 session、写入时进程退出、坏文件恢复是否真的安全。
- **`routes.js` 近千行**：路由注册、参数校验、SSE 头、错误映射是否一致；哪些路由需要登录态、哪些返回了比必要更多的字段；有没有「没有 sessionId 也能读全部」之类的越权口子。
- **`miku-summary` 与知识库**：两个总结并发时会不会重复建库/重复写；`mikuKnowledgeBase` 修改后旧库怎么办；总结内容是否真的只来自公开记录（包括 `mikuLines`）；失败的模板兜底会不会把私聊内容带进去。
- **记忆注入**：`miku/memory.md` 里的「用户 → 白初音」文本是否会被拼进 system prompt，从而被输入内容影响；8000 字裁剪边界是字符还是字节、换行处理。
- **`runtime.js` 的 DOM 锚点**：`[data-dsh-surface='sidebar'] [data-window-drag='true']`、`data-sidebar-toggle` 之类是宿主内部结构；MutationObserver 回落和清理是否成对。
- **设置优先级**：`settings.json` 覆盖 `cordis.patch.yml`，而 `settings.js` 的 `DEFAULTS` 与 README 表格是否一致；写 settings 时是整体替换还是合并。
- **测试门禁接线**：见 §4.4。18 个 `test_*.mjs` 里只有一部分在 CI / prepublishOnly 链路上。
- **发布脚本**：`tools/build_plugin.py` 的「未过期」检查靠字节比对，`verify_pet_bundle.mjs` 管桌宠 bundle；看它们会不会漏检字段，尤其是新增源文件时。

## 8. 只读命令速查

```powershell
cd D:\remove\dsh-nightcord-skin

# 现状
git status -sb
git log --oneline -3
git diff --stat

# 源文件规模
Get-ChildItem plugin/src -Recurse -Filter *.js |
  Where-Object { $_.FullName -notmatch 'pet-bundle|vendor' } |
  ForEach-Object { "$((Get-Content $_.FullName).Count)`t$($_.FullName.Replace((Get-Location).Path + '\', ''))" }

# 热点关键字（带路径范围，避开生成物）
git grep -n -E "catch \{|setTimeout|setInterval|addEventListener|innerHTML" -- plugin/src/host plugin/src/client plugin/src/runtime.js
git grep -n -E "setTimeout|setInterval|requestAnimationFrame|addEventListener" -- plugin/src/pet ':(exclude)plugin/src/pet/pet-bundle.js'
git grep -n -E "AbortController|fetch\(|getReader|JSON\.parse|writeFileSync|renameSync" -- plugin/src/host plugin/src/client plugin/src/runtime.js

# 测试
Get-ChildItem tools -Filter 'test_*.mjs' -Name
node --test tools/test_plugin_runtime.mjs
node --test tools/test_nightcord_host.mjs
node --test tools/test_nightcord_client.mjs
python tools/test_skin.py
python tools/build_plugin.py --check
```

（上面几条 grep 是起点，范围按需要加减；任何测试运行都不该改仓库文件，跑完 `git status -sb` 自查。）

## 9. 审计完成的判据

- [ ] 报告写明了实际 HEAD、范围与未覆盖内容。
- [ ] 用自己的话画出了「实际架构 + 五条主链路」，不是原文抄 README。
- [ ] 至少分别从：状态机/并发、安全与隐私、测试有效性，三个角度给出结论（可以是「没发现大问题，因为…」）。
- [ ] 每条发现都有 `文件:行号`、触发场景、后果、建议，并标明确认/待确认。
- [ ] 有「如果只修 5 个地方」的优先顺序。
- [ ] `git status -sb` 与开工时一致，没有改动仓库。
