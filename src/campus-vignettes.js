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
  win_304: './art/win_304_study.webp?v=1',
  win_406: './art/win_406_stars.webp?v=1',
  win_205: './art/win_205_radio.webp?v=1',
  win_301: './art/win_301_hotpot.webp?v=1',
  win_102: './art/win_102_duty.webp?v=1',
  win_203: './art/win_203_catlight.webp?v=1',
  win_facade: './art/win_facade_overview.webp?v=1',
  win_courtyard: './art/win_courtyard_lantern.webp?v=1'
})

const WINDOW_ART_ROTATION = [
  './art/win_304_study.webp?v=1',
  './art/win_406_stars.webp?v=1',
  './art/win_205_radio.webp?v=1',
  './art/win_301_hotpot.webp?v=1',
  './art/win_102_duty.webp?v=1',
  './art/win_203_catlight.webp?v=1',
  './art/win_facade_overview.webp?v=1',
  './art/win_courtyard_lantern.webp?v=1'
]

/**
 * Rich pool of refreshable winter-night dormitory window slice-of-life vignettes,
 * each paired with a cohesive light-wash hand-drawn window painting.
 */
export const WINDOW_VIGNETTE_POOL = [
  {
    id: 'w_304_a',
    roomId: 304,
    title: '304 室 · 书桌边的最后一页',
    artUrl: './art/win_304_study.webp?v=1',
    askMore: '窗里的她后来睡了吗？',
    text: '台灯调到了最柔的暖黄档。知夏把写满红批注的笔记本合上，窗台上的绿萝沾着一点水雾，杯里温牛奶还冒着细气——今晚决定十一点半准时熄灯，把明天的路留给睡饱后的自己。'
  },
  {
    id: 'w_304_b',
    roomId: 304,
    title: '304 室 · 窗玻璃上的白霜',
    artUrl: './art/win_304_study.webp?v=1',
    askMore: '桌边还留着什么字条吗？',
    text: '手指在起雾的玻璃上轻轻写了个「稳」字，又笑着擦掉。原来背不进去的时候不用硬撑，听两分钟屋檐落雪，呼吸就会慢慢松下来。'
  },
  {
    id: 'w_406_a',
    roomId: 406,
    title: '406 室 · 顶楼窗边的望远镜',
    artUrl: './art/win_406_stars.webp?v=1',
    askMore: '他今晚等到流星了吗？',
    text: '半推开的木窗放进一阵清冽雪风，星野把黄铜望远镜对准云隙里探头的冬夜星河。他说站在四楼往下望，楼下每一扇亮着的暖窗，其实都是落在地上的星星。'
  },
  {
    id: 'w_406_b',
    roomId: 406,
    title: '406 室 · 没写完的星图',
    artUrl: './art/win_406_stars.webp?v=1',
    askMore: '望远镜那边还有什么？',
    text: '天台风凉，他在纸边写下今晚十一点四十二分云层散开的时刻，顺手把暖水袋塞进怀里，决定看完这一颗猎户座亮星就乖乖盖被子。'
  },
  {
    id: 'w_205_a',
    roomId: 205,
    title: '205 室 · 零点前的晚安电波',
    artUrl: './art/win_205_radio.webp?v=1',
    askMore: '耳机里正放着什么声音？',
    text: '旧收音机旁亮着一盏小台灯，戴着耳机的身影靠在窗边闭目静听。细雪轻轻敲打窗外枯枝，电台里流淌着温柔的钢琴尾奏，陪整层楼慢慢放缓心跳。'
  },
  {
    id: 'w_205_b',
    roomId: 205,
    title: '205 室 · 悄悄调低的外放音量',
    artUrl: './art/win_205_radio.webp?v=1',
    askMore: '电台最后说了句什么？',
    text: '磁带转到最后一圈，轻声留下一句：「不管今天过得顺不顺心，现在都可以把手机扣在桌上了，祝你今夜好梦。」'
  },
  {
    id: 'w_301_a',
    roomId: 301,
    title: '301 室 · 雾气氤氲的夜宵窗',
    artUrl: './art/win_301_hotpot.webp?v=1',
    askMore: '他们还在聊什么呢？',
    text: '小彩灯垂在窗棂上方，两只热腾腾的瓷碗在桌间升起白雾。聊完明早的课、聊起各自的老家，笑着约定喝完这口热汤就一起关灯睡觉，不再通宵开黑。'
  },
  {
    id: 'w_301_b',
    roomId: 301,
    title: '301 室 · 玻璃上的暖黄水汽',
    artUrl: './art/win_301_hotpot.webp?v=1',
    askMore: '室友后来怎么说？',
    text: '外头雪下得正密，屋里却暖得像春天。临睡前阿满把洗净的瓷碗整齐倒扣在桌角，轻声说：「明天七点一起去抢食堂第一笼热包子吧。」'
  },
  {
    id: 'w_102_a',
    roomId: 102,
    title: '102 室 · 一楼值班室的留灯',
    artUrl: './art/win_102_duty.webp?v=1',
    askMore: '值班室桌上还放着什么？',
    text: '林阿姨刚巡完三楼，回屋泡了一壶热红枣茶，故意把窗边那盏灯塔小台灯留到最柔和的亮度——好让晚自习归来的孩子远远拐过街角，就知道家门口亮着灯。'
  },
  {
    id: 'w_102_b',
    roomId: 102,
    title: '102 室 · 翻开的晚归登记簿',
    artUrl: './art/win_102_duty.webp?v=1',
    askMore: '本子上写着什么呢？',
    text: '登记簿最后一页夹着一张干银杏叶，旁边是阿姨歪歪扭扭的叮嘱：「天冷路滑，晚归轻步，回来喝口热水早些睡。」'
  },
  {
    id: 'w_203_a',
    roomId: 203,
    title: '203 室 · 窗台上的星光与玄猫',
    artUrl: './art/win_203_catlight.webp?v=1',
    askMore: '小猫在看哪一扇窗？',
    text: '煤球踩着厚厚的窗沿积雪，轻轻抬起白爪去触那缕飘过砖墙的金色微光。203 的小禾隔着玻璃把它画进了速写本，心头的焦虑一下子被柔光化开了。'
  },
  {
    id: 'w_203_b',
    roomId: 203,
    title: '203 室 · 搁下的画笔与早睡约定',
    artUrl: './art/win_203_catlight.webp?v=1',
    askMore: '画纸上又添了什么？',
    text: '小禾把洗好的水彩笔斜插进玻璃瓶，给画纸边缘添了几点雪花。她说今晚不再通宵改稿了，清晨的光线才最适合上色。'
  },
  {
    id: 'w_facade_a',
    roomId: 0,
    title: '整面红砖楼 · 彼此照亮的窗火',
    artUrl: './art/win_facade_overview.webp?v=1',
    askMore: '楼里还有哪扇窗在亮着？',
    text: '有人在窗边伏案，有人在仰望冬星，有人戴着耳机听完一首老歌，有人端起热汤相视一笑——原本各自孤单的冬夜，被这一格格暖窗悄然连成了一片温和的灯海。'
  },
  {
    id: 'w_courtyard_a',
    roomId: 0,
    title: '庭院石灯 · 落雪里的归途',
    artUrl: './art/win_courtyard_lantern.webp?v=1',
    askMore: '庭院的风吹向哪儿了？',
    text: '石灯笼顶着一捧新雪，柔光漫过寂静的红砖院落。钟楼指针悄然走向零点，一盏盏熬夜的灯正温柔熄灭，替整座校园守住安稳的梦乡。'
  }
]

/**
 * Resolve a cohesive light-wash window artwork URL for any roomId or speakerId.
 * @param {number|string} [roomId]
 * @param {string} [speakerId]
 * @returns {string}
 */
export function getWindowArtForRoom(roomId, speakerId = '') {
  const r = Number(roomId) || 0
  if (r === 304 || speakerId === 'zhixia') return STATIC_VIGNETTE_URLS.win_304
  if (r === 406 || speakerId === 'xingye') return STATIC_VIGNETTE_URLS.win_406
  if (r === 205 || speakerId === 'ache') return STATIC_VIGNETTE_URLS.win_205
  if (r === 301 || speakerId === 'aman') return STATIC_VIGNETTE_URLS.win_301
  if (r === 102 || speakerId === 'aunt_lin' || speakerId === 'dean_zhou' || speakerId === 'uncle_wang') {
    return STATIC_VIGNETTE_URLS.win_102
  }
  if (r === 203 || speakerId === 'xiaohe') return STATIC_VIGNETTE_URLS.win_203
  const idx = Math.abs(r * 7 + speakerId.length * 3) % WINDOW_ART_ROTATION.length
  return WINDOW_ART_ROTATION[idx]
}

/**
 * Pick a refreshable window vignette for a clicked dormitory room.
 * @param {number} roomId
 * @param {number} [step=0]
 */
export function getWindowEventVignette(roomId, step = 0) {
  const r = Number(roomId) || 0
  const roomMatches = WINDOW_VIGNETTE_POOL.filter(v => v.roomId === r)
  if (roomMatches.length > 0 && step < roomMatches.length) {
    return roomMatches[step % roomMatches.length]
  }
  const baseIdx = Math.abs(r * 5 + step) % WINDOW_VIGNETTE_POOL.length
  const picked = WINDOW_VIGNETTE_POOL[baseIdx]
  if (r > 0 && picked.roomId !== r) {
    return {
      ...picked,
      title: `${r} 室 · ${picked.title.split(' · ').pop() || '冬夜窗影'}`
    }
  }
  return picked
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
