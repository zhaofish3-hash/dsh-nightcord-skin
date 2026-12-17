# 白初音桌宠模型资源（并入 1.1.0）

来源：`D:/wp2/white-miku-haruki/tools/white-miku-pet/lib/assets/model/`（原桌宠项目保留为历史参考）。

| 文件 | 说明 |
|---|---|
| `v2_21miku_night_t01.model3.json` | 模型清单（由 `plugin/src/pet/build.mjs` 生成；Physics 指向 `.physics3`、Groups 留空） |
| `v2_21miku_night_t01.moc3` | Live2D 模型 |
| `v2_21miku_night_t01.2048/texture_00.png` | 贴图 |
| `v2_21miku_night_t01.physics3` | 物理 |
| `motions/*.motion3.json`（14 个） | 动作池（idle 3 / positive 4 / shy 2 / negative 2 / special 3） |
| `durations.json` | 动作时长表（构建时注入 pet bundle） |

- 由合并后的宿主路由 `/white-miku-pet/*` 从本目录读取（`plugin/src/host/routes.js`，默认鉴权）；不内联进 `client.js`。
- 重打包桌宠 bundle：`cd plugin && npm install && node src/pet/build.mjs`（或参考 `plugin/src/pet/build.mjs` 的回退逻辑）。
