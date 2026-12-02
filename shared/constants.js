// Shared constants for《今晚，亮一盏灯 · Light A Window》v4.0
// (Stardew 3D Campus Night Patrol Edition).
//
// Imported by BOTH Node (server/) and browser (src/). Keep zero dependencies.

// ---------------------------------------------------------------- geometry (default 4x6 university)

export const ROWS = 4
export const COLS = 6
export const WINDOW_COUNT = ROWS * COLS
export const NIGHT_COUNT = 3
export const NIGHT_SECONDS = 75

/**
 * Build window metadata for any rows x cols grid.
 * @param {number} rows
 * @param {number} cols
 * @returns {Array<{ idx: number, roomId: number, row: number, col: number, floor: number }>}
 */
export function buildWindowIds(rows = ROWS, cols = COLS) {
  const total = rows * cols
  return Array.from({ length: total }, (_, idx) => {
    const row = Math.floor(idx / cols)
    const col = idx % cols
    return { idx, roomId: (row + 1) * 100 + (col + 1), row, col, floor: row + 1 }
  })
}

/**
 * The 24 windows of dormitory #17 (default university grid, kept for compatibility).
 * @typedef {{ idx: number, roomId: number, row: number, col: number, floor: number }} WindowId
 * @type {WindowId[]}
 */
export const WINDOW_IDS = buildWindowIds(ROWS, COLS)

/** @type {Record<number, number>} roomId -> idx */
export const ROOM_TO_INDEX = Object.fromEntries(WINDOW_IDS.map(w => [w.roomId, w.idx]))

/** @type {number[]} idx -> roomId */
export const INDEX_TO_ROOM = WINDOW_IDS.map(w => w.roomId)

/** All valid dormitory room IDs up to 5F (101..506) across all 4 buildings */
export const ALL_ROOM_IDS = buildWindowIds(5, 6).map(w => w.roomId)

/**
 * @param {number} idx
 * @returns {number}
 */
export function roomIdForIndex(idx) {
  const w = WINDOW_IDS[idx]
  return w ? w.roomId : 0
}

/**
 * @param {number} roomId
 * @returns {number}
 */
export function indexForRoomId(roomId) {
  const idx = ROOM_TO_INDEX[Number(roomId)]
  return idx === undefined ? -1 : idx
}

/**
 * @param {number} floor
 * @param {number} [cols]
 * @returns {number[]}
 */
export function roomsOnFloor(floor, cols = COLS) {
  return Array.from({ length: cols }, (_, c) => floor * 100 + c + 1)
}

// ---------------------------------------------------------------- v4.0 Dormitories

/**
 * @typedef {{
 *   id: 'highschool'|'university'|'grad'|'staff',
 *   name: string,
 *   shortName: string,
 *   subtitle: string,
 *   rows: number,
 *   cols: number,
 *   windowCount: number,
 *   modelUrl: string,
 *   difficultyLabel: string,
 *   coreRooms: number[],
 *   flyOffset: [number, number, number],
 *   badgeColor: string
 * }} DormDef
 *
 * @type {DormDef[]}
 */
export const DORM_TYPES = [
  {
    id: 'staff',
    name: '教职工宿舍 · 桂花院',
    shortName: '员工宿舍',
    subtitle: '3层12窗 · 桂花庭院',
    rows: 3,
    cols: 4,
    windowCount: 12,
    modelUrl: './models/dorm_staff.glb',
    difficultyLabel: '轻松入门',
    coreRooms: [102, 202, 203, 301, 303, 304],
    flyOffset: [-340, 20, -40],
    badgeColor: '#7ec88b'
  },
  {
    id: 'highschool',
    name: '高中宿舍 · 晨光楼',
    shortName: '高中宿舍',
    subtitle: '3层18窗 · 红砖车棚',
    rows: 3,
    cols: 6,
    windowCount: 18,
    modelUrl: './models/dorm_highschool.glb',
    difficultyLabel: '标准节奏',
    coreRooms: [102, 105, 203, 205, 301, 306],
    flyOffset: [-180, 10, 20],
    badgeColor: '#e88b72'
  },
  {
    id: 'university',
    name: '大学宿舍 · 17号楼',
    shortName: '大学宿舍',
    subtitle: '4层24窗 · 开放外廊',
    rows: 4,
    cols: 6,
    windowCount: 24,
    modelUrl: './models/dorm_university.glb',
    difficultyLabel: '经典均衡',
    coreRooms: [102, 203, 205, 301, 304, 406],
    flyOffset: [0, 0, 0],
    badgeColor: '#ffd27a'
  },
  {
    id: 'grad',
    name: '研究生宿舍 · 研思楼',
    shortName: '研究生宿舍',
    subtitle: '5层30窗 · 楼顶花房',
    rows: 5,
    cols: 6,
    windowCount: 30,
    modelUrl: './models/dorm_grad.glb',
    difficultyLabel: '高阶挑战',
    coreRooms: [102, 204, 304, 402, 503, 506],
    flyOffset: [210, 25, -30],
    badgeColor: '#98c4ff'
  }
]

/** @type {Record<string, DormDef>} */
export const DORM_BY_ID = Object.fromEntries(DORM_TYPES.map(d => [d.id, d]))

/** @type {string[]} */
export const DORM_IDS = DORM_TYPES.map(d => d.id)

/**
 * @param {string} id
 * @returns {DormDef}
 */
export function dormDef(id) {
  return DORM_BY_ID[id] || DORM_BY_ID.university
}

// ---------------------------------------------------------------- v4.0 Seasons & Weathers

export const SEASONS = [
  { id: 'spring', name: '春 · 樱吹雪', leafMain: 0xf4a8c4, leafAccent: 0x76b87c, skyTint: 0x1b2348, particle: 'petal' },
  { id: 'summer', name: '夏 · 萤火夜', leafMain: 0x2d6d43, leafAccent: 0x4b9358, skyTint: 0x0b1533, particle: 'firefly' },
  { id: 'autumn', name: '秋 · 银杏季', leafMain: 0xd99038, leafAccent: 0xc85838, skyTint: 0x1c1732, particle: 'leaf' },
  { id: 'winter', name: '冬 · 瑞雪夜', leafMain: 0x45586d, leafAccent: 0x788da4, skyTint: 0x0d1936, particle: 'frost' }
]

/** @type {string[]} */
export const SEASON_IDS = SEASONS.map(s => s.id)

/** @param {string} id */
export function seasonDef(id) {
  return SEASONS.find(s => s.id === id) || SEASONS[2]
}

export const WEATHER_CATALOG = [
  { id: 'clear', name: '晴夜星月', hint: '树影清晰，适合远眺星空' },
  { id: 'light_rain', name: '细雨石阶', hint: '地面水洼泛起微光涟漪' },
  { id: 'fog', name: '浓雾缭绕', hint: '流动夜雾漫过草坪与路灯' },
  { id: 'wind', name: '晚风吹拂', hint: '树梢晾衣绳随风大幅摇曳' },
  { id: 'snow', name: '落雪纷纷', hint: '屋檐窗台覆雪，温暖灯火更亮' }
]

/** @type {string[]} */
export const WEATHERS = ['clear', 'light_rain', 'fog', 'wind', 'snow']
/** @type {string[]} */
export const PALETTES = ['rainy_amber', 'warm_blue', 'foggy_lilac', 'clear_peach']
/** @type {string[]} */
export const TEMPOS = ['slow', 'normal', 'brisk']

// ---------------------------------------------------------------- v4.0 Camera Views

export const CAMERA_VIEWS = [
  { id: 'front', name: '正面全景' },
  { id: 'stardew', name: '星露谷45°' },
  { id: 'street', name: '林荫仰望' },
  { id: 'rooftop', name: '天台巡礼' }
]

export const CAMERA_VIEW_IDS = CAMERA_VIEWS.map(v => v.id)

// ---------------------------------------------------------------- v4.0 Minigames

export const GAME_MODES = [
  {
    id: 'memory_sequence',
    name: '记忆熄灯 · 依次顺序',
    shortName: '依次记忆',
    tag: '顺序',
    highDiff: false,
    desc: '循序安抚亮窗 · 零点前温柔归眠'
  },
  {
    id: 'memory_snapshot',
    name: '记忆熄灯 · 一起亮起',
    shortName: '全景快照',
    tag: '快照',
    highDiff: false,
    desc: '记住闪亮夜窗 · 守住早睡信号'
  },
  {
    id: 'patrol_reflex',
    name: '查寝夜猫子',
    shortName: '查寝反应',
    tag: '反应',
    highDiff: false,
    desc: '扑灭熬夜蓝屏 · 守护健康生物钟'
  },
  {
    id: 'lights_out_puzzle',
    name: '全楼归眠 · 熄灯棋盘',
    shortName: '熄灯解谜',
    tag: '高难',
    highDiff: true,
    desc: '十字联动熄灭长明灯 · 全楼安睡'
  },
  {
    id: 'star_sweep',
    name: '剧情夜巡 · 17号楼的秘密回路',
    shortName: '剧情夜巡',
    tag: '剧情',
    highDiff: false,
    desc: '解开六间熬夜心结 · 见证春日上岸'
  }
]

export const ART_STYLES = [
  { id: 'stardew', name: '清透绘本', desc: '保留砖瓦肌理与柔光墨线' },
  { id: 'oil', name: '厚涂油画', desc: '强化 Kuwahara 水粉笔触团块' }
]

export const BGM_TRACKS = [
  { id: 'theme', name: '黄昏之时', shortName: '黄昏之时', url: './audio/bgm-default.mp3', desc: '初始主题曲' },
  { id: 'ame_triangle_14', name: 'Ame - triangle-14', shortName: 'Ame - triangle-14', url: './audio/tracks/ame-triangle-14.mp3', desc: '夜间轮播曲目' },
  { id: 'canon_in_d', name: 'Johann Pachelbel - Canon in D major', shortName: 'Johann Pachelbel - Canon in D major', url: './audio/tracks/canon-in-d.mp3', desc: '夜间轮播曲目' },
  { id: 'sacred_game', name: 'Rorik - Sacred Game （radio）', shortName: 'Rorik - Sacred Game （radio）', url: './audio/tracks/sacred-game.mp3', desc: '夜间轮播曲目' },
  { id: 'memory_weave', name: 'Xeuphoria - Memory Weave', shortName: 'Xeuphoria - Memory Weave', url: './audio/tracks/memory-weave.mp3', desc: '夜间轮播曲目' },
  { id: 'counter_attack', name: 'Yi Chou - Counter Attack（小提琴版）', shortName: 'Yi Chou - Counter Attack（小提琴版）', url: './audio/tracks/counter-attack.mp3', desc: '夜间轮播曲目' },
  { id: 'autumn_sky', name: 'ばんばんしー - 秋姉妹のなく顷に in the autumn sky', shortName: 'ばんばんしー - 秋姉妹のなく顷に in the autumn sky', url: './audio/tracks/autumn-sky.mp3', desc: '夜间轮播曲目' },
  { id: 'blue_dragon', name: '澤野弘之 - Blue Dragon(piano&guitarver)', shortName: '澤野弘之 - Blue Dragon(piano&guitarver)', url: './audio/tracks/blue-dragon.mp3', desc: '夜间轮播曲目' }
]
export const BGM_TRACK_IDS = BGM_TRACKS.map(t => t.id)

export function bgmTrackDef(id) {
  return BGM_TRACKS.find(t => t.id === id) || BGM_TRACKS[0]
}

export const GAME_MODE_IDS = GAME_MODES.map(m => m.id)

export function gameModeDef(id) {
  return GAME_MODES.find(m => m.id === id) || GAME_MODES[0]
}

export const QUALITY_MODES = [
  { id: 'auto', name: '智能 60帧', desc: '智能稳帧 · 保留油画' },
  { id: 'ultra', name: '极致原画', desc: '2.0x 超清原画 · 不降级' },
  { id: 'eco', name: '极速畅玩', desc: '轻渲染高帧率' }
]
export const QUALITY_MODE_IDS = QUALITY_MODES.map(q => q.id)

export function qualityModeDef(id) {
  return QUALITY_MODES.find(q => q.id === id) || QUALITY_MODES[0]
}

// ---------------------------------------------------------------- residents & window states

export const CORE_RESIDENT_ROOMS = [102, 203, 205, 301, 304, 406]
export const CORE_RESIDENT_INDEXES = CORE_RESIDENT_ROOMS.map(indexForRoomId)

export const WINDOW_STATES = {
  DARK: 'dark',
  GLIMMER: 'glimmer',
  LIT: 'lit',
  STORY_BEACON: 'story_beacon',
  RESONANCE_PAIR: 'resonance_pair',
  // v4 minigame states
  TARGET_HINT: 'target_hint',     // bright golden cue during memory observe phase
  DECOY_BLUE: 'decoy_blue',       // blue-violet RGB gaming night-owl window or decoy flash
  SAFE_WARM: 'safe_warm',         // compliant study lamp (do not turn off in patrol_reflex)
  CORRECT_GREEN: 'correct_green', // confirmed accurate memory pick
  WRONG_AMBER: 'wrong_amber'      // gentle amber wobble when mistapped
}

export const ACTIONABLE_STATES = [
  WINDOW_STATES.GLIMMER,
  WINDOW_STATES.STORY_BEACON,
  WINDOW_STATES.RESONANCE_PAIR,
  WINDOW_STATES.DECOY_BLUE
]

/** @param {string} state */
export function isActionable(state) {
  return ACTIONABLE_STATES.includes(state)
}

// ---------------------------------------------------------------- tempo

/** @typedef {{ initialGlimmer: number, maxGlimmer: number, spawnIntervalMs: number, glimmerDurationMs: number, comboWindowMs: number }} TempoConfig */
/** @type {Record<'slow'|'normal'|'brisk', TempoConfig>} */
export const TEMPO_CONFIG = {
  slow: { initialGlimmer: 3, maxGlimmer: 5, spawnIntervalMs: 1100, glimmerDurationMs: 3800, comboWindowMs: 2400 },
  normal: { initialGlimmer: 4, maxGlimmer: 6, spawnIntervalMs: 850, glimmerDurationMs: 3200, comboWindowMs: 2100 },
  brisk: { initialGlimmer: 5, maxGlimmer: 8, spawnIntervalMs: 650, glimmerDurationMs: 2700, comboWindowMs: 1900 }
}

/** @param {string} tempo */
export function tempoConfig(tempo) {
  return TEMPO_CONFIG[/** @type {'slow'|'normal'|'brisk'} */ (tempo)] || TEMPO_CONFIG.normal
}

export const MIN_ACTIONABLE_GLIMMER = 2
export const GLIMMER_REFILL_MS = 200

// ---------------------------------------------------------------- mood tokens

export const MOOD_TOKENS = [
  { id: 'umbrella', name: '听雨的伞', hint: '偏安静，慢一点也没关系', icon: '☂', tempo: 'slow', palette: 'rainy_amber' },
  { id: 'earphones', name: '吹风的耳机', hint: '偏律动，喜欢连成一片', icon: '🎧', tempo: 'brisk', palette: 'warm_blue' },
  { id: 'quilt', name: '晒月亮的被子', hint: '偏温暖，晴夜的月光', icon: '🛏', tempo: 'normal', palette: 'clear_peach' },
  { id: 'lamp', name: '亮着的台灯', hint: '偏故事，想多看看窗后', icon: '💡', tempo: 'normal', palette: 'foggy_lilac' }
]
export const MOOD_TOKEN_IDS = MOOD_TOKENS.map(m => m.id)
export function moodToken(id) {
  return MOOD_TOKENS.find(m => m.id === id) || MOOD_TOKENS[3]
}

// ---------------------------------------------------------------- endings

export const ENDINGS = [
  {
    id: 'ENDING_C_STARGAZER',
    name: '屋顶的银河 · 天台特别篇',
    type: 'hidden',
    badge: '🌟',
    title: '天台追星人',
    palette: 'starry_gold',
    letterFromRoom: 406,
    clue: '三晚都点亮 406，并且陪那个等流星的少年等到过云开。'
  },
  {
    id: 'ENDING_D_HARMONY',
    name: '晚风大合唱 · 跨窗交响',
    type: 'hidden',
    badge: '🎵',
    title: '连光指挥家',
    palette: 'amber_score',
    letterFromRoom: 205,
    clue: '累计三次跨窗共鸣，并且把 205 的广播接进过别人的灯里。'
  },
  {
    id: 'ENDING_E_DAWN',
    name: '破晓第一缕光 · 晨曦全满',
    type: 'master',
    badge: '🌅',
    title: '破晓守夜人',
    palette: 'dawn_rose',
    letterFromRoom: 102,
    clue: '温暖值、火漆章、整栋全亮，三样都做到极致。'
  },
  {
    id: 'ENDING_A_WARMTH',
    name: '万家灯火 · 17号楼的春天',
    type: 'main',
    badge: '🏮',
    title: '温暖点灯人',
    palette: 'warm_amber',
    letterFromRoom: 203,
    clue: '三晚点亮超过五十四扇窗，并唤醒至少四位住户。'
  },
  {
    id: 'ENDING_B_COMPANION',
    name: '留一盏夜灯 · 温柔陪伴',
    type: 'main',
    badge: '🍵',
    title: '静夜倾听者',
    palette: 'lilac_mist',
    letterFromRoom: 304,
    clue: '做过三次微光抉择，并留在 304 或 301 的窗边。'
  },
  {
    id: 'ENDING_F_DRIFT',
    name: '未完的草稿 · 今晚好梦',
    type: 'default',
    badge: '🌙',
    title: '夜色漫步者',
    palette: 'moon_blue',
    letterFromRoom: 301,
    clue: '其余所有夜晚的保底收束，没有失败，也不需要赶。'
  }
]
export const ENDING_BY_ID = Object.fromEntries(ENDINGS.map(e => [e.id, e]))
export const ENDING_IDS = ENDINGS.map(e => e.id)
export function endingMeta(id) {
  return ENDING_BY_ID[id] || ENDING_BY_ID.ENDING_F_DRIFT
}

// ---------------------------------------------------------------- scoring & schedules

export const ALL_LIT_BONUS = 25
export const ENCORE_RESET_COUNT = 8
export const ENCORE_MIN_TIME_LEFT_S = 8
export const ENCORE_DELAY_MS = 1800
export const COMMISSION_BONUS = 12
export const COMBO_FREEZE_MS = 5000
export const CHOICE_AUTO_RESOLVE_MS = 20000
export const STORY_BEACON_GAIN = 8
export const RESONANCE_GAIN = 15
export const RESONANCE_COMBO_BONUS = 3
export const LIT_RETAP_GAIN = 2
export const DARK_TAP_GAIN = 1
export const DARK_TAP_WAKE_CHANCE = 0.35

export const STORY_BEACON_SCHEDULE = {
  0: [5, 34],
  1: [4, 24, 46],
  2: [4, 22, 44]
}
export const STORY_BEACON_LIT_FALLBACK = 7
export const RESONANCE_SCHEDULE = {
  0: [14, 38],
  1: [12, 34],
  2: [10, 32]
}
export const EVOLVE_AT_S = 45

export const COMMISSION_TYPES = [
  'lit_count', 'max_combo', 'drag_chain', 'resonance', 'story_choice', 'row_lit', 'all_lit', 'bond_rooms'
]

export const DEFAULT_COMMISSIONS = [
  [
    { id: 'lit_14', type: 'lit_count', target: 14, label: '点亮至少 14 扇窗' },
    { id: 'combo_6', type: 'max_combo', target: 6, label: '连成 6 次不断的光链' },
    { id: 'story_1', type: 'story_choice', target: 1, label: '回应一扇窗后的小事' }
  ],
  [
    { id: 'row_3', type: 'row_lit', floor: 3, target: 6, label: '把整排三楼都点亮' },
    { id: 'res_1', type: 'resonance', target: 1, label: '连一次跨窗星轨' },
    { id: 'combo_10', type: 'max_combo', target: 10, label: '连成 10 次光链' }
  ],
  [
    { id: 'lit_24', type: 'lit_count', target: 24, label: '让整栋 24 扇窗全亮' },
    { id: 'combo_15', type: 'max_combo', target: 15, label: '连成 15 次的灯海' },
    { id: 'bond_6', type: 'bond_rooms', target: 6, label: '见证六位住户的今晚' }
  ]
]

// ---------------------------------------------------------------- v4.0 Novel-Style Campus Codenames

const NOVEL_CODENAMES = [
  '沈清辞', '林栀夏', '陆星迟', '顾知南', '温景辞', '许念安',
  '谢听风', '池鱼晚', '苏予安', '季明澈', '程星眠', '林栖月',
  '周辞晏', '陈星遥', '顾清晏', '南风渡', '雪见茶', '晚舟眠',
  '白露眠', '叶听雪', '江暮白', '宋知微', '秦司南', '沈鹿鸣'
]

/**
 * Generate a novel-style campus codename (<= 8 chars) when the player skips naming.
 * @param {() => number} [rng]
 * @returns {string}
 */
export function generateCampusNickname(rng = Math.random) {
  const idx = Math.floor(rng() * NOVEL_CODENAMES.length) % NOVEL_CODENAMES.length
  return NOVEL_CODENAMES[Math.max(0, idx)].slice(0, 8)
}

/**
 * Adapt nightly commissions so every dorm (12 / 18 / 24 / 30 windows, 3-5 floors, 4-6 cols)
 * has 100% reachable win targets.
 * @param {Array<{ id: string, type: string, target: number, label: string, floor?: number }>} commissions
 * @param {string} dormId
 */
export function adaptCommissionsForDorm(commissions, dormId = 'university') {
  const dorm = dormDef(dormId)
  return (commissions || []).map(c => {
    const item = { ...c }
    if (item.type === 'lit_count' || item.type === 'all_lit') {
      const cap = Math.min(Math.max(1, Number(item.target) || 10), dorm.windowCount)
      if (item.target >= 20 || item.type === 'all_lit') {
        item.target = dorm.windowCount
        item.label = `让整栋 ${dorm.windowCount} 扇窗全亮`
      } else {
        item.target = Math.max(4, Math.min(cap, Math.round((item.target / 24) * dorm.windowCount)))
        item.label = `点亮至少 ${item.target} 扇窗`
      }
    } else if (item.type === 'row_lit') {
      const fl = Math.min(dorm.rows, Math.max(1, Number(item.floor) || 3))
      item.floor = fl
      item.target = dorm.cols
      item.label = `把整排${fl}楼(${dorm.cols}扇窗)都点亮`
    } else if (item.type === 'bond_rooms') {
      item.target = Math.min(3, Math.max(1, Number(item.target) || 3), dorm.coreRooms.length)
      item.label = `倾听并回应 ${item.target} 位住户`
    }
    return item
  })
}

/**
 * Guarantee both ends of a cross-window star resonance pair exist in the active dorm grid.
 * @param {{ rooms: number[], line: string }} pair
 * @param {string} dormId
 * @returns {{ rooms: [number, number], line: string }}
 */
export function adaptResonancePairForDorm(pair, dormId = 'university') {
  const dorm = dormDef(dormId)
  const validRooms = new Set(buildWindowIds(dorm.rows, dorm.cols).map(w => w.roomId))
  const rooms = Array.isArray(pair?.rooms) ? pair.rooms.map(Number) : []
  if (rooms.length === 2 && rooms[0] !== rooms[1] && validRooms.has(rooms[0]) && validRooms.has(rooms[1])) {
    return { rooms: [rooms[0], rooms[1]], line: String(pair.line || '') }
  }
  const core = dorm.coreRooms.filter(r => validRooms.has(r))
  const a = core[0] || 102
  const b = core[core.length - 1] || (dorm.rows * 100 + dorm.cols)
  return {
    rooms: [a, b === a ? 101 : b],
    line: String(pair?.line || `${a}室的微光顺着晚风接进了${b}室的窗台。`)
  }
}

/**
 * Determine NPC outfit key from current weather & season.
 * @param {string} weather
 * @param {string} season
 * @returns {'rain_gear'|'winter_puffer'|'fog_coat'|'autumn_knit'|'sunny_light'}
 */
export function outfitForEnv(weather, season) {
  if (weather === 'light_rain' || weather === 'rain') return 'rain_gear'
  if (weather === 'snow' || season === 'winter') return 'winter_puffer'
  if (weather === 'fog') return 'fog_coat'
  if (weather === 'wind' || season === 'autumn') return 'autumn_knit'
  return 'sunny_light'
}

/** Dedicated Main-Story illustration map (shared between client & Node backend). */
export const MAIN_STORY_ART_URLS = Object.freeze({
  102: './art/story_102_duty.webp?v=1',
  203: './art/story_203_easel.webp?v=1',
  205: './art/story_205_radio.webp?v=1',
  301: './art/story_301_hotpot.webp?v=1',
  304: './art/story_304_cat_study.webp?v=1',
  406: './art/story_406_geek.webp?v=1'
})

/**
 * Resolve dedicated Main-Story chapter art for a resident room.
 * @param {number} roomId
 * @returns {string}
 */
export function getMainStoryArtForRoom(roomId) {
  const r = Number(roomId) || 0
  if (MAIN_STORY_ART_URLS[r]) return MAIN_STORY_ART_URLS[r]
  const fallback = Object.values(MAIN_STORY_ART_URLS)
  return fallback[Math.abs(r) % fallback.length]
}
