// Campus random events engine for v4.0 minigames.
//
// Events trigger periodically between or inside stages, pairing an expressive
// NPC bubble (dressed for the live weather/season) with a tangible gameplay
// modifier (shield heal, score multiplier, extra observe time, free hint, etc.).

export const RANDOM_EVENTS = [
  {
    id: 'evt_dean_inspect',
    title: '周副校突击陪巡',
    speakerId: 'dean_zhou',
    line: '「记性真稳！这轮本副校长给你加盖表扬章，得分 1.5 倍！」',
    effect: 'score_mult_1_5',
    badge: '得分 ×1.5'
  },
  {
    id: 'evt_aunt_tea',
    title: '程燃顺路带回热饮',
    speakerId: 'aman',
    line: '「刚跑完两公里从超市回来，顺手带了瓶热美式，护盾补满稳稳过关！」',
    effect: 'heal_shield',
    badge: '护盾 +1'
  },
  {
    id: 'evt_power_flicker',
    title: '老陆稳住老楼总闸',
    speakerId: 'uncle_wang',
    line: '「刚检修完总闸稳压！这关多留半秒看灯时间，看清楚再点！」',
    effect: 'extra_observe_ms',
    badge: '展示时间 +0.7s'
  },
  {
    id: 'evt_cat_window',
    title: '肥橘「招财」踩中窗台',
    speakerId: 'zhixia',
    line: '「喵~ 304 的招财突然跳上一扇目标窗台！这一户就不用你自己记啦。」',
    effect: 'auto_reveal_one',
    badge: '自动提示 1 窗'
  },
  {
    id: 'evt_meteor_wish',
    title: '406 陆星野代码一次 AC',
    speakerId: 'xingye',
    line: '「卡了半晚的图论题居然一次跑通全过！本关顺手蹭个 120 幸运分！」',
    effect: 'bonus_120',
    badge: '幸运 +120 分'
  },
  {
    id: 'evt_midnight_snack',
    title: '301 程燃熄灯前打卡',
    speakerId: 'aman',
    line: '「练完三组哑铃神清气爽，顺手给你把这层书桌的灯光稳住！」',
    effect: 'bonus_80',
    badge: '加练 +80 分'
  },
  {
    id: 'evt_radio_bgm',
    title: '205 江屿白电台调频接通',
    speakerId: 'ache',
    line: '「戴上耳机听这段晚安钢琴尾奏，连击加分更顺手。」',
    effect: 'combo_plus_2',
    badge: '连击 +2'
  },
  {
    id: 'evt_sketch_note',
    title: '203 姜晚棠速写本藏暗号',
    speakerId: 'xiaohe',
    line: '「我把刚才那扇窗的光影画在纸角了，多给你延长 5 秒思考时间。」',
    effect: 'extra_recall_sec',
    badge: '思考 +5s',
    worldFx: 'birds'
  },
  {
    id: 'evt_snow_birds',
    title: '檐下夜鸟衔来雪意',
    speakerId: 'xingye',
    line: '「一队夜鸟贴着雪线低飞掠过钟楼顶，羽翼扫亮了一排楼檐灯。」',
    effect: 'bonus_90',
    badge: '🕊️ 夜鸟 +90分',
    worldFx: 'birds'
  },
  {
    id: 'evt_bench_cat',
    title: '长椅三花踩雪凑热闹',
    speakerId: 'aunt_lin',
    line: '「楼前的小三花“糯米”溜达过来蹭你的裤脚，还帮你叼亮一盏小窗！」',
    effect: 'auto_reveal_one',
    badge: '🐾 亮1窗提示',
    worldFx: 'cat'
  }
]

/**
 * Pick a random campus event weighted slightly toward helpful ones when shields are low.
 * @param {number} shields
 * @param {() => number} [rng]
 */
export function pickRandomEvent(shields = 3, rng = Math.random) {
  if (shields <= 1 && rng() < 0.45) {
    return RANDOM_EVENTS[1] // Aunt Lin's hot tea heal
  }
  return RANDOM_EVENTS[Math.floor(rng() * RANDOM_EVENTS.length)]
}
