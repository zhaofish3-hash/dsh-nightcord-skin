#!/usr/bin/env node
/* T12 客户端逻辑测试汇总入口：一条命令跑 trigger / page / store-client / menu / miku-bubble / pet-scheduler 六组用例。
 * 汇总 trigger / page / store-client / menu / miku-bubble / pet-scheduler 六组用例；
 * 各模块用例仍保留在各自的 tools/test_nightcord_<模块>.mjs 中；本文件只做 import 汇总。
 * 六组用例都用 node:vm 加载 plugin/src/client/*.js，mock fetch / DOM / 定时器，不联网、不写盘。
 */
import './test_nightcord_trigger.mjs';
import './test_nightcord_page.mjs';
import './test_nightcord_store_client.mjs';
import './test_nightcord_menu.mjs';
import './test_nightcord_miku_bubble.mjs';
import './test_pet_scheduler.mjs';
