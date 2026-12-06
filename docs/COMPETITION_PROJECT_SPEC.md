# 《今晚，亮一盏灯 · Light A Window v5.3》参赛项目说明与全功能设计白皮书

> **参赛赛事**：心晴校园 AI 创意挑战赛（活动 ID: 39 · 主办：衡阳师范学院计算机科学与技术学院）  
> **在线体验地址**：[https://game.xiaoxin.email/](https://game.xiaoxin.email/)  
> **GitHub 开源仓库**：[https://github.com/starflowerH/game-light-a-window](https://github.com/starflowerH/game-light-a-window)  
> **定位一句话**：基于 **Blender 3D 校园建筑群 + 61 幅统一淡彩手绘群像与亮窗微剧情 + 自定义 GLSL 油画后期 + 7-Agent 双模 AI 导演 + 抉择驱动翻页绘本终章** 的治愈系 3D 校园夜巡多玩法游戏。

---

## 1. 30 秒评审速览

> **GitHub 开源仓库**：[https://github.com/starflowerH/game-light-a-window](https://github.com/starflowerH/game-light-a-window) ｜ **在线实机体验**：[https://game.xiaoxin.email/](https://game.xiaoxin.email/)

| 评审关注维度 | 本项目硬核实现与实测数据 |
|---|---|
| **首屏传输与按需加载** | 首屏核心代码与双 GLB 经 Nginx Gzip 按需加载，**零外部 CDN / 字体依赖**；61 幅统一日系轻上色淡彩手绘 WebP（约 `11.25 MB`）与 8 首背景音乐（约 `39.41 MB`，**仅作非商业比赛展示**）均在触发对应场景或交互播放后按需加载，不阻塞首屏渲染 |
| **实时渲染与双画风精修** | 满画质 Quality 3 + Bloom 开启下（1280×720 无头 Chromium），实测 **`85–89.5 FPS`**（`gl.getError() === 0`）；支持大厅实时切换 **`🎨 清透绘本 / 厚涂油画`** 双画风与月光亮度；已彻底修复钟楼与背景楼窗/积雪 Z-fighting 频闪、补齐研思楼天台建筑护栏，并支持移动端 Retina 清晰渲染 |
| **群像叙事与翻页绘本终章** | 紧扣**「告别报复性熬夜 · 灭掉伤眼蓝屏 · 留一盏晚安灯换整楼好眠」**主题：大厅内置 **9 大写实大学生寝室 `!` 亮窗动态多幕故事**（不常驻轮换、已阅长冷却、反差与暖心双分支）；主线三夜结束后由玩家真实抉择路由唯一所属的**五页翻页式插画绘本终章**（无剧透解锁制，告别冗长下滑）；记忆双模式与高难十字熄灯扩至 **12 关主线 + ∞ 无尽冲榜** |
| **AI 工程与隐私护栏** | **7 个具名智能体**（开局/演进/回信/对话/构图/点评）贯穿局前、局中与局后；支持**评审自带 DeepSeek Key 纯内存直连**（不写存储/不经本服/刷新即清），配 SQLite 语义缓存与离线手写图谱三级降级及 12 词临床禁用语护栏 |
| **工程质量门禁** | ESLint 9（0 警告/0 错误）+ TypeScript 7 `checkJs: true`（全 `.js` 零错误）+ **322 条 Vitest 单元与 API 集成测试** + **218 条 Playwright 浏览器端到端测试** = **540 条自动化校验** |

---

## 2. 选题背景、主题表达与差异化设计策略

1. **跳出「树洞留言 / 心理量表」同质化红海**  
   针对校园同类作品常见形式堆叠，本作以大学生最具共同记忆的时空——**23:30 宿舍熄灯后的校园冬夜**为母题，用「一笔画连光」「亮窗 `!` 窥见写代码、刷 408、吃烧烤、四排开黑、打扑克等鲜活日常」「螺蛳粉小电锅跳闸排障」「长椅情侣悄悄话与雪夜撸猫」构建低门槛、高共鸣的情绪缓冲场。
2. **抉择即归途，拒绝单一标准答案**  
   三夜故事不预设「只有上岸才算成功」的焦虑叙事，而是根据玩家的实际抉择与停驻偏好，分流出**「春风提名（如愿上岸）」「旷野长风（落榜后奔赴另一片海）」「自有山海（未赴考场循心而行）」**三条平行人生终章，并以**一页一图的翻页绘本**完整讲述，不剧透未抵达的路线。
3. **严守伦理边界，拒绝临床说教**  
   全作定位为治愈系校园解压游戏，而非心理治疗或临床测评工具。前后端共享校验层 `shared/ai-schema.js` 强制内置 **12 词临床与说教禁用过滤表（`BANNED_WORDS`）**，杜绝生硬说教与越界医疗措辞。

---

## 3. 系统总体架构

### 3.1 总体架构图

```mermaid
flowchart LR
  subgraph Client["浏览器端 (Vite 8 · 3D / 群像叙事 / 翻页绘本 / WebAudio)"]
    GLB["4 栋宿舍 GLB + 校园底盘<br/>128x128 程序化像素 PBR + 天台护栏"] --> Scene3D["Scene 3D 引擎 (Three.js r187)<br/>Interior Mapping + 4层体积雾<br/>静态阴影烘焙 + GPU粒子池 + 零频闪深度偏移"]
    Scene3D --> PostFX["自定义后处理管线<br/>半分辨率 Bloom + 4合1油画 Shader<br/>(9采样 Kuwahara+Sobel / 移轴景深 / Voronoi雨滴)"]
    GameCtrl["Game 状态机 (src/game.js)"] --> Mechanics["核心系统矩阵<br/>5玩法引擎(12关+∞) / GF(2)求解器 / DDA心流导演<br/>亮窗!多幕故事 / 3重危机 / 5页翻页绘本终章"]
    Mechanics --> UILayer["DOM UI + 61幅淡彩手绘 + 明信片<br/>7级段位徽章 / 模态互斥 / 无剧透终章书架"]
    GameCtrl --> Audio["半圆黑胶转盘 (MusicDial)<br/>8首非商业比赛展示曲目 + WebAudio 4层交互音景"]
    GameCtrl --> DualAI["双模 AI 客户端 (src/ai.js)<br/>共用 shared/ai-schema.js 护栏"]
  end

  subgraph Server["Node 22 + Fastify 5 服务端"]
    DualAI -- "默认服务端代理" --> AgentHub["7-Agent 智能体编排 (server/agents.js)<br/>限流保护(AI 12rpm / API 60rpm)"]
    AgentHub --> SQLite["SQLite WAL 六表存储 (server/db.js)<br/>players · runs · window_memories<br/>window_heat · ai_cache · telemetry"]
    AgentHub -. "离线兜底" .-> Offline["手写分枝图谱 (narrative-graph.js)"]
  end

  DualAI -- "评审自带 Key 纯内存直连" --> DeepSeek["api.deepseek.com/v1"]
```

### 3.2 技术栈选型与工程组织

| 层级 | 技术选型 | 工程选型依据 |
|---|---|---|
| 3D 资产与管线 | **Blender Python** (`tools/blender/build_campus_v4.py`) + **Three.js r187** (`EffectComposer`) | 四栋建筑精确对齐 `window_r_c` 挂点，分拆 `three-core`、`three-examples`、`docs-modal` 懒加载 chunk 优化首屏 |
| 统一 2D 美术资产 | **61 幅统一轻上色日系淡彩手绘 WebP**（`public/art/*.webp`） | 严格分池隔离：8 位人物水彩立绘、6 室主线图、5 张奇遇图、9 主题 × 3 幕大厅亮窗图、6 张终章绘本图、路人/小猫/情侣随拍图，彻底杜绝跨场景复图 |
| 静态类型安全 | **TypeScript 7 (`checkJs: true`) + JSDoc** | 全量 `.js` 源码在免编译前提下通过强类型契约校验 |
| 前后端同构层 | **`shared/`** (`constants.js`, `ranks.js`, `ai-prompts.js`, `ai-schema.js`) | 零第三方依赖，保障客户端、直连 DeepSeek 与 Node 后端共享常量、主线图映射、安全词过滤与段位门槛 |
| 后端与数据库 | **Fastify 5 + Node 22 内置 `node:sqlite`** | 开启 WAL 日志、64MB 页缓存与内存临时表；免除原生 C++ 编译依赖，单核服务器高并发稳健运行 |
| 质量门禁 | **ESLint 9 + Vitest 5 + Playwright 1.65** | 322 条单元/API 用例 + 218 条 E2E 自动化验证（共 540 条） |

---

## 4. 全功能设计详述（F1 – F12）

---

### F1 · Blender 3D 校园建筑群、天台护栏与零频闪渲染精修

- **对应源码**：`tools/blender/build_campus_v4.py`、`src/textures-procedural.js`、`src/scene.js`、`shared/constants.js`
- **设计细节**：
  1. **五套实景 GLB 模型**：无头 Blender 脚本生成 `campus_grounds.glb`（石板广场、复古路灯、钟楼与背景楼群、四季植被）及 4 栋差异化宿舍楼——`dorm_staff.glb`（3×4=12 窗 桂花院）、`dorm_highschool.glb`（3×6=18 窗 晨光楼）、`dorm_university.glb`（4×6=24 窗 17 号楼）、`dorm_grad.glb`（5×6=30 窗 研思楼，补齐屋顶石柱与双横杆金属护栏栏杆）。
  2. **零共面频闪（Z-fighting）深度精修**：针对钟楼亮灯窗、远景建筑窗框与屋顶积雪层建立明确法向偏移与 `polygonOffset` 深度分离，并移除高频率闪烁扰动，配合移动端 Retina DPR（上限 `2.0`）保持夜景沉静清晰。
  3. **128×128 高度场微法线 PBR + 四档航拍镜头**：启动时用确定性哈希合成砖墙、瓦顶、石板路法线纹理；支持 `正面全景 / 星露谷45° / 林荫仰望 / 天台巡礼` 与有界 `OrbitControls` 拖拽旋转。

---

### F2 · Interior Mapping 室内视差着色器、窗框溢光与单 Pass 四合一油画后期 Shader

- **对应源码**：`src/scene.js`（`_createInteriorMaterial`, `createInteriorAtlas`, `_buildSpillDecals`）、`src/painterly.js`
- **设计细节**：
  1. **Interior Mapping 假室内深景**：程序化绘制 `512×512` 八房型共享图集，窗玻璃着色器通过单次射线-房间盒求交呈现随视角移动的立体室内景深，省去冗余背板网格。
  2. **InstancedMesh 墙面溢光贴花**：单次实例化批处理所有亮灯窗对下方外墙造成的暖光投射。
  3. **自定义四合一全屏后期（`PainterlyShader`）**：在半分辨率 `UnrealBloomPass` 之后单 Pass 合并 9 采样 Kuwahara + Sobel 油画笔触（支持大厅切换 `清透绘本 / 厚涂油画`）、双尺度变温墨线、解析法亚麻 Impasto 高光、Tilt-Shift 移轴景深与双层 Voronoi 雨滴折射。

---

### F3 · 四季五天气生态、月光调节、亮窗 `!` 微剧情与校园生灵

- **对应源码**：`src/scene.js`、`src/campus-vignettes.js`、`src/campus-critters.js`、`src/game.js`、`src/ui.js`
- **设计细节**：
  - **真气象物理渲染 + 月光氛围滑块**：支持 4 季（春樱/夏萤/秋银杏/冬雪）× 5 天气（晴夜/细雨涟漪/4 层 Perlin FBM 体积雾/晚风/落雪覆檐）与顶部实时月光亮度调节。
  - **大厅亮窗 `!` 动态多幕微剧情**：仅亮灯且浮现 `!` 标牌的窗户可点击进入，未点击超时自动轮换至新亮窗，已阅窗户进入长冷却防重复；涵盖 9 大当代中国大学生寝室主题（写代码、408 与高数、健身、上铺背英语、女生复习、阳台透气、外卖烧烤聚餐、四排开黑、打扑克），支持多幕对话与顺理成章 / 反差现实分支后续图。
  - **校园互动生态**：3 只 3D 校园小猫（三花「糯米」、屋顶胖橘「橘座」、石桥玄猫「煤球」）支持近景视角切换与顺毛投喂；长椅情侣支持悄悄话气泡与路人镜头海报；漫步路人支持冬夜随拍微故事卡。

---

### F4 · 60+ FPS 高帧率优化、移动端排版精修与模态互斥

- **对应源码**：`src/scene.js`、`src/vfx-pool.js`、`src/ribbon-trail.js`、`src/ui.js`、`src/style.css`
- **设计细节**：
  1. **渲染减负与零 GC 特效**：静态阴影按需烘焙（`shadowMap.autoUpdate = false`）、半分辨率 Bloom、暗窗精灵剔除、`1024` 容量单 `THREE.Points` GPU 粒子池、`48×4` 预分配 Catmull-Rom 流体拖尾与 60 帧滑窗自适应画质控制器。
  2. **移动端零重叠与排版修复**：建立主线抉择卡、突发奇遇浮条与危机卡片的严格互斥队列；`#crisis-card` 采用固定响应式两行流式布局（`width: min(92vw, 412px)`），彻底消除窄屏文字纵排挤压；翻页绘本全屏模式自动隐藏底部备案徽章与侧边转盘避免误触遮挡。

---

### F5 · 三步互动微教程状态机与全链路空间导览

- **对应源码**：`src/tutorial.js`、`src/game.js`、`src/ui.js`
- **设计细节**：
  - **确定性五态教学机（`TutorialStateMachine`）**：`idle -> step1_tap -> step2_drag -> step3_bridge -> done`（含 12s 脉冲提醒、第 2 步断划自动重武装防卡死与全链路 DOM 零残余清理）。
  - **立体导览层**：3D 两侧楼层标牌（1F–5F）、任务雷达定位光圈、智能互斥胶囊标签与默认开启防误转的「🔒 固定连窗」开关。

---

### F6 · 五大并列玩法引擎与多维递进算法（12 关主线 + ∞ 无尽）

- **对应源码**：`src/minigames/memory-patrol.js`、`src/minigames/dorm-reflex.js`、`src/minigames/lights-out.js`、`src/game-logic.js`
- **各玩法核心数学设计与算法细节**：
  1. **依次 / 快照记忆（`memory-patrol.js`，12 关主线 + ∞ 无尽冲榜）**：目标窗数最高 `min(W-1, floor(W*0.72))`，单窗闪烁 `860ms -> 210ms`、全景快照 `2700ms -> 650ms`，第 3 关起引入蓝紫干扰窗，第 4 关交错插播，第 6 关注入 `350ms -> 900ms` 全黑记忆留白，容错 `3 -> 2 -> 1` 收紧。
  2. **查寝夜猫子（`dorm-reflex.js`，60 秒 5 波）**：每 12 秒升波，间隔 `960ms -> 360ms`，第 4–5 波启用 35% 双窗并发，漏灭蓝屏断连。
  3. **全楼归眠熄灯棋盘（`lights-out.js`，🔥 高难 12 关 + ∞ 无尽残局）**：逆向生成 100% 可解棋盘，配 3×3 十字翻转暂停式动态教程与 `GF(2)` 有限域高斯消元求解器（`solveLightsOutGF2`），实时给出最优提示并结算 `Par 最优解 +120` 奖励。
  4. **剧情夜巡（`game-logic.js`，3 晚 × 6 住户 × 抉择驱动翻页终章）**：5 态窗格、一笔画连光公式 `gainForCombo(combo) + 2 * min(k, 5)`、第 3 夜末尾 `23:59 零点晚安大共鸣`、跨楼栋委托/星桥自动拓扑适配。

---

### F7 · 心流动态难度导演（DDA）、突发危机与整层制霸

- **对应源码**：`src/difficulty.js`、`src/crisis.js`、`src/game-logic.js`
- **设计细节**：
  - **DDA 心流调节器**：基于最近 12 次交互命中率与 EMA 平滑（`alpha = 0.3`，缩放钳制 `[0.80, 1.25]`），将玩家体验稳定在 70%–85% 心流区。
  - **校园突发危机（`CrisisManager`）**：每夜错峰调度 2 场不重复危机（302 螺蛳粉火锅跳闸连点 3 次、招财猫窜窗追点、205 蓝牙麦拔麦），与信标/星桥互斥，超时无惩罚。
  - **整层制霸**：整排全部点亮触发黄金扫光与 `+18` 温暖加成。

---

### F8 · 多智能体 AI 协同架构与隐私安全护栏

- **对应源码**：`server/agents.js`、`src/ai.js`、`shared/ai-prompts.js`、`shared/ai-schema.js`
- **七位智能体职责与路由**：

| 触发时机 | 路由 / 接口 | 智能体角色 | 核心产出（强类型 JSON 结构化） |
|---|---|---|---|
| 开局剧情选毕 | `POST /api/agent/plan`（3.8s 竞速） | **NightDirector** + **ResidentPersona** | 生成三晚节奏/天气/色盘/委托/星桥配对及 6 住户多夜对话与抉择枝 |
| 第 1 晚第 45 秒 | `POST /api/agent/evolve` | **ResonanceWeaver** | 基于第 1 晚行为**深拷贝仅改写第 2、3 晚未来剧本** |
| 第 3 晚终局 | `POST /api/agent/epilogue` | **ChronicleCurator** | 生成羁绊住户署名手写信与留声机建议寄语 |
| 进入 / 切换宿舍 | `POST /api/agent/dialogue` | **DialogueDirector** | 结合天气/季节/宿舍特征创作值班室开场对白（选项兑现开局 Buff） |
| 记忆挑战各关前 | `POST /api/agent/puzzle`（1.1s 竞速） | **PuzzleArchitect** | 设计几何/对称亮灯坐标阵与阵列雅称 |
| 小游戏结算时 | `POST /api/agent/debrief` | **InspectorCommentator** | 以林晚晴与周砚辞双视角生成巡查点评与助眠小贴士 |

- **三级降级 + 纯内存 Key 直连**：`SQLite ai_cache` → `上游 DeepSeek API` → `手写离线图谱`；客户端自带 Key 仅活在 JS 私有闭包内存，绝不落盘、不发本服、刷新即毁，且代理与直连共用 `shared/ai-schema.js` 校验与 12 词禁用过滤。

---

### F9 · 半圆黑胶唱机转盘（`MusicDial`）+ 四层 WebAudio 交互音景

- **对应源码**：`src/music-dial.js`、`src/audio-engine.js`、`shared/constants.js`
- **设计细节**：
  - **交互式半圆黑胶唱机转盘**：常驻右缘可上下拖停，展开后支持指针/触屏旋盘切歌、滚轮滚动选曲、自动轮播 / 单曲循环切换、一键静音及 2 步交互指引。
  - **零阻塞按需流式加载**：内置 8 首氛围背景音乐（首屏 0 字节音频请求，交互后流式缓冲；**仅作非商业比赛展示，详见第 6 节声明**），并支持导入本地音频文件在浏览器本地解码播放（不上传服务器）。
  - **自研四层 WebAudio 实时交互音效**：包含天气雨风环境底噪、五声音阶点窗与一笔画连窗递增音阶、跨窗共鸣竖琴滑奏以及住户/危机/结局拟音，无外部音频也可完整发声。

---

### F10 · 抉择驱动五页翻页绘本终章、7 级段位、6 秒回放与明信片

- **对应源码**：`src/narrative-graph.js`（`resolveLifeEnding`, `buildEndingStorybook`）、`src/ui.js`、`shared/ranks.js`、`src/replay.js`、`src/postcard.js`
- **设计细节**：
  - **抉择驱动 5 页翻页绘本终章**：根据玩家三晚真实抉择（`A`/`B`）、核心羁绊宿舍与暖意火漆，动态路由至「春风提名」「旷野长风」「自有山海」之一，以 5 页无剧透插画绘本（序·冬夜回响 → 章·次年春光 → 韵·终章余韵 → 信·窗边寄语 → 留念·今夜档案）连贯收束，支持按钮、页点、键盘左右键与触屏滑动翻页；未抵达的平行终章保持锁定状态并给出温和解锁方向提示。
  - **统一 7 级夜巡段位（`D`→`SSS`）**：贯通 HUD、结算卡与全校排行榜，并附带直观关数/波次里程碑（含 12 关后 `🔥 无尽第 X 关`）。
  - **6 秒 12.5× 延时回放 & 1080×1440 纪念明信片**：400 事件环形录屏器就地回放整夜光路；Canvas 2D 生成严格映射本局点亮窗格矩阵的高清纪念明信片。

---

### F11 · SQLite WAL 六表持久化与异步校园社区

- **对应源码**：`server/db.js`、`server/index.js`、`src/records.js`
- **设计细节**：
  - `players` / `runs` / `window_memories` / `window_heat` / `ai_cache` / `telemetry_events` 六表开启 WAL 模式与幂等迁移；匿名 `uid` + 6 位找回码同步个人档案与 `unlockedLifeEndings` 终章解锁记录。
  - 支持「全部/今晚 × 5 玩法 × 4 宿舍楼」精细分榜与个人实时排名/分差追赶，以及跨玩家异步「流光留声机」与全服亮灯热力图；AI（12 rpm）与数据（60 rpm）双桶限流防刷。

---

### F12 · 自动化质量门禁与生产运维部署体系

- **对应源码**：`package.json`、`tests/`、`playwright.config.js`、`deploy/deploy.sh`
- **设计细节**：
  - `npm run verify` 串联 **ESLint 9** → **TypeScript 7 `checkJs`** → **Vitest 5（16 套件 322 用例）** → **Vite 8 生产构建**。
  - **Playwright 浏览器测试（218 用例）** 覆盖核心玩法、边界降级、跨特性组合与黑胶转盘真实拖拽交互。
  - `deploy/deploy.sh` 支持资产完整性校验、前后端自动备份（永不触碰 `data/` SQLite 目录）、重启后 `/api/health` 与 `/api/bootstrap` 自动健康检查、失败自动回滚及 `--rollback` 一键回退。

---

## 5. 四大比赛奖项对照与差异化举证

| 比赛奖项 | 本作对应核心亮点与实测举证 |
|---|---|
| **最佳视觉设计奖** | **3D 写意校园 + 61 幅统一淡彩手绘高度自洽**：Blender 4 栋差异化宿舍（含研思楼天台护栏与零频闪深度精修）+ 128×128 程序化法线贴图 + 单 Pass 融合 Interior Mapping、9 采样 Kuwahara 油画滤波、双画风切换、4 层 FBM 体积雾与雨滴折射；2D 端统一日系轻上色淡彩风格，涵盖 8 位角色水彩立绘、27 幅大厅亮窗多幕图、6 室主线图、5 张奇遇图与 6 张翻页终章绘本插画 |
| **最佳交互体验奖** | **手机与桌面双端打磨的沉浸手感**：30 秒三步互动微教程（防卡死重武装）+ 3×3 熄灯棋盘动态教程 + 2 步黑胶转盘指引；一笔画连光磁吸尾翼 + 五声音阶攀升 + 整层黄金扫光；移动端危机排版与模态互斥精修，以及**一页一图无下滑割裂的 5 页翻页绘本终章**（支持触屏左右滑翻页），实测 **`85–89.5 FPS`** 流畅运行 |
| **最佳 AI 技术应用奖** | **AI 深度嵌入场景、关卡与多夜叙事演进**：7 位具名智能体以强类型 JSON 驱动开场对白 Buff、第 45 秒仅改写未来夜晚的动态剧本演进、几何记忆阵列构图、双视角巡查点评与终局手写信；前后端同构 `shared/ai-schema.js` 拦截 12 词临床禁用语；支持评审自带 DeepSeek Key 纯闭包内存直连与三级离线降级 |
| **最佳工程奖（完成度奖）** | **可验证、可回滚的产品级交付**：`ESLint 9 + TypeScript checkJs` 0 错误 0 警告；**322 条单元/API 测试 + 218 条 Playwright E2E 测试（共 540 条）**；`shared/` 前后端同构解耦，`deploy.sh` 自动健康检查与故障回滚，线上 `https://game.xiaoxin.email/` 长期稳定运行 |

---

## 6. 隐私安全与音乐非商业化比赛展示声明

> **音乐版权与非商业化使用声明（请评委与访客阅知）**：本项目内置的全部 8 首背景音乐（`public/audio/bgm-default.mp3` 及 `public/audio/tracks/*.mp3`）**仅用于本次「心晴校园 AI 创意挑战赛」评审展示、校园学术交流及个人非商业学习演示，绝不用于任何商业盈利、付费分发、广告变现或商业运营用途**。全部音乐曲目之著作权、表演者权及录音制作者权均归原作者与合法权利人所有，本项目不对其主张任何权利；如权利人认为展示存在不妥，请联系项目作者第一时间下架替换。

- **内置背景音乐完整曲目署名（8 首）**：
  1. **黄昏之时**（*Kataware Doki*） — RADWIMPS（电影《你的名字。》OST）
  2. **Ame - triangle-14** — Ame
  3. **Johann Pachelbel - Canon in D major** — Johann Pachelbel
  4. **Rorik - Sacred Game （radio）** — Rorik
  5. **Xeuphoria - Memory Weave** — Xeuphoria
  6. **Yi Chou - Counter Attack（小提琴版）** — Yi Chou
  7. **ばんばんしー - 秋姉妹のなく顷に in the autumn sky** — ばんばんしー
  8. **澤野弘之 - Blue Dragon(piano&guitarver)** — 澤野弘之
- **原创程序化与自制资产边界**：全部 3D 校园与宿舍模型由本项目自写 Blender Python 脚本原创生成，全部表面 PBR 贴图、室内视差图集、玻璃图标、纪念明信片绘制及 WebAudio 交互音阶/风雨底噪均由项目源码原创实现；61 幅淡彩手绘 WebP 由项目美术管线定制生成并经人工审核（不使用真实校名、真实个人肖像与敏感身份信息，详见 [ASSET_LICENSES.md](../ASSET_LICENSES.md)）。
- **隐私合规**：严格遵循「最小化匿名数据」与「Key 仅驻留内存」承诺（详见 [PRIVACY.md](../PRIVACY.md)），不收集真实身份、IP 明文或临床隐私信息。
- **人机协同说明**：本项目由 `starflowerH` 主导创意与工程架构，研发与美术迭代过程由 Gemini 主力全栈协同，并结合 Claude、GPT (Codex)、DeepSeek、GLM、Muse 等多模型辅助完成。

---

## 7. 评审 3 分钟实机演示推荐路线

1. **0:00 – 0:30｜标题页、月光氛围、黑胶转盘 & AI Key 配置**：观察 30 窗研思楼雪夜航拍（含屋顶护栏与全服点亮热力图）；拨动右侧**半圆黑胶唱机转盘（`MusicDial`）**体验按需流式切歌与非商业展示提示；可点开「AI Key」验证纯内存直连探针。
2. **0:30 – 1:15｜大厅亮窗 `!` 多幕故事 + 校园小猫 / 情侣互动 & 双画风**：进入校园大厅点选带 **`!`** 徽章的亮灯寝室窗，体验写代码/408/烧烤/开黑等当代大学生活分支小故事；顺路点开楼前/屋顶小猫（「糯米」「橘座」「煤球」）与长椅情侣悄悄话，并一键对比 **`清透绘本 / 厚涂油画`** 双画风。
3. **1:15 – 2:20｜三夜剧情夜巡 + 抉择驱动五页翻页绘本终章**：体验一笔画连光、星桥共鸣、6 室专属主线抉择卡与突发危机排障，并在第 3 夜收束后亲手左右翻页浏览专属于你本次抉择的**五页插画绘本终章**与无剧透终章书架。
4. **2:20 – 3:00｜高难十字熄灯解谜（12关+∞）与 7 级段位榜单**：试玩 **`🔥 熄灯解谜`** 的 3×3 动态教程与 `GF(2)` 高斯消元精准提示，查看 `D`→`SSS` 七级段位与 12 关后无尽深夜冲榜排行。
