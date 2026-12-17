#!/usr/bin/env node
/* T12 宿主测试汇总入口：一条命令跑全部宿主模块用例（store / cards / prompt / orchestrator / routes / settings / miku-agent / miku-memory / miku-summary）。
 * 汇总 store / cards / prompt / orchestrator / routes / settings / miku-agent / miku-memory / miku-summary 九组用例；
 * 各模块用例仍保留在各自的 tools/test_nightcord_<模块>.mjs 中；本文件只做 import 汇总，
 * node:test 会把被 import 模块里注册的 test() 收进同一进程执行。
 * 每个模块都在文件顶部把 DSH_HOME 指向 os.tmpdir() 下的临时目录并在结束时清理，绝不读写真实 ~/.dsh。
 */
import './test_nightcord_store.mjs';
import './test_nightcord_cards.mjs';
import './test_nightcord_prompt.mjs';
import './test_nightcord_orchestrator.mjs';
import './test_nightcord_routes.mjs';
import './test_nightcord_settings.mjs';
import './test_nightcord_miku_agent.mjs';
import './test_nightcord_miku_memory.mjs';
import './test_nightcord_miku_summary.mjs';
