# 素材与许可清单

## 当前状态与郑重声明

本版本中的 **3D 建筑模型、表面 PBR 纹理、室内视差图集、玻璃 UI 图标、纪念明信片绘制与游戏内 WebAudio 实时交互音效** 均由项目代码与 Blender 脚本原创生成；**61 幅日系淡彩手绘插画与角色立绘**（`public/art/*.webp`）经项目美术管线定制生成并经人工审核。

> **🎵 音乐版权与非商业化比赛展示声明**：本项目内置的全部 **8 首背景音乐**（`public/audio/bgm-default.mp3` 及 `public/audio/tracks/*.mp3`）**仅用于本次「心晴校园 AI 创意挑战赛」作品评审展示、学术交流与个人非商业学习演示，绝不用于任何商业盈利、付费分发、广告变现或公开商业再分发用途**。全部音乐曲目之著作权、表演者权与录音制作者权均归原作者及合法权利人所有，本项目绝不将其标为原创素材，亦不对其主张任何权利；如任何权利人认为展示存在不妥，请联系项目作者第一时间下架替换。

---

## 全量资产归属与合规明细

| 类别 | 产出路径 / 模块 | 生成方式 / 来源 | 版权归属与合规性 |
|---|---|---|---|
| **3D 宿舍楼群与校园底盘** | `public/models/*.glb`（`campus_grounds`、`dorm_staff`、`dorm_highschool`、`dorm_university`、`dorm_grad` 含天台护栏） | 项目原创 `tools/blender/build_campus_v4.py` 无头 Blender 脚本建模导出 | 100% 原创自制，无外部 3D 模型 |
| **建筑与地面 PBR 纹理** | `src/textures-procedural.js`、`src/scene.js` | Canvas 2D 确定性像素哈希 + 高度场微法线与 512×512 室内视差图集运行时生成 | 100% 程序化原创 |
| **61 幅统一淡彩手绘插画与角色立绘** | `public/art/*.webp`（8 位角色水彩立绘、6 室主线图、5 张奇遇图、27 幅大厅亮窗多幕图、6 张终章绘本图、路人/小猫/情侣随拍图） | 项目统一轻上色淡彩手绘管线生成，全部经人工裁切、去水印与内容审核 | 虚构校园角色与场景，不使用真实校名、真实地址或真实个人肖像 |
| **UI 玻璃图标与纪念明信片** | `src/icons.js`、`src/postcard.js` | 内联 SVG 矢量路径 + Canvas 2D 动态绘制 | 100% 原创自制 |
| **交互音效与天气底噪** | `src/audio-engine.js` | Web Audio API 实时合成五声音阶、竖琴连窗音、雨风环境底噪与事件反馈音；支持玩家本地选取个人音频（不上传服务器） | 100% 项目代码原创合成 |
| **默认主题背景音乐（按需流式）** | `public/audio/bgm-default.mp3` | *黄昏之时（Kataware Doki）* — RADWIMPS（电影《你的名字。》OST） | **仅用于比赛非商业展示与个人学习演示**；版权归原作者及权利人所有 |
| **夜间轮播背景音乐库（7 首，按需流式）** | `public/audio/tracks/*.mp3`（完整曲目署名见下表及 `shared/constants.js`） | 收录 Ame、Johann Pachelbel、Rorik、Xeuphoria、Yi Chou、ばんばんしー、澤野弘之等 7 首氛围曲目 | **仅用于比赛非商业展示与个人学习演示，不作商业或公开再分发用途**；版权归原作者及权利人所有（如 Xeuphoria *Memory Weave* 标注 All Rights Reserved）。如公开商业发行或开源再分发，须先行移除或替换为明确 CC0/授权曲目 |

---

## 内置 8 首非商业比赛展示背景音乐完整署名

| 序号 | 文件路径 | 曲目名称 | 原作者 / 演艺者 | 声明用途 |
|---|---|---|---|---|
| 01 | `public/audio/bgm-default.mp3` | 黄昏之时（*Kataware Doki*） | RADWIMPS | 仅比赛展示 · 非商业 |
| 02 | `public/audio/tracks/ame-triangle-14.mp3` | Ame - triangle-14 | Ame | 仅比赛展示 · 非商业 |
| 03 | `public/audio/tracks/canon-in-d.mp3` | Johann Pachelbel - Canon in D major | Johann Pachelbel | 仅比赛展示 · 非商业 |
| 04 | `public/audio/tracks/sacred-game.mp3` | Rorik - Sacred Game （radio） | Rorik | 仅比赛展示 · 非商业 |
| 05 | `public/audio/tracks/memory-weave.mp3` | Xeuphoria - Memory Weave | Xeuphoria | 仅比赛展示 · 非商业 |
| 06 | `public/audio/tracks/counter-attack.mp3` | Yi Chou - Counter Attack（小提琴版） | Yi Chou | 仅比赛展示 · 非商业 |
| 07 | `public/audio/tracks/autumn-sky.mp3` | ばんばんしー - 秋姉妹のなく顷に in the autumn sky | ばんばんしー | 仅比赛展示 · 非商业 |
| 08 | `public/audio/tracks/blue-dragon.mp3` | 澤野弘之 - Blue Dragon(piano&guitarver) | 澤野弘之 | 仅比赛展示 · 非商业 |

> 注：未采用真实校名与真实个人身份信息，校园地名（「17 号楼」「桂花院」「晨光楼」「研思楼」）与人物（林晚晴、周砚辞、陆沉舟、姜晚棠、江屿白、程燃、苏知夏、陆星野）均为虚构创作。

---

## 素材合规准则

- 优先使用原创程序化生成或 CC0 许可素材
- 非商业比赛展示曲目必须完整署名、明确标注非商业展示边界，绝不冒充原创
- 不生成真实人物肖像、真实校名、真实地址
- 所有 AI 生成视觉内容均经人工审核确认无不当文本与版权标识
