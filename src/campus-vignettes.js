/**
 * Cohesive Poster-Matched Light-Wash Winter Campus Vignettes (轻上色日系淡彩手绘风).
 *
 * Uses the exact dusty slate-indigo, muted snow-lavender, warm amber lamp glow,
 * wet-road reflection, and fine charcoal ink-line palette of the main bench couple poster
 * to paint bespoke winter-night keepsake illustrations for all 4 campus NPCs and 3 cats.
 *
 * Also cleanly supports overriding any id with an external raster artwork URL in the future.
 */

const VIGNETTE_CACHE = new Map()

/**
 * Bespoke AI-illustrated dusty slate-indigo watercolor light-wash keepsakes (轻上色淡彩手绘)
 * painted to match Jasper & Cynthia's bench poster palette 1-to-1.
 */
const STATIC_VIGNETTE_URLS = Object.freeze({
  mochi: './art/vignette_cat_mochi.webp?v=1',
  marmalade: './art/vignette_cat_marmalade.webp?v=1',
  sooty: './art/vignette_cat_sooty.webp?v=1',
  lab_researcher: './art/vignette_npc_lab.webp?v=1',
  grad_jobhunter: './art/vignette_npc_job.webp?v=1',
  yanzi_walker: './art/vignette_npc_yanzi.webp?v=1',
  sketch_senior: './art/vignette_npc_sketch.webp?v=1',
  win_coding: './art/win_dorm_coding.webp?v=2',
  win_408_math: './art/win_dorm_408_math.webp?v=2',
  win_fitness: './art/win_dorm_fitness.webp?v=2',
  win_english_bunk: './art/win_dorm_english_bunk.webp?v=2',
  win_study_night: './art/win_dorm_study_night.webp?v=2',
  win_balcony_break: './art/win_dorm_balcony_break.webp?v=2',
  win_bbq_feast: './art/win_dorm_bbq_feast.webp?v=1',
  win_squad_gaming: './art/win_dorm_squad_gaming.webp?v=1',
  win_poker_cards: './art/win_dorm_poker_cards.webp?v=1'
})

const WINDOW_ART_ROTATION = [
  './art/win_dorm_coding.webp?v=2',
  './art/win_dorm_408_math.webp?v=2',
  './art/win_dorm_fitness.webp?v=2',
  './art/win_dorm_english_bunk.webp?v=2',
  './art/win_dorm_study_night.webp?v=2',
  './art/win_dorm_balcony_break.webp?v=2',
  './art/win_dorm_bbq_feast.webp?v=1',
  './art/win_dorm_squad_gaming.webp?v=1',
  './art/win_dorm_poker_cards.webp?v=1'
]

/**
 * Nine authentic Chinese university dormitory winter-night scenes (three follow-up slices each),
 * spanning coding, 408/math study, English prep, fitness, balcony breaks, BBQ takeout feast, squad gaming, and poker cards.
 */
export const WINDOW_SCENE_THEMES = [
  {
    key: 'coding',
    artUrl: './art/win_dorm_coding.webp?v=2',
    items: [
      {
        id: 'w_coding_a',
        subtitle: '写到零点前的最后一行代码',
        askMore: '跑通测试之后他准备睡了吗？',
        text: '台灯把上床下桌的木桌面照得暖黄，笔记本屏幕上最后一个单元测试终于全绿通过。他把代码推上远程仓库，抿了一口晾温的白开水——今晚不再死磕新需求，明天早八前刚好够睡足七小时。'
      },
      {
        id: 'w_coding_b',
        subtitle: '合上电脑前的代码备忘',
        askMore: '桌角还压着什么便签？',
        text: '顺手把明早要改的两个边界条件记在桌面便签上，电脑合盖进入休眠。窗外阳台门透着细雪寒气，屋里这盏小台灯安静得正好。'
      },
      {
        id: 'w_coding_c',
        subtitle: '键盘停下之后的冬夜静谧',
        askMore: '他临睡前还会翻看桌面记事吗？',
        text: '室友打着哈欠从下铺路过，顺手把喝空的马克杯搁进塑料洗漱篮。关掉屏幕护眼灯的瞬间，瓷砖地面反射着一点阳台窗外落雪的微白。'
      }
    ]
  },
  {
    key: 'math_408',
    artUrl: './art/win_dorm_408_math.webp?v=2',
    items: [
      {
        id: 'w_408_a',
        subtitle: '高数真题与 408 的草稿纸',
        askMore: '便利贴上写着什么计划？',
        text: '夹灯照亮摊开的《数据结构》二叉树草图和写满积分推导的 A4 草稿纸。卡了半晚的操作系统 PV 同步题总算画清了状态流转，旁边银色保温杯正好喝见底——今晚的进度已经很稳了。'
      },
      {
        id: 'w_408_b',
        subtitle: '木书格旁贴着的三行明日清单',
        askMore: '他今晚大概几点爬上床？',
        text: '书架夹层上贴着一张小纸条：「明早背三十个高频词、刷两道树形 DP、下午四点下楼跑两圈」。合上 408 真题卷，明天继续一题一题慢慢啃。'
      },
      {
        id: 'w_408_c',
        subtitle: '写完第十张草稿纸的松弛感',
        askMore: '铅笔盒里又少了几支替芯？',
        text: '对面桌的兄弟刚好翻身扔过来半盒黑色中性笔芯：「别攒了，先去洗把热水脸。」他笑了笑把最后一道计组流水线题收进文件夹，起身伸了个大懒腰。'
      }
    ]
  },
  {
    key: 'fitness',
    artUrl: './art/win_dorm_fitness.webp?v=2',
    items: [
      {
        id: 'w_fit_a',
        subtitle: '熄灯前的过道哑铃加练',
        askMore: '练完这一组他们聊了些啥？',
        text: '写完一套数学卷子坐得腰酸，干脆在两排上床下桌中间的瓷砖过道铺开健身垫，拿起哑铃做了三组弯举与俯卧撑。斜靠在梯子旁的室友一边晃着摇摇杯一边帮数最后五下。'
      },
      {
        id: 'w_fit_b',
        subtitle: '轻放回墙角的哑铃与拉伸',
        askMore: '冲完澡是不是就能秒睡了？',
        text: '练完出了一层微汗，整个人反倒从一天盯屏幕的疲惫里松弛下来。把黑哑铃轻轻放回墙角免得吵到楼下，冲个热水澡刚好赶上熄灯躺平。'
      },
      {
        id: 'w_fit_c',
        subtitle: '靠着铁梯立下的早跑之约',
        askMore: '真能按时在清晨六点半起床吗？',
        text: '梯子旁的室友晃晃手里的蛋白粉摇摇杯乐道：「明儿下午没课去西操场跑十圈啊，跑完正好顺路打包三笼灌汤包回来。」两人碰了下拳头笑出声来。'
      }
    ]
  },
  {
    key: 'english_bunk',
    artUrl: './art/win_dorm_english_bunk.webp?v=2',
    items: [
      {
        id: 'w_eng_a',
        subtitle: '上铺夹灯下的考研英语单词',
        askMore: '明天早读打算怎么过这一单元？',
        text: '踩着灰色铁梯爬上铺，靠在厚被子上拧开暖黄小夹灯。耳机里循环着英语阅读长难句精讲，对照着平板里的生词本划掉最后二十个词——阳台玻璃外飘着细雪，上铺的角落却安静又踏实。'
      },
      {
        id: 'w_eng_b',
        subtitle: '护栏边亮着微光的单词书',
        askMore: '耳机摘下之后窗外有什么声音？',
        text: '顺手把今天总背错的几个熟词僻义标上荧光记号，摘下头戴耳机挂上梯柱。冷风从阳台门缝轻轻掠过，这一页背完就可以放心闭眼啦。'
      },
      {
        id: 'w_eng_c',
        subtitle: '裹紧被角留给明天的一张小标签',
        askMore: '他今晚还打算复盘一遍阅读吗？',
        text: '把蓝色金属护栏内侧的小台灯调暗一档，明天作文模板只需要顺两遍就够。被窝慢慢暖透上来，整间屋子只剩楼道偶有脚步走过的轻响。'
      }
    ]
  },
  {
    key: 'girl_study',
    artUrl: './art/win_dorm_study_night.webp?v=2',
    items: [
      {
        id: 'w_study_a',
        subtitle: '便利贴与英语阅读精翻',
        askMore: '书格上还压着哪本笔记？',
        text: '木书格贴着一排彩色便利贴，牛津高阶词典旁摊着写满长难句结构批注的英语真题本。她把今天整理好的高数错题抄进活页本，保温杯还冒着一丝温热水汽，决定到点就关灯护肤休息。'
      },
      {
        id: 'w_study_b',
        subtitle: '整理好桌面与明早的书包',
        askMore: '临睡前她还有点什么小习惯？',
        text: '她顺手把草稿纸叠整齐压进文具袋，路过阳台门旁的穿衣镜检查了一下明天早课要穿的厚针织外套——哪怕每天只啃透几道题，也算实打实往前走了一步。'
      },
      {
        id: 'w_study_c',
        subtitle: '合上词典前偷瞄一眼的雪夜窗户',
        askMore: '同屋姐妹刚刚聊起什么好玩的事？',
        text: '上铺传来室友轻轻翻身笑声，说昨天网购的加绒围巾明天就能进快递驿站。她把荧光笔帽咔哒盖严实，心里轻快得像提前闻到了春天的甜橙香。'
      }
    ]
  },
  {
    key: 'balcony_break',
    artUrl: './art/win_dorm_balcony_break.webp?v=2',
    items: [
      {
        id: 'w_balc_a',
        subtitle: '阳台玻璃门边的睡前透气',
        askMore: '关上门之前他们约了明天干啥？',
        text: '左桌电脑刚跑完实验脚本，墙角哑铃和水桶也收得整整齐齐。两个穿卫衣和羽绒服的室友推开半扇阳台门吹了口清冽冬风，看着外头飘雪和晾衣架上的厚外套相视一笑：「行了，今天不卷了，睡觉！」'
      },
      {
        id: 'w_balc_b',
        subtitle: '反锁防盗门前的最后一句叮嘱',
        askMore: '桌上的台灯什么时候熄掉？',
        text: '「明早七点半闹钟响了记得踢我床板一下，去二食堂抢现煎鸡蛋灌饼，吃完回来看计组流水线！」屋里大灯随之咔哒关上，只余下一屋踏实安睡。'
      },
      {
        id: 'w_balc_c',
        subtitle: '雪花落在阳台不锈钢晾杆的微响',
        askMore: '睡前谁最后顺手拉上了窗帘？',
        text: '外头路灯透过磨砂阳台门晕出淡淡一层橘黄，两人吸了最后一口清甜冷空气反手掩好门插销——忙碌一天最松一口气的时刻，大概就在这扇玻璃门边。'
      }
    ]
  },
  {
    key: 'bbq_feast',
    artUrl: './art/win_dorm_bbq_feast.webp?v=1',
    items: [
      {
        id: 'w_bbq_a',
        subtitle: '冬夜里的寝室烧烤外卖局',
        askMore: '锡纸盒掀开时最先抢光的是哪几串？',
        text: '折叠小方桌直接支在两排上床下桌中间的瓷砖过道，锡纸盒刚掀开就冒出热腾腾的孜然焦香。四个穿着卫衣和毛绒拖鞋的家伙举着冰可乐吸管杯碰在一起——哪怕门外正落着雪，屋里也快乐得像提前放了寒假。'
      },
      {
        id: 'w_bbq_b',
        subtitle: '谁把加辣烤鸡翅藏在了盒底',
        askMore: '碰完冰可乐杯之后大家又聊起了啥？',
        text: '「别动别动，那串多刷了特辣蒜蓉酱的掌中宝是我点的！」蓝塑料凳上的室友一边护着锡纸角一边笑出眼泪。卡了一天的报错与作业先放到一边，今晚的目标只有把烤茄子和掌中宝全数扫光。'
      },
      {
        id: 'w_bbq_c',
        subtitle: '吃饱喝足后顺口立下的毕业约定',
        askMore: '打包盒收拾干净后谁主动揽了倒垃圾？',
        text: '「以后就算真各奔东西去不同城市上班，哪天休年假也要约回来再搓一顿烧烤！」吸管搅着杯里咔哒响的冰块，四个人同时举杯应下来，满屋烧烤香气比暖气还滚烫。'
      }
    ]
  },
  {
    key: 'squad_gaming',
    artUrl: './art/win_dorm_squad_gaming.webp?v=1',
    items: [
      {
        id: 'w_gaming_a',
        subtitle: '深夜四排开黑的翻盘团战',
        askMore: '这一把打完大家还在嘴硬什么？',
        text: '戴耳麦的室友死死盯着屏幕键盘敲得飞起，旁边哥们干脆趴在蓝椅背上手指比划站位，对面木桌也同步拉满嗓门报点：「左翼包抄！奶妈跟紧！漂亮——这波一波推掉了！」桌角珍珠奶茶晃了半天都没顾上吸一口。'
      },
      {
        id: 'w_gaming_b',
        subtitle: '结算界面跳出胜利时的彼此甩锅',
        askMore: '嘴上喊着「最后一把」结果又点开了吗？',
        text: '屏幕炸开大大的胜利图标，几个人立刻歪过身子互相复盘拌嘴，笑得滚轮座椅在瓷砖地上咕噜打转，最后还是异口同声吼了一句：「趁手感烫再来一局赢了就睡，谁反悔谁明早替全场带热豆浆！」'
      },
      {
        id: 'w_gaming_c',
        subtitle: '摘下耳机才觉得热闹散得很温柔',
        askMore: '散场关机后还有谁赖着不想去刷牙？',
        text: '赢下「最后一把」退出房间时，四个桌面台灯依然亮在各自角落。其实大伙心里都明白，真正舍不得下线的从不是那点段位分，而是屋里随时喊一嗓子、立刻有三个人跟着接梗的热乎气。'
      }
    ]
  },
  {
    key: 'dorm_poker',
    artUrl: './art/win_dorm_poker_cards.webp?v=1',
    items: [
      {
        id: 'w_poker_a',
        subtitle: '熄灯前过道方桌上的扑克欢呼',
        askMore: '上一把输家到底有没有老实贴纸条？',
        text: '折叠小桌摆开两瓶冰红茶和半袋锅巴零食，靠右蓝塑料凳上的室友「啪」地把手里的王炸高高举过头顶，笑得眼睛眯成一条缝；对面捏着一把散牌的三个人同时捂脸笑骂，整间宿舍差点震动楼板。'
      },
      {
        id: 'w_poker_b',
        subtitle: '「最后两张牌别想跑出我的顺子！」',
        askMore: '洗完牌之后他们又换了什么新规则？',
        text: '「记住了啊，谁最后一个出完牌谁就承包明天楼下取快递！」桌面塑料吸管杯旁散着打过的扑克牌，被逼到绝境的庄家一边死死捂住手中仅剩的两张牌，一边嘴硬还想借着连对逆风翻盘。'
      },
      {
        id: 'w_poker_c',
        subtitle: '收牌进盒时仍意犹未尽的笑声',
        askMore: '明天晚上他们还约着接着续这一局吗？',
        text: '一连打了七八圈终于心满意足把牌沓整齐塞回纸盒，有人顺手拧开冰红茶灌了一大口：「今天算你们走运！明晚洗完澡继续摆桌，看我不连庄三把赢回来！」'
      }
    ]
  }
]

export const WINDOW_VIGNETTE_POOL = WINDOW_SCENE_THEMES.flatMap((theme, tIdx) =>
  theme.items.map(item => ({
    id: item.id,
    roomId: [302, 304, 301, 205, 203, 406, 105, 402, 504][tIdx] || 302,
    title: item.subtitle,
    artUrl: theme.artUrl,
    askMore: item.askMore,
    text: item.text
  }))
)

/**
 * Resolve a cohesive light-wash Chinese dormitory artwork URL for any roomId or speakerId.
 * @param {number|string} [roomId]
 * @param {string} [speakerId]
 * @returns {string}
 */
export function getWindowArtForRoom(roomId, speakerId = '') {
  const r = Number(roomId) || 0
  if (r === 304 || speakerId === 'zhixia') return STATIC_VIGNETTE_URLS.win_408_math
  if (r === 406 || r === 302 || speakerId === 'xingye') return STATIC_VIGNETTE_URLS.win_coding
  if (r === 205 || speakerId === 'ache') return STATIC_VIGNETTE_URLS.win_english_bunk
  if (r === 301 || speakerId === 'aman') return STATIC_VIGNETTE_URLS.win_fitness
  if (r === 203 || speakerId === 'xiaohe') return STATIC_VIGNETTE_URLS.win_study_night
  if (r === 102) return STATIC_VIGNETTE_URLS.win_balcony_break
  if (r === 105 || r === 206) return STATIC_VIGNETTE_URLS.win_bbq_feast
  if (r === 402 || r === 502) return STATIC_VIGNETTE_URLS.win_squad_gaming
  if (r === 305 || r === 504) return STATIC_VIGNETTE_URLS.win_poker_cards
  const idx = Math.abs(r * 7 + speakerId.length * 3) % WINDOW_ART_ROTATION.length
  return WINDOW_ART_ROTATION[idx]
}

/**
 * Pick a refreshable authentic Chinese dormitory slice-of-life vignette for a clicked `!` window.
 * @param {number} roomId
 * @param {number} [step=0]
 * @param {number|null} [themeIdxOverride]
 */
export function getWindowEventVignette(roomId, step = 0, themeIdxOverride = null) {
  const r = Number(roomId) || 0
  const roomDefaultIdx = {
    302: 0,
    406: 0,
    304: 1,
    301: 2,
    205: 3,
    203: 4,
    102: 5,
    105: 6,
    206: 6,
    402: 7,
    502: 7,
    305: 8,
    504: 8
  }[r]
  const themeIdx = (typeof themeIdxOverride === 'number' && themeIdxOverride >= 0)
    ? (themeIdxOverride % WINDOW_SCENE_THEMES.length)
    : (typeof roomDefaultIdx === 'number' ? roomDefaultIdx : (Math.abs(r * 5) % WINDOW_SCENE_THEMES.length))
  const theme = WINDOW_SCENE_THEMES[themeIdx]
  const slice = theme.items[Math.abs(step) % theme.items.length]
  const prefix = r > 0 ? `${r} 寝室 · ` : ''
  return {
    id: slice.id,
    roomId: r,
    themeKey: theme.key,
    themeIdx,
    title: `${prefix}${slice.subtitle}`,
    artUrl: theme.artUrl,
    askMore: slice.askMore,
    text: slice.text
  }
}

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Paint shared dusty slate-indigo winter night sky, subtle moon, drifting snow & wet road backdrop. */
function paintBackdrop(g, W, H, rand, { moonX = 0.28, moonY = 0.22, horizonY = 0.72, warmLampX = 0.26, warmLampY = 0.44, showMoon = true } = {}) {
  const sky = g.createLinearGradient(0, 0, 0, H * horizonY)
  sky.addColorStop(0, '#1c2030')
  sky.addColorStop(0.55, '#2b3044')
  sky.addColorStop(1, '#3d4258')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)

  // Soft smoky watercolor cloud washes
  for (let i = 0; i < 8; i++) {
    const cx = rand() * W
    const cy = rand() * H * 0.45
    const rx = 90 + rand() * 160
    const ry = 22 + rand() * 36
    const gr = g.createRadialGradient(cx, cy, 4, cx, cy, rx)
    gr.addColorStop(0, 'rgba(130,136,164,0.12)')
    gr.addColorStop(1, 'rgba(130,136,164,0)')
    g.save()
    g.translate(cx, cy)
    g.scale(1, ry / rx)
    g.fillStyle = gr
    g.beginPath()
    g.arc(0, 0, rx, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }

  // Luminous pale winter moon
  if (showMoon) {
    const mx = W * moonX
    const my = H * moonY
    const mh = g.createRadialGradient(mx, my, 4, mx, my, 92)
    mh.addColorStop(0, 'rgba(232,236,246,0.55)')
    mh.addColorStop(0.28, 'rgba(190,200,224,0.22)')
    mh.addColorStop(1, 'rgba(140,152,188,0)')
    g.fillStyle = mh
    g.beginPath()
    g.arc(mx, my, 92, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(236,238,244,0.92)'
    g.beginPath()
    g.arc(mx, my, 15, 0, Math.PI * 2)
    g.fill()
  }

  // Ground snow sidewalk + damp asphalt road
  const hy = H * horizonY
  const sideGrad = g.createLinearGradient(0, hy, 0, hy + 46)
  sideGrad.addColorStop(0, '#696e84')
  sideGrad.addColorStop(1, '#585d73')
  g.fillStyle = sideGrad
  g.fillRect(0, hy, W, 46)

  const roadGrad = g.createLinearGradient(0, hy + 44, 0, H)
  roadGrad.addColorStop(0, '#454a60')
  roadGrad.addColorStop(0.5, '#3b4055')
  roadGrad.addColorStop(1, '#2c3144')
  g.fillStyle = roadGrad
  g.fillRect(0, hy + 44, W, H - hy - 44)

  // Curb ink line + dusting of snow
  g.strokeStyle = 'rgba(38,38,52,0.72)'
  g.lineWidth = 1.6
  g.beginPath()
  g.moveTo(0, hy + 44)
  g.lineTo(W, hy + 44)
  g.stroke()

  // Warm wet-road reflection column beneath streetlamp
  if (warmLampX !== null) {
    const lx = W * warmLampX
    const ly = H * warmLampY
    const pool = g.createRadialGradient(lx, hy + 26, 6, lx, hy + 36, 125)
    pool.addColorStop(0, 'rgba(255,214,142,0.44)')
    pool.addColorStop(0.5, 'rgba(242,188,112,0.16)')
    pool.addColorStop(1, 'rgba(242,188,112,0)')
    g.fillStyle = pool
    g.beginPath()
    g.ellipse(lx, hy + 34, 125, 34, 0, 0, Math.PI * 2)
    g.fill()

    // Vertical shimmering streetlamp reflection on damp road
    for (let k = 0; k < 5; k++) {
      const rw = 26 - k * 3.5
      const ry0 = hy + 46 + k * 14
      g.fillStyle = `rgba(255, 212, 138, ${0.22 - k * 0.032})`
      g.fillRect(lx - rw * 0.5 + (rand() - 0.5) * 4, ry0, rw, 11)
    }

    // Soft volumetric Tyndall light cone from streetlamp
    const cone = g.createLinearGradient(lx, ly, lx, hy + 32)
    cone.addColorStop(0, 'rgba(255,222,158,0.28)')
    cone.addColorStop(0.65, 'rgba(255,208,136,0.10)')
    cone.addColorStop(1, 'rgba(255,204,132,0)')
    g.fillStyle = cone
    g.beginPath()
    g.moveTo(lx - 8, ly + 8)
    g.lineTo(lx + 8, ly + 8)
    g.lineTo(lx + 72, hy + 34)
    g.lineTo(lx - 72, hy + 34)
    g.closePath()
    g.fill()
  }
}

/** Paint distant poster-style brick dormitory facade with warm & cool multi-pane windows. */
function paintDormBackdrop(g, x0, y0, w, h, rows, cols, litSet) {
  g.fillStyle = '#3b3e50'
  g.fillRect(x0, y0, w, h)
  g.strokeStyle = 'rgba(34,34,46,0.72)'
  g.lineWidth = 1.6
  g.strokeRect(x0, y0, w, h)

  const cellW = w / cols
  const cellH = h / rows
  for (let r = 0; r < rows; r++) {
    const by = y0 + (r + 1) * cellH - 6
    // Balcony snow ledge
    g.fillStyle = '#585c70'
    g.fillRect(x0 - 2, by, w + 4, 6)
    g.fillStyle = 'rgba(182,184,198,0.72)'
    g.fillRect(x0 - 2, by - 2, w + 4, 2.5)
    for (let c = 0; c < cols; c++) {
      const wx = x0 + c * cellW + cellW * 0.22
      const wy = y0 + r * cellH + cellH * 0.16
      const ww = cellW * 0.56
      const wh = cellH * 0.58
      const lit = litSet.has(`${r}_${c}`)
      if (lit) {
        const wg = g.createRadialGradient(wx + ww * 0.5, wy + wh * 0.5, 2, wx + ww * 0.5, wy + wh * 0.5, ww * 0.9)
        wg.addColorStop(0, '#ffe4a2')
        wg.addColorStop(0.65, '#d29f64')
        wg.addColorStop(1, '#7a5842')
        g.fillStyle = wg
        g.fillRect(wx, wy, ww, wh)
        // Soft warm spill halo
        const hl = g.createRadialGradient(wx + ww * 0.5, wy + wh * 0.5, ww * 0.3, wx + ww * 0.5, wy + wh * 0.5, ww * 1.3)
        hl.addColorStop(0, 'rgba(255,214,140,0.22)')
        hl.addColorStop(1, 'rgba(255,214,140,0)')
        g.fillStyle = hl
        g.fillRect(wx - ww * 0.6, wy - wh * 0.5, ww * 2.2, wh * 2.0)
      } else {
        g.fillStyle = '#2d374e'
        g.fillRect(wx, wy, ww, wh)
      }
      g.strokeStyle = 'rgba(34,36,48,0.84)'
      g.lineWidth = 1.4
      g.strokeRect(wx, wy, ww, wh)
      g.beginPath()
      g.moveTo(wx + ww * 0.5, wy); g.lineTo(wx + ww * 0.5, wy + wh)
      g.moveTo(wx, wy + wh * 0.52); g.lineTo(wx + ww, wy + wh * 0.52)
      g.stroke()
    }
  }
}

/** Paint a poster-style soft snow-capped cloud tree silhouette. */
function paintSnowTree(g, cx, baseY, s = 1.0) {
  g.fillStyle = '#474046'
  g.strokeStyle = 'rgba(36,34,44,0.82)'
  g.lineWidth = 1.5
  g.beginPath()
  g.moveTo(cx - 5 * s, baseY)
  g.lineTo(cx - 3.5 * s, baseY - 54 * s)
  g.lineTo(cx + 3.5 * s, baseY - 54 * s)
  g.lineTo(cx + 5 * s, baseY)
  g.closePath()
  g.fill()
  g.stroke()

  const lobes = [
    [-22, -62, 24], [22, -60, 23], [0, -72, 28],
    [-16, -86, 22], [15, -84, 21], [0, -100, 20]
  ]
  for (const [ox, oy, r] of lobes) {
    const x = cx + ox * s
    const y = baseY + oy * s
    const rad = r * s
    const lg = g.createLinearGradient(x, y - rad, x, y + rad)
    lg.addColorStop(0, '#b9becf')
    lg.addColorStop(0.45, '#727990')
    lg.addColorStop(1, '#484f65')
    g.fillStyle = lg
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = 'rgba(38,40,54,0.58)'
    g.lineWidth = 1.3
    g.stroke()
  }
}

/** Paint classic campus wrought-iron streetlamp. */
function paintStreetlamp(g, x, baseY, topY) {
  g.strokeStyle = '#2d3040'
  g.lineWidth = 4.2
  g.beginPath()
  g.moveTo(x, baseY)
  g.lineTo(x, topY + 12)
  g.stroke()
  g.fillStyle = '#2d3040'
  g.fillRect(x - 6, baseY - 12, 12, 12)
  // Warm glass lantern housing
  const glow = g.createRadialGradient(x, topY + 5, 2, x, topY + 5, 36)
  glow.addColorStop(0, 'rgba(255,238,186,0.92)')
  glow.addColorStop(0.35, 'rgba(255,204,126,0.34)')
  glow.addColorStop(1, 'rgba(255,196,118,0)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(x, topY + 5, 36, 0, Math.PI * 2)
  g.fill()

  g.fillStyle = '#ffe6a8'
  g.strokeStyle = '#2a2c3c'
  g.lineWidth = 1.5
  g.beginPath()
  g.moveTo(x - 7, topY)
  g.lineTo(x + 7, topY)
  g.lineTo(x + 5, topY + 13)
  g.lineTo(x - 5, topY + 13)
  g.closePath()
  g.fill()
  g.stroke()
  // Snow-dusted roof cap
  g.fillStyle = '#313446'
  g.beginPath()
  g.moveTo(x - 11, topY)
  g.lineTo(x, topY - 9)
  g.lineTo(x + 11, topY)
  g.closePath()
  g.fill()
  g.fillStyle = 'rgba(204,208,220,0.82)'
  g.beginPath()
  g.moveTo(x - 8, topY - 2)
  g.lineTo(x, topY - 9)
  g.lineTo(x + 8, topY - 2)
  g.closePath()
  g.fill()
}

/** Paint delicate falling snow motes & subtle watercolor paper grain overlay. */
function finishWatercolorPolish(g, W, H, rand, count = 95) {
  for (let i = 0; i < count; i++) {
    const sx = rand() * W
    const sy = rand() * H
    const r = rand() < 0.72 ? (0.8 + rand() * 1.2) : (2.0 + rand() * 1.8)
    const a = 0.25 + rand() * 0.55
    g.fillStyle = `rgba(232,235,244,${a.toFixed(2)})`
    g.beginPath()
    g.arc(sx, sy, r, 0, Math.PI * 2)
    g.fill()
  }
  // Subtle dreamy film vignette
  const vig = g.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, W * 0.68)
  vig.addColorStop(0, 'rgba(18,22,36,0)')
  vig.addColorStop(1, 'rgba(12,15,26,0.42)')
  g.fillStyle = vig
  g.fillRect(0, 0, W, H)
}

/** Draw an understated hand-inked anime winter student figure in light-wash style (no over-detailed face). */
function paintAnimeStudent(g, x, footY, opts) {
  const {
    coat = '#46546e', scarf = '#b8bcc8', pants = '#2a2e3e', hair = '#262430',
    female = false, hat = false, prop = 'folder', scale = 1.0, facing = 1
  } = opts
  g.save()
  g.translate(x, footY)
  g.scale(scale * facing, scale)

  // Soft ground shadow
  g.fillStyle = 'rgba(18,20,34,0.45)'
  g.beginPath()
  g.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2)
  g.fill()

  const ink = '#242330'
  g.strokeStyle = ink
  g.lineWidth = 1.8
  g.lineJoin = 'round'
  g.lineCap = 'round'

  // Legs & winter boots
  g.fillStyle = pants
  g.fillRect(-10, -48, 8, 42)
  g.fillRect(2, -48, 8, 42)
  g.strokeRect(-10, -48, 8, 42)
  g.strokeRect(2, -48, 8, 42)
  g.fillStyle = '#332b2d'
  g.beginPath()
  g.roundRect(-12, -12, 13, 12, 3)
  g.roundRect(1, -12, 14, 12, 3)
  g.fill()
  g.stroke()

  // Pleated winter skirt for female students
  if (female) {
    g.fillStyle = '#474c60'
    g.beginPath()
    g.moveTo(-14, -56)
    g.lineTo(14, -56)
    g.lineTo(19, -30)
    g.lineTo(-19, -30)
    g.closePath()
    g.fill()
    g.stroke()
  }

  // Winter overcoat
  g.fillStyle = coat
  g.beginPath()
  g.moveTo(-16, -104)
  g.quadraticCurveTo(0, -109, 16, -104)
  g.lineTo(20, female ? -44 : -42)
  g.lineTo(-20, female ? -44 : -42)
  g.closePath()
  g.fill()
  g.stroke()

  // Coat lapel & subtle vertical seam
  g.beginPath()
  g.moveTo(0, -94)
  g.lineTo(0, -44)
  g.stroke()

  // Backpack or slung portfolio
  if (prop === 'folder') {
    // White lab binder hugged to chest
    g.fillStyle = '#d8dce6'
    g.beginPath()
    g.roundRect(4, -92, 18, 25, 2)
    g.fill()
    g.stroke()
  } else if (prop === 'milktea') {
    // Warm milk-tea cup held in both hands with soft steam wisps
    g.fillStyle = '#ebd4b4'
    g.beginPath()
    g.moveTo(8, -82); g.lineTo(19, -82); g.lineTo(17, -68); g.lineTo(10, -68)
    g.closePath()
    g.fill()
    g.stroke()
    g.strokeStyle = 'rgba(235,238,248,0.55)'
    g.lineWidth = 1.4
    g.beginPath()
    g.moveTo(13, -86); g.quadraticCurveTo(10, -94, 15, -100)
    g.moveTo(17, -87); g.quadraticCurveTo(20, -95, 16, -102)
    g.stroke()
    g.strokeStyle = ink; g.lineWidth = 1.8
  } else if (prop === 'phone') {
    // Soft glowing phone screen lighting face subtly
    const ph = g.createRadialGradient(18, -86, 2, 18, -86, 28)
    ph.addColorStop(0, 'rgba(180,214,255,0.45)')
    ph.addColorStop(1, 'rgba(140,180,255,0)')
    g.fillStyle = ph
    g.beginPath()
    g.arc(18, -86, 28, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#cfe4ff'
    g.fillRect(15, -90, 6, 10)
    g.strokeRect(15, -90, 6, 10)
  } else if (prop === 'sketchbook') {
    // Wooden art portfolio board tucked under arm
    g.fillStyle = '#9e7d62'
    g.beginPath()
    g.roundRect(-24, -94, 24, 34, 2)
    g.fill()
    g.stroke()
    g.fillStyle = '#e5ded2'
    g.fillRect(-20, -90, 16, 26)
  }

  // Cozy knitted scarf wrapped around neck + swaying tail
  g.fillStyle = scarf
  g.beginPath()
  g.roundRect(-14, -110, 28, 14, 6)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(-6, -98); g.quadraticCurveTo(-12, -80, -16, -68)
  g.lineTo(-6, -66); g.quadraticCurveTo(-1, -78, 3, -96)
  g.closePath()
  g.fill()
  g.stroke()

  // Head + understated anime hair & soft profile
  g.fillStyle = '#ead9cd'
  g.beginPath()
  g.arc(1, -124, 13.5, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // Minimal serene closed/soft gaze eye hint (intentionally poetic, not over-detailed)
  g.strokeStyle = '#332f3d'
  g.lineWidth = 1.4
  g.beginPath()
  g.moveTo(4, -124); g.quadraticCurveTo(7.5, -122.5, 10, -124)
  g.stroke()

  // Hair silhouette
  g.fillStyle = hair
  g.strokeStyle = ink
  g.lineWidth = 1.6
  if (female) {
    g.beginPath()
    g.arc(0, -126, 14.8, Math.PI * 0.92, Math.PI * 2.15)
    g.lineTo(10, -112)
    g.quadraticCurveTo(-2, -120, -8, -112)
    g.lineTo(-14, -92)
    g.quadraticCurveTo(-18, -108, -14.5, -125)
    g.closePath()
    g.fill()
    g.stroke()
  } else {
    g.beginPath()
    g.arc(0, -127, 14.8, Math.PI * 0.88, Math.PI * 2.12)
    g.lineTo(13, -121); g.lineTo(6, -123); g.lineTo(1, -119); g.lineTo(-5, -123); g.lineTo(-13, -118)
    g.closePath()
    g.fill()
    g.stroke()
  }

  if (hat) {
    g.fillStyle = '#6c7a94'
    g.beginPath()
    g.arc(0, -132, 14.5, Math.PI, Math.PI * 2)
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = '#8b99b2'
    g.beginPath()
    g.arc(0, -147, 4, 0, Math.PI * 2)
    g.fill()
    g.stroke()
  }

  // Winter breath vapor puff
  const br = g.createRadialGradient(22, -121, 1, 26, -124, 16)
  br.addColorStop(0, 'rgba(232,238,248,0.42)')
  br.addColorStop(1, 'rgba(232,238,248,0)')
  g.fillStyle = br
  g.beginPath()
  g.arc(24, -123, 16, 0, Math.PI * 2)
  g.fill()

  g.restore()
}

/** Paint a cozy hand-inked winter campus cat matching the dusty light-wash style. */
function paintAnimeCat(g, x, footY, kind, scale = 1.0) {
  g.save()
  g.translate(x, footY)
  g.scale(scale, scale)

  g.fillStyle = 'rgba(18,20,34,0.42)'
  g.beginPath()
  g.ellipse(0, 2, 28, 8, 0, 0, Math.PI * 2)
  g.fill()

  const ink = '#282634'
  g.strokeStyle = ink
  g.lineWidth = 2.0
  g.lineJoin = 'round'
  g.lineCap = 'round'

  const baseCol = kind === 'marmalade' ? '#d99a5c' : kind === 'sooty' ? '#323442' : '#ebe4d8'
  const patchA = kind === 'marmalade' ? '#b86c34' : kind === 'sooty' ? '#252734' : '#d68244'
  const patchB = kind === 'marmalade' ? '#f4e6d2' : kind === 'sooty' ? '#e6e4ec' : '#3d3944'

  // Curled fluffy tail
  g.strokeStyle = kind === 'mochi' ? '#3d3944' : baseCol
  g.lineWidth = 8.5
  g.beginPath()
  g.moveTo(16, -8)
  g.quadraticCurveTo(40, -10, 34, -34)
  g.stroke()
  g.strokeStyle = ink
  g.lineWidth = 1.8
  g.beginPath()
  g.moveTo(18, -12)
  g.quadraticCurveTo(44, -14, 38, -36)
  g.stroke()

  // Plump seated body
  g.fillStyle = baseCol
  g.beginPath()
  g.ellipse(0, -24, 23, 25, 0, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // Markings
  if (kind === 'mochi') {
    g.fillStyle = patchA
    g.beginPath(); g.arc(-11, -28, 11, 0, Math.PI * 2); g.fill()
    g.fillStyle = patchB
    g.beginPath(); g.arc(11, -22, 10, 0, Math.PI * 2); g.fill()
  } else if (kind === 'marmalade') {
    g.fillStyle = patchB
    g.beginPath(); g.ellipse(0, -18, 12, 14, 0, 0, Math.PI * 2); g.fill()
  } else if (kind === 'sooty') {
    g.fillStyle = patchB
    g.beginPath(); g.ellipse(-9, -3, 6, 4.5, 0, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.ellipse(9, -3, 6, 4.5, 0, 0, Math.PI * 2); g.fill()
  }

  // Scarf / collar ribbon
  g.fillStyle = kind === 'mochi' ? '#b85058' : kind === 'marmalade' ? '#5886aa' : '#d6a456'
  g.beginPath()
  g.roundRect(-14, -44, 28, 7, 3)
  g.fill()
  g.stroke()
  g.fillStyle = '#f2cc6e'
  g.beginPath(); g.arc(0, -37, 3.6, 0, Math.PI * 2); g.fill(); g.stroke()

  // Round head + pointed ears
  g.fillStyle = baseCol
  g.beginPath()
  g.arc(0, -56, 17, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // Ears
  g.beginPath()
  g.moveTo(-14, -64); g.lineTo(-17, -81); g.lineTo(-4, -71); g.closePath()
  g.moveTo(14, -64); g.lineTo(17, -81); g.lineTo(4, -71); g.closePath()
  g.fillStyle = kind === 'mochi' ? patchA : baseCol
  g.fill()
  g.stroke()

  // Cozy closed / glowing eyes
  if (kind === 'sooty') {
    g.fillStyle = '#c8e69a'
    g.beginPath(); g.arc(-6, -57, 2.8, 0, Math.PI * 2); g.arc(6, -57, 2.8, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#181a24'
    g.beginPath(); g.arc(-6, -57, 1.3, 0, Math.PI * 2); g.arc(6, -57, 1.3, 0, Math.PI * 2); g.fill()
  } else {
    g.strokeStyle = '#302a36'
    g.lineWidth = 1.8
    g.beginPath()
    g.arc(-6, -56, 3.5, Math.PI * 1.1, Math.PI * 1.9)
    g.stroke()
    g.beginPath()
    g.arc(6, -56, 3.5, Math.PI * 1.1, Math.PI * 1.9)
    g.stroke()
  }
  // Tiny pink nose + whisker hints
  g.fillStyle = '#df989e'
  g.beginPath(); g.arc(0, -52, 2.0, 0, Math.PI * 2); g.fill()

  g.restore()
}

/**
 * Render (and cache) a cohesive 720x440 poster-style light-wash winter campus vignette data URL
 * for any strolling NPC (`lab_researcher`, `grad_jobhunter`, `yanzi_walker`, `sketch_senior`)
 * or campus cat (`mochi`, `marmalade`, `sooty`).
 * @param {string} id
 * @returns {string}
 */
export function getCampusVignetteDataUrl(id) {
  if (STATIC_VIGNETTE_URLS[id]) return STATIC_VIGNETTE_URLS[id]
  if (VIGNETTE_CACHE.has(id)) return VIGNETTE_CACHE.get(id)
  if (typeof document === 'undefined') return ''

  const W = 720
  const H = 440
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  if (!g) return ''

  const seeds = {
    lab_researcher: 101,
    grad_jobhunter: 202,
    yanzi_walker: 303,
    sketch_senior: 404,
    mochi: 505,
    marmalade: 606,
    sooty: 707
  }
  const rand = mulberry32(seeds[id] || 909)

  if (id === 'lab_researcher') {
    paintBackdrop(g, W, H, rand, { moonX: 0.24, moonY: 0.20, warmLampX: 0.34, warmLampY: 0.38 })
    paintDormBackdrop(g, 335, 36, 395, 286, 3, 4, new Set(['0_1', '1_2', '2_0', '2_3']))
    paintSnowTree(g, 148, H * 0.72, 1.05)
    paintStreetlamp(g, W * 0.34, H * 0.74, H * 0.38)
    paintAnimeStudent(g, W * 0.48, H * 0.78, { coat: '#3c4a64', scarf: '#a4b2c4', prop: 'folder', scale: 1.08, facing: 1 })
    finishWatercolorPolish(g, W, H, rand, 105)
  } else if (id === 'grad_jobhunter') {
    paintBackdrop(g, W, H, rand, { moonX: 0.76, moonY: 0.20, warmLampX: 0.66, warmLampY: 0.39 })
    paintDormBackdrop(g, -10, 38, 390, 284, 3, 4, new Set(['0_2', '1_1', '2_2', '2_3']))
    // Glowing dorm glass portico softly visible on left
    const dg = g.createLinearGradient(120, 240, 120, 320)
    dg.addColorStop(0, '#ffe3a4'); dg.addColorStop(1, '#d69d5c')
    g.fillStyle = dg; g.fillRect(118, 244, 112, 74)
    g.strokeStyle = '#2d2e3d'; g.lineWidth = 1.8; g.strokeRect(118, 244, 112, 74)
    paintSnowTree(g, 565, H * 0.72, 1.02)
    paintStreetlamp(g, W * 0.66, H * 0.74, H * 0.39)
    paintAnimeStudent(g, W * 0.52, H * 0.78, { coat: '#9c7c66', scarf: '#a4565a', female: true, prop: 'milktea', scale: 1.04, facing: -1 })
    finishWatercolorPolish(g, W, H, rand, 100)
  } else if (id === 'yanzi_walker') {
    paintBackdrop(g, W, H, rand, { moonX: 0.68, moonY: 0.22, warmLampX: 0.28, warmLampY: 0.40 })
    // Red-brick campus clocktower on left
    g.fillStyle = '#5a3d42'
    g.fillRect(82, 74, 112, 244)
    g.strokeStyle = '#2a2836'; g.lineWidth = 1.8; g.strokeRect(82, 74, 112, 244)
    g.fillStyle = '#474f66'
    g.beginPath(); g.moveTo(74, 74); g.lineTo(138, 18); g.lineTo(202, 74); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#e8e6e2'
    g.beginPath(); g.arc(138, 118, 20, 0, Math.PI * 2); g.fill(); g.stroke()
    g.strokeStyle = '#2a2a36'; g.beginPath(); g.moveTo(138, 118); g.lineTo(138, 105); g.moveTo(138, 118); g.lineTo(148, 122); g.stroke()
    paintSnowTree(g, 540, H * 0.72, 1.12)
    paintSnowTree(g, 625, H * 0.72, 0.88)
    paintStreetlamp(g, W * 0.28, H * 0.74, H * 0.40)
    paintAnimeStudent(g, W * 0.46, H * 0.78, { coat: '#4b5a74', scarf: '#cfa766', hat: true, prop: 'phone', scale: 1.06, facing: 1 })
    finishWatercolorPolish(g, W, H, rand, 110)
  } else if (id === 'sketch_senior') {
    paintBackdrop(g, W, H, rand, { moonX: 0.22, moonY: 0.20, warmLampX: 0.70, warmLampY: 0.40 })
    paintDormBackdrop(g, 370, 56, 360, 264, 3, 4, new Set(['0_0', '1_2', '2_1']))
    // Hexagonal snow-topped gazebo on left
    g.fillStyle = '#4f556b'; g.strokeStyle = '#282a38'; g.lineWidth = 1.6
    g.beginPath(); g.moveTo(64, 210); g.lineTo(148, 168); g.lineTo(232, 210); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = 'rgba(202,206,218,0.82)'
    g.beginPath(); g.moveTo(74, 206); g.lineTo(148, 168); g.lineTo(222, 206); g.closePath(); g.fill()
    g.strokeStyle = '#483b3c'; g.lineWidth = 4
    g.beginPath(); g.moveTo(86, 210); g.lineTo(86, 316); g.moveTo(210, 210); g.lineTo(210, 316); g.stroke()
    paintSnowTree(g, 290, H * 0.72, 0.96)
    paintStreetlamp(g, W * 0.70, H * 0.74, H * 0.40)
    paintAnimeStudent(g, W * 0.56, H * 0.78, { coat: '#63718e', scarf: '#cc8278', female: true, prop: 'sketchbook', scale: 1.05, facing: -1 })
    finishWatercolorPolish(g, W, H, rand, 100)
  } else if (id === 'mochi') {
    paintBackdrop(g, W, H, rand, { moonX: 0.20, moonY: 0.20, horizonY: 0.74, warmLampX: 0.50, warmLampY: 0.44, showMoon: false })
    paintDormBackdrop(g, 0, -20, W, 346, 3, 5, new Set(['1_1', '1_3', '2_2']))
    // Warm glowing glass entrance doors framing Mochi on the snowy front steps!
    const dg = g.createLinearGradient(255, 178, 255, 326)
    dg.addColorStop(0, '#ffeaad'); dg.addColorStop(0.65, '#e8b36d'); dg.addColorStop(1, '#c4864b')
    g.fillStyle = dg; g.fillRect(255, 178, 210, 148)
    g.strokeStyle = '#2d2d3e'; g.lineWidth = 2.2; g.strokeRect(255, 178, 210, 148)
    g.beginPath(); g.moveTo(360, 178); g.lineTo(360, 326); g.moveTo(255, 252); g.lineTo(465, 252); g.stroke()
    // Snow-topped entrance portico roof
    g.fillStyle = '#4c5166'; g.fillRect(236, 166, 248, 14); g.strokeRect(236, 166, 248, 14)
    g.fillStyle = 'rgba(202,206,218,0.88)'; g.fillRect(236, 160, 248, 7)
    paintAnimeCat(g, W * 0.50, H * 0.80, 'mochi', 1.32)
    finishWatercolorPolish(g, W, H, rand, 85)
  } else if (id === 'marmalade') {
    // Rooftop stargazing orange cat watching the glowing winter full moon!
    paintBackdrop(g, W, H, rand, { moonX: 0.34, moonY: 0.26, horizonY: 0.78, warmLampX: null, showMoon: true })
    // Distant silhouetted winter hills & twinkling campus windows far below
    g.fillStyle = '#23283c'
    g.beginPath(); g.moveTo(0, 315); g.quadraticCurveTo(180, 250, 390, 295); g.quadraticCurveTo(560, 255, W, 305); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill()
    // Snow-blanketed rooftop parapet ledge
    g.fillStyle = '#474c62'; g.fillRect(0, 336, W, 110)
    g.fillStyle = '#cfd4e4'; g.fillRect(0, 326, W, 12)
    g.strokeStyle = '#282a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 338); g.lineTo(W, 338); g.stroke()
    // Cozy rooftop umbrella silhouette on right
    g.strokeStyle = '#333446'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(575, 328); g.lineTo(575, 198); g.stroke()
    g.fillStyle = '#7e6268'; g.beginPath(); g.moveTo(492, 224); g.lineTo(575, 192); g.lineTo(658, 224); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = 'rgba(206,210,222,0.75)'; g.beginPath(); g.moveTo(506, 218); g.lineTo(575, 192); g.lineTo(644, 218); g.closePath(); g.fill()
    paintAnimeCat(g, W * 0.44, 330, 'marmalade', 1.38)
    finishWatercolorPolish(g, W, H, rand, 120)
  } else {
    // Sooty black cat resting on the moonlit arched wooden bridge beside warm bridge lantern!
    paintBackdrop(g, W, H, rand, { moonX: 0.72, moonY: 0.22, horizonY: 0.68, warmLampX: 0.30, warmLampY: 0.48 })
    // Shimmering pond water beneath bridge
    const pw = g.createLinearGradient(0, 290, 0, H)
    pw.addColorStop(0, '#2a364e'); pw.addColorStop(1, '#1d263a')
    g.fillStyle = pw; g.fillRect(0, 290, W, H - 290)
    paintSnowTree(g, 560, 296, 1.05)
    // Arched wooden campus bridge railings
    g.strokeStyle = '#3d3338'; g.lineWidth = 6
    g.beginPath(); g.moveTo(40, 354); g.quadraticCurveTo(360, 272, 680, 354); g.stroke()
    g.fillStyle = '#574644'; g.fillRect(0, 330, W, 38)
    g.fillStyle = 'rgba(204,208,220,0.78)'; g.fillRect(0, 325, W, 6)
    paintStreetlamp(g, W * 0.30, 332, H * 0.48)
    paintAnimeCat(g, W * 0.50, 330, 'sooty', 1.32)
    finishWatercolorPolish(g, W, H, rand, 95)
  }

  const url = canvas.toDataURL('image/webp', 0.90)
  VIGNETTE_CACHE.set(id, url)
  return url
}
