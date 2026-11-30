# 素材与许可清单

## 当前状态

本版本中的 3D 模型、表面纹理、角色立绘、图标、实时音效与游戏内程序化音乐提示由项目代码生成。背景音乐还包含一首受限使用的默认曲目，以及 7 首来源和再分发许可尚未记录的第三方曲目；在取得许可记录前，不应把完整音乐库标为原创或已清权。

| 类别 | 产出路径 / 模块 | 生成方式 / 来源 | 版权归属与合规性 |
|---|---|---|---|
| **3D 宿舍楼群与校园底盘** | `public/models/*.glb`（`campus_grounds`、`dorm_staff`、`dorm_highschool`、`dorm_university`、`dorm_grad`） | 项目原创 `tools/blender/build_campus_v4.py` 无头 Blender 脚本建模导出 | 100% 原创自制，无外部模型 |
| **建筑与地面 PBR 纹理** | `src/textures-procedural.js`、`src/scene.js` | Canvas 2D 确定性像素哈希 + 高度场微法线与 512×512 室内视差图集运行时生成 | 100% 程序化原创 |
| **8 位 NPC 5 套换装立绘** | `src/npc-portraits.js` | 内联矢量 SVG 分层程序化渲染 | 100% 原创自制，无真实人物肖像 |
| **UI 玻璃图标与纪念明信片** | `src/icons.js`、`src/postcard.js` | 内联 SVG 矢量路径 + Canvas 2D 动态绘制 | 100% 原创自制 |
| **默认主题背景音乐（懒加载）** | `public/audio/bgm-default.mp3` | *Kataware Doki（黄昏之时）* — RADWIMPS（电影《你的名字。》OST），转码为 96 kbps 1.92 MB 循环版本 | 仅限非商业性比赛展示与个人学习演示使用；其使用依据仍需随评审材料留档 |
| **精选背景音乐库** | `public/audio/tracks/*.mp3`；曲目名见 `shared/constants.js` | 打包了 Ame、Johann Pachelbel、Rorik、Xeuphoria、Yi Chou、ばんばんしー、澤野弘之等曲目 | 仓库未记录来源 URL 或再分发许可。至少 Xeuphoria 的 *Memory Weave* 对应官方 Bandcamp 专辑标注 “all rights reserved”：[专辑页](https://officialxeuphoria.bandcamp.com/album/today-is-a-good-day)。获得明确许可前，按未清权素材处理 |
| **交互音效与天气底噪** | `src/audio-engine.js` | Web Audio API 合成点击音、结算旋律、雨滴/风声与住户拟音；另支持玩家本地选取个人音频文件（不上传服务器） | 项目代码生成 |

> 注：未采用真实校名与真实个人身份信息，校园地名（「17 号楼」「桂花院」「晨光楼」「研思楼」）与人物均为虚构创作。

### 发布前需补齐的音乐许可

在 `public/audio/tracks/` 的 7 首文件上补充来源页、权利人、许可范围、下载日期和允许的公开/比赛展示用途；否则将这些文件从公开构建中移除或替换为有明确许可的曲目。默认主题曲也应保留其授权或使用依据。

## 计划使用

| 来源 | 许可 | 用途 | 核验 |
|---|---|---|---|
| Kenney UI Pack | CC0 | UI 边框/按钮 | 已核验页面标注 |
| Poly Haven | CC0 | 纹理/环境贴图 | 已核验 license 页面 |
| AI 生图 | 项目内生成 | 概念图/明信片/故事窗 | 生成后需人工审核 |

## 规则

- 优先 CC0
- 非 CC0 必须记录作者、许可、链接
- 不使用来源不明素材
- 不生成真实人物肖像
- 不生成真实校名、真实地址
- AI 生成内容须人工审核

## 记录模板

```yaml
file:
source:
url:
license:
downloaded:
modified:
reviewed_by:
notes:
```
