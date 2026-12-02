// All DOM overlays for《今晚，亮一盏灯 · 3D校园夜巡物语》v4.0.
//
// Two rules keep the frame rate honest:
//   1. tick() compares against the last written value before touching the DOM.
//   2. progress bars animate cleanly via transform: scaleX().

import { paintIcons } from './icons.js'
import { fetchLeaderboardWithRank } from './records.js'
import {
  ART_STYLES,
  BGM_TRACKS,
  CAMERA_VIEWS,
  DORM_TYPES,
  ENDINGS,
  GAME_MODES,
  MOOD_TOKENS,
  QUALITY_MODES,
  SEASONS,
  WEATHER_CATALOG,
  WINDOW_STATES,
  bgmTrackDef,
  buildWindowIds,
  dormDef,
  gameModeDef,
  generateCampusNickname,
  outfitForEnv,
  qualityModeDef,
  seasonDef
} from '../shared/constants.js'
import { NPC_CATALOG, OUTFIT_LABELS, ROOM_TO_SPEAKER, renderNpcPortraitImg } from './npc-portraits.js'
import { renderCatPortraitSvg } from './campus-critters.js'
import { getCampusVignetteDataUrl, getEncounterArt, getMainStoryArtForRoom } from './campus-vignettes.js'
import {
  LIFE_ENDINGS,
  bondLabel,
  buildEndingStorybook,
  endingGallery,
  endingScript,
  resolveLifeEnding
} from './narrative-graph.js'
import { ReplayPlayer } from './replay.js'
import { MODE_MAX_STAGE, evaluateRunTier, formatStageMilestone } from '../shared/ranks.js'
import { MusicDial, mountIcpFooter } from './music-dial.js'

const qs = (root, sel) => root.querySelector(sel)
const qsa = (root, sel) => root.querySelectorAll(sel)

const esc = s => String(s === null || s === undefined ? '' : s).replace(/[<>&"]/g, m => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[m]))

const backBtnHtml = (act = 'back', label = '返回', aria = '返回上一级页面') =>
  `<button type="button" class="ui-back-btn" data-act="${act}" aria-label="${aria}">` +
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>' +
    `<span>${esc(label)}</span>` +
  '</button>'

const MOOD_ICONS = ['umbrella', 'headphones', 'quilt', 'bulb']

/** Map 0..1 moonlight level onto poetic nocturnal comfort tier labels. @param {number} level */
function moonlightLabel(level) {
  const v = Math.max(0, Math.min(1, Number.isFinite(Number(level)) ? Number(level) : 0.5))
  if (v <= 0.25) return '深邃静夜'
  if (v <= 0.60) return '温柔月色'
  if (v <= 0.85) return '皎洁朗月'
  return '满月清辉'
}

/** Build reusable Moonlight Luminance range slider block. @param {number} level @param {boolean} [compact] */
function moonlightSliderHtml(level, compact = false) {
  const v = Math.max(0, Math.min(1, Number.isFinite(Number(level)) ? Number(level) : 0.5))
  const pct = Math.round(v * 100)
  return (
    '<div class="moon-control' + (compact ? ' compact' : '') + '">' +
      '<div class="moon-ctrl-head">' +
        '<span class="moon-ctrl-title"><svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M13.5 11.2A5.8 5.8 0 0 1 6.8 4.5a5.8 5.8 0 1 0 6.7 6.7z"/></svg>月光明暗</span>' +
        '<span class="moon-ctrl-val" data-moonlabel>' + esc(moonlightLabel(v)) + ' · ' + pct + '%</span>' +
      '</div>' +
      '<input type="range" class="moon-range" data-moonrange min="0" max="100" step="1" value="' + pct + '" aria-label="调节月光明暗度" />' +
      '<div class="moon-presets">' +
        '<button type="button" class="moon-preset-btn' + (pct <= 25 ? ' on' : '') + '" data-moonpreset="0.12">深邃静夜</button>' +
        '<button type="button" class="moon-preset-btn' + (pct > 25 && pct <= 65 ? ' on' : '') + '" data-moonpreset="0.50">温柔月色</button>' +
        '<button type="button" class="moon-preset-btn' + (pct > 65 ? ' on' : '') + '" data-moonpreset="0.88">皎洁朗月</button>' +
      '</div>' +
    '</div>'
  )
}

/** Bespoke warm-lantern line-art SVG emblems for the 5 gameplay modes. */
const MODE_ICON_SVG = {
  memory_sequence: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="13" width="5" height="8" rx="1.2"/><rect x="9.5" y="8" width="5" height="13" rx="1.2"/><rect x="16" y="4" width="5" height="17" rx="1.2"/><circle cx="18.5" cy="2.2" r="1" fill="currentColor" stroke="none"/></svg>',
  memory_snapshot: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><rect x="8" y="8" width="8" height="8" rx="1.5"/><path d="M12 8v8M8 12h8"/></svg>',
  patrol_reflex: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 9-11h-6l0-7z"/></svg>',
  lights_out_puzzle: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9.5" y="3" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="currentColor" fill-opacity="0.28"/><rect x="9.5" y="16" width="5" height="5" rx="1"/><rect x="3" y="9.5" width="5" height="5" rx="1"/><rect x="16" y="9.5" width="5" height="5" rx="1"/></svg>',
  star_sweep: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17.5H6.5A2.5 2.5 0 0 1 4 18V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17.5h5.5A2.5 2.5 0 0 0 20 18V5.5z"/><circle cx="16" cy="8.5" r="1.4" fill="currentColor" stroke="none"/></svg>'
}

const MODE_SHORT_TAB = {
  memory_sequence: '依次',
  memory_snapshot: '快照',
  patrol_reflex: '查寝',
  lights_out_puzzle: '熄灯',
  star_sweep: '剧情'
}

const MODE_STAGE_META = {
  memory_sequence: '12关 + ∞',
  memory_snapshot: '12关 + ∞',
  patrol_reflex: '45秒冲刺',
  lights_out_puzzle: '12关 + ∞',
  star_sweep: '三夜终章'
}

const normalizeStoryNames = s => String(s || '')
  .replace(/林阿姨/g, '晴姨')
  .replace(/周副校长/g, '周砚辞')
  .replace(/王师傅/g, '老陆')
  .replace(/小禾/g, '姜晚棠')
  .replace(/阿澈/g, '江屿白')
  .replace(/阿满/g, '程燃')

export class UI {
  /** @param {HTMLElement} root */
  constructor(root) {
    this.root = root
    this.el = document.createElement('div')
    this.el.id = 'ui'
    root.appendChild(this.el)
    this.fx = document.getElementById('fx')
    this._cur = null
    this._coachEl = null
    this._dirty = { sec: -1, warmth: -1, combo: -1, lit: -1 }
    this._onStart = null
    /** @type {any} */ this._choiceTimer = 0
    /** @type {any} */ this._toastTimer = 0
    /** @type {any} */ this._dlgTimer = 0

    this.tagsEl = document.getElementById('tags')
    if (!this.tagsEl) {
      this.tagsEl = document.createElement('div')
      this.tagsEl.id = 'tags'
      root.appendChild(this.tagsEl)
    }
    this.ambientEl = document.getElementById('ambient-bubbles')
    if (!this.ambientEl) {
      this.ambientEl = document.createElement('div')
      this.ambientEl.id = 'ambient-bubbles'
      root.appendChild(this.ambientEl)
    }
    /** @type {Map<string, HTMLElement>} */ this._ambientNodes = new Map()
    this._tutOverlayEl = null
    this._tutGestureRaf = 0
    this._tutSvgKey = ''
    /** @type {Element|null} */ this._tutHandEl = null
    /** @type {Array<HTMLElement>} */ this._tagPool = []
    /** @type {any} */ this._hintBubbleTimer = 0
    /** @type {((e: Event) => void) | null} */ this._hintBubbleDismiss = null
    /** @type {ReplayPlayer|null} */ this._replayPlayer = null
    this._lastTierCode = ''
    this._hubPanelOpen = false
    this._encounterTimer = null
    /** @type {(() => void) | null} */ this._sbCleanup = null
    this.musicDial = new MusicDial(root)
    this.icpFooter = mountIcpFooter(root)
  }

  /** @param {any} handlers */
  bindMusicDial(handlers) {
    if (this.musicDial) this.musicDial.bindHandlers(handlers)
  }

  /** @param {boolean} [force] */
  maybeStartMusicCoach(force = false) {
    return this.musicDial ? this.musicDial.startCoach(force) : false
  }

  hideMusicCoach() {
    if (this.musicDial) this.musicDial.hideCoach()
  }

  replayMusicCoach() {
    return this.musicDial ? this.musicDial.startCoach(true) : false
  }

  _layer() {
    document.body.classList.remove('couple-poster-open')
    if (this._sbCleanup) { this._sbCleanup(); this._sbCleanup = null }
    for (const n of qsa(this.el, '.screen')) n.remove()
    this.hideCoach()
    this.hideHintBubble()
    this.hideMusicCoach()
    const d = document.createElement('div')
    d.className = 'screen'
    this.el.appendChild(d)
    this._cur = d
    return d
  }

  hideAll() {
    document.body.classList.remove('couple-poster-open')
    if (this._sbCleanup) { this._sbCleanup(); this._sbCleanup = null }
    clearTimeout(this._dlgTimer)
    clearTimeout(this._toastTimer)
    for (const n of qsa(this.el, '.screen')) n.remove()
    this.hideChoice()
    this.hidePause()
    this.hideCoach()
    this.hideTutorialOverlay()
    this.hideHintBubble()
    this.hideMusicCoach()
    this.clearWindowTags()
    this.clearAmbientBubbles()
    this.hideCatFocusBar()
    this.hideCrisisPrompt(true)
    this.hideEncounterDock()
    this.stopReplay()
    this._cur = null
    this.el.innerHTML = ''
    for (const id of ['hud', 'hud-v4', 'hub', 'dialogue-box', 'hv4-bottom', 'toast', 'tut-overlay', 'hint-bubble', 'crisis-card', 'replay-dock', 'lo-guide-modal']) {
      const node = document.getElementById(id)
      if (node) node.remove()
    }
    this.hudEl = null
    this._hv4 = null
    this._nightTierEl = null
    this._comboBarEl = null
    this._comboDecayEl = null
    this._timeEl = null
    this._dirty = { sec: -1, warmth: -1, combo: -1, lit: -1 }
  }

  // -------------------------------------------------------------- loading

  showLoading(text) {
    if (this._cur && this._cur.querySelector('.spin')) {
      const h2 = qs(this._cur, 'h2')
      if (h2) { h2.textContent = text || '正在点亮校园星夜'; return }
    }
    this.hideAll()
    const s = this._layer()
    s.innerHTML = '<div class="panel glass small"><div class="spin"></div><h2 class="h2">' + esc(text || '正在点亮校园星夜') + '</h2><p class="lede center">载入建筑与光影…</p></div>'
    paintIcons(s)
  }

  // ---------------------------------------------------------------- title

  /**
   * @param {{ records: any, whispers: any[], stats: any, keyStatus: any, aiSource?: string,
   *   moonlight?: number, onMoonlight?: (v: number) => void, nickname: string,
   *   bgmState?: any, onBgmSelect?: Function, onBgmUpload?: Function, onMute?: Function,
   *   onEnterCampus?: Function, onStart: Function, onCollection: Function, onLeaderboard: Function,
   *   onWhisperWall: Function, onKeyConfig: Function, onNpcGallery?: Function, onDocs?: Function, onNicknameChange?: (name: string) => void }} opts
   */
  showTitle({ records, whispers, stats, keyStatus, aiSource, moonlight = 0.5, onMoonlight, nickname, bgmState, onBgmSelect, onBgmUpload, onMute, onEnterCampus, onStart, onCollection, onLeaderboard, onWhisperWall, onKeyConfig, onNpcGallery, onDocs, onNicknameChange }) {
    this.hideAll()
    this._onStart = onStart
    const unlocked = (records && records.unlockedEndings) ? records.unlockedEndings.length : 0
    const total = stats && stats.totalLit ? stats.totalLit.toLocaleString('zh-CN') : '0'
    const firstWhisper = whispers && whispers.length ? whispers[0] : null
    const aiDirect = Boolean(keyStatus && keyStatus.enabled)
    const aiCloudReady = aiDirect || Boolean(aiSource && aiSource !== 'offline')
    const curMode = bgmState ? bgmState.mode : 'theme'
    const curTrack = bgmTrackDef(curMode)

    const s = this._layer()
    s.classList.add('title-screen')
    s.innerHTML =
      '<div class="title-veil"></div>' +
      '<div class="title-topbar">' +
        '<div class="title-top-group">' +
          '<div class="nick-inline">' +
            '<input data-nick maxlength="8" value="' + esc(nickname || '三楼夜猫') + '" aria-label="玩家昵称" />' +
            '<button class="nick-dice" type="button" data-act="randnick" title="随机昵称">🎲</button>' +
          '</div>' +
          '<span class="ai-radio-pill ' + (aiCloudReady ? '' : 'offline') + '">' +
            '<i class="ai-radio-dot"></i>' +
            (aiDirect ? 'AI 直连 · ' + esc(keyStatus.masked) : (aiCloudReady ? '云端星火就绪' : '冬夜手记')) +
          '</span>' +
        '</div>' +
        '<div class="title-top-group">' +
          '<div class="moon-pop-wrap">' +
            '<button type="button" class="chip-btn" data-act="moon-toggle" title="调节夜晚月光明暗">🌙 月光</button>' +
            '<div class="moon-popover" data-moonpop>' + moonlightSliderHtml(moonlight, true) + '</div>' +
          '</div>' +
          '<button type="button" class="chip-btn" data-act="bgm-toggle"><span data-bgmbadge>🎵 ' + esc(bgmState?.customTitle || curTrack.shortName) + '</span> ▾</button>' +
          '<button type="button" class="chip-btn" data-act="mute" title="静音切换">' + (bgmState && bgmState.muted ? '🔇' : '🔊') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="title-hero">' +
        '<h1 class="title-h1">今晚，亮一盏灯</h1>' +
        '<p class="title-sub">23:30 熄灯铃后 · 灭掉伤眼熬夜屏，留一盏安神晚安灯</p>' +
        '<p class="title-guide">接住深夜心事 · 劝熬夜窗安心合眼 · 拖拽可环顾 3D 校园夜色</p>' +
        '<div class="title-actions">' +
          '<button class="btn primary" data-act="enter">进入校园夜巡</button>' +
          '<button class="btn ghost" data-act="start">三夜剧情</button>' +
          '<button class="btn ghost docs-btn" data-act="docs"><span data-icon="ledger"></span>作品说明</button>' +
        '</div>' +
        '<div class="title-secondary">' +
          '<button class="linkish" data-act="board">排行榜</button>' +
          '<span class="title-sep">·</span>' +
          '<button class="linkish" data-act="npcs">楼宇人物志</button>' +
          '<span class="title-sep">·</span>' +
          '<button class="linkish" data-act="collection">结局 <b>' + unlocked + '/6</b></button>' +
          '<span class="title-sep">·</span>' +
          '<button class="linkish" data-act="whispers" title="' + esc(firstWhisper ? firstWhisper.content : '校园流光留声机') + '">留声机</button>' +
          '<span class="title-sep">·</span>' +
          '<button class="linkish" data-act="key" title="DeepSeek AI 直连 Key">🔑</button>' +
          '<span class="title-sep">·</span>' +
          '<span class="title-count">全校已亮 <b>' + esc(total) + '</b> 窗</span>' +
        '</div>' +
      '</div>'
    paintIcons(s)

    const bgmToggle = qs(s, '[data-act="bgm-toggle"]')
    if (bgmToggle) {
      bgmToggle.onclick = e => {
        e.stopPropagation()
        if (this.musicDial) this.musicDial.toggle()
      }
    }
    const muteBtn = qs(s, '[data-act="mute"]')
    if (muteBtn && onMute) {
      muteBtn.onclick = () => {
        const m = onMute()
        muteBtn.textContent = m ? '🔇' : '🔊'
      }
    }
    this._bindMoonlightControls(s, onMoonlight)

    const nickInput = /** @type {HTMLInputElement} */ (qs(s, 'input[data-nick]'))
    nickInput.onchange = () => { if (onNicknameChange) onNicknameChange(nickInput.value) }
    qs(s, '[data-act="randnick"]').onclick = () => {
      const next = generateCampusNickname()
      nickInput.value = next
      if (onNicknameChange) onNicknameChange(next)
    }

    qs(s, '[data-act="enter"]').onclick = () => (onEnterCampus ? onEnterCampus() : onStart())
    qs(s, '[data-act="start"]').onclick = () => onStart()
    qs(s, '[data-act="collection"]').onclick = () => onCollection()
    qs(s, '[data-act="board"]').onclick = () => onLeaderboard()
    qs(s, '[data-act="whispers"]').onclick = () => onWhisperWall()
    qs(s, '[data-act="key"]').onclick = () => onKeyConfig()
    if (onNpcGallery) qs(s, '[data-act="npcs"]').onclick = () => onNpcGallery()
    if (onDocs) qs(s, '[data-act="docs"]').onclick = () => onDocs('overview')
  }

  updateBgmBadge(bgmState) {
    const tMeta = bgmTrackDef(bgmState?.mode || 'theme')
    const txt = bgmState?.customTitle ? ('🎵 ' + bgmState.customTitle) : ('🎵 ' + tMeta.shortName)
    for (const el of document.querySelectorAll('[data-bgmbadge]')) {
      el.textContent = txt
      el.setAttribute('title', bgmState?.customTitle || tMeta.name)
    }
    for (const btn of document.querySelectorAll('[data-bgm]')) {
      btn.classList.toggle('on', btn.getAttribute('data-bgm') === (bgmState?.mode || 'theme'))
    }
    for (const mBtn of document.querySelectorAll('[data-act="mute"]')) {
      mBtn.textContent = bgmState && bgmState.muted ? '🔇' : '🔊'
    }
    if (this.musicDial) this.musicDial.sync(bgmState)
  }

  updateOrbitBadge(locked) {
    for (const el of document.querySelectorAll('[data-orbitbadge]')) {
      el.textContent = locked ? '🔒 固定连窗' : '🔄 自由转看'
      el.classList.toggle('on', Boolean(locked))
    }
  }

  // ------------------------------------------------------------- RPG dialogue cutscene

  /**
   * Show dual-portrait weather-outfit RPG dialogue for opening cutscene / dorm intro.
   * @param {{
   *   lines: Array<{ speakerId?: string, npcId?: string, speaker?: string, line: string, mood?: string }>,
   *   choices?: Array<{ label: string, buffType?: string, buffLabel?: string }>,
   *   onPickChoice?: (choice: any) => void,
   *   dormType: string, season: string, weather: string, aiSource: string,
   *   onSpeakerChange?: (npcId: string) => void,
   *   onStepSound?: (i: number) => void,
   *   onDone: Function
   * }} opts
   */
  showDialogue({ lines, choices, onPickChoice, dormType: _dormType, season, weather, aiSource, onSpeakerChange, onStepSound, onDone }) {
    this.hideAll()
    const list = Array.isArray(lines) && lines.length ? lines : [
      { npcId: 'aunt_lin', speaker: '林晚晴', line: '十一点半熄灯铃响过喽！硬拉电闸容易，可心里压着事的孩子摸黑也睡不着。' },
      { npcId: 'dean_zhou', speaker: '周砚辞', line: '今晚咱们温柔巡楼——替刷手机熬夜的寝室关掉刺眼蓝屏，给备考改稿的同学留盏暖心小夜灯。' },
      { npcId: 'aunt_lin', speaker: '林晚晴', line: '接住心事、劝大家零点前踏实合眼，明早才能精神百倍迎太阳呀！' }
    ]
    const validChoices = Array.isArray(choices) ? choices.filter(c => c && c.label).slice(0, 2) : []
    const outfitKey = outfitForEnv(weather, season)
    const outfitLabel = OUTFIT_LABELS[outfitKey] || '值班常服'
    const isAi = aiSource === 'ai' || aiSource === 'direct' || aiSource === 'cache'

    const box = document.createElement('div')
    box.id = 'dialogue-box'
    box.innerHTML =
      '<div class="npc-portrait-frame">' +
        '<div class="npc-portrait-svg" data-portrait></div>' +
        '<span class="outfit-badge" data-outfit>' + esc(outfitLabel) + '</span>' +
      '</div>' +
      '<div class="dlg-body">' +
        '<div class="dlg-head">' +
          '<div><span class="dlg-speaker" data-spk></span><span class="dlg-role" data-role></span></div>' +
          '<span class="ai-radio-pill ' + (isAi ? '' : 'offline') + '"><i class="ai-radio-dot"></i>' + esc(isAi ? '今夜风声' : '冬夜手记') + '</span>' +
        '</div>' +
        '<p class="dlg-text" data-text></p>' +
        '<div class="dlg-choices" data-dlgchoices style="display:none;"></div>' +
        '<div class="dlg-actions">' +
          '<span class="dlg-step" data-step></span>' +
          '<button class="chip-sm" type="button" data-act="skip">略过寒暄</button>' +
          '<button class="btn primary" type="button" data-act="next" style="padding:7px 16px;font-size:12.5px;">静听 ▸</button>' +
        '</div>' +
      '</div>'
    this.el.appendChild(box)

    const portraitEl = qs(box, '[data-portrait]')
    const spkEl = qs(box, '[data-spk]')
    const roleEl = qs(box, '[data-role]')
    const textEl = qs(box, '[data-text]')
    const choicesEl = qs(box, '[data-dlgchoices]')
    const stepEl = qs(box, '[data-step]')
    const nextBtn = qs(box, '[data-act="next"]')

    let idx = 0
    let typing = false
    let finished = false

    const finish = () => {
      if (finished) return
      finished = true
      clearTimeout(this._dlgTimer)
      box.remove()
      onDone && onDone()
    }

    const renderChoicesIfLast = () => {
      if (!choicesEl) return
      if (idx === list.length - 1 && validChoices.length > 0) {
        choicesEl.style.display = 'flex'
        choicesEl.innerHTML = validChoices.map((ch, ci) =>
          '<button type="button" class="dlg-choice-btn" data-dlgc="' + ci + '">' +
            '<span class="dlg-choice-num">' + (ci === 0 ? 'Ⅰ' : 'Ⅱ') + '</span>' +
            '<span class="dlg-choice-copy">' +
              '<b>' + esc(ch.label) + '</b>' +
              (ch.buffLabel ? '<em>' + esc(ch.buffLabel) + '</em>' : '') +
            '</span>' +
            '<span class="dlg-choice-go" aria-hidden="true">▸</span>' +
          '</button>'
        ).join('')
        for (const btn of qsa(choicesEl, '[data-dlgc]')) {
          btn.onclick = e => {
            e.stopPropagation()
            const cIdx = Number(btn.getAttribute('data-dlgc')) || 0
            if (onPickChoice && validChoices[cIdx]) onPickChoice(validChoices[cIdx])
            finish()
          }
        }
      } else {
        choicesEl.style.display = 'none'
      }
    }

    const renderLine = () => {
      if (finished) return
      if (idx >= list.length) { finish(); return }
      const item = list[idx]
      const spkId = item.speakerId || item.npcId || 'aunt_lin'
      const npc = NPC_CATALOG[spkId] || NPC_CATALOG.aunt_lin
      portraitEl.innerHTML = renderNpcPortraitImg(npc.id)
      spkEl.textContent = item.speaker || npc.name
      roleEl.textContent = npc.role
      stepEl.textContent = `${idx + 1} / ${list.length}`
      nextBtn.textContent = idx === list.length - 1 ? '步入校园 ▸' : '静听 ▸'
      renderChoicesIfLast()
      if (onSpeakerChange) onSpeakerChange(npc.id)
      if (onStepSound) onStepSound(idx)

      const full = String(item.line || '')
      let c = 0
      typing = true
      textEl.textContent = ''
      const stepChar = () => {
        if (finished) return
        if (c <= full.length) {
          textEl.textContent = full.slice(0, c)
          c += 1
          this._dlgTimer = setTimeout(stepChar, 28)
        } else {
          typing = false
        }
      }
      stepChar()
    }

    const advance = () => {
      if (finished) return
      const item = list[idx]
      if (typing && item) {
        clearTimeout(this._dlgTimer)
        typing = false
        textEl.textContent = String(item.line || '')
        return
      }
      idx += 1
      renderLine()
    }

    qs(box, '[data-act="skip"]').onclick = e => { e.stopPropagation(); finish() }
    nextBtn.onclick = e => { e.stopPropagation(); advance() }
    box.onclick = e => {
      const target = e.target
      if (target instanceof HTMLElement && target.closest('button')) return
      advance()
    }
    renderLine()
  }

  // ------------------------------------------------------------- Campus 3D Hub

  /**
   * Floating Campus Hub over live interactive 3D dormitory scene.
   * @param {{
   *   nickname: string, dormId: string, season: string, weather: string, viewId: string,
   *   qualityMode?: string, onQualityMode?: (id: string) => void,
   *   artStyle?: string, onArtStyle?: (id: string) => void,
   *   moonlight?: number, onMoonlight?: (v: number) => void,
   *   onOpenCouplePoster?: Function,
   *   dialogueBuff?: any,
   *   gameMode: string, aiSource: string, keyEnabled: boolean,
   *   bgmState?: any, onBgmSelect?: (id: string) => void, onBgmUpload?: (f: File) => void, onMute?: () => boolean,
   *   onDorm: (id: string) => void,
   *   onSeason: (id: string) => void,
   *   onWeather: (id: string) => void,
   *   onView: (id: string) => void,
   *   onSelectMode: (id: string) => void,
   *   onLaunchMode: (id: string) => void,
   *   onNicknameChange: (name: string) => void,
   *   onReplayDialogue: Function,
   *   onOpenSpringReunion?: Function,
   *   onOpenCats?: Function,
   *   onNpcGallery: Function,
   *   onLeaderboard: Function,
   *   onCollection: Function,
   *   onKeyConfig: Function,
   *   tourActive?: boolean,
   *   onToggleTour?: Function,
   *   onPostcard?: Function,
   *   onMusicGuide?: Function,
   *   onDocs?: Function,
   *   onTitle: Function
   * }} opts
   */
  showCampusHub(opts) {
    this.hideAll()
    const dorm = dormDef(opts.dormId)
    const season = seasonDef(opts.season)
    const weatherMeta = WEATHER_CATALOG.find(w => w.id === opts.weather) || WEATHER_CATALOG[0]
    const aiActive = opts.keyEnabled || opts.aiSource === 'ai' || opts.aiSource === 'direct' || opts.aiSource === 'cache'
    const bgmMode = opts.bgmState ? opts.bgmState.mode : 'theme'
    const bgmMeta = bgmTrackDef(bgmMode)
    const activeTab = this._hubTab || 'dorm'
    const panelOpen = Boolean(this._hubPanelOpen)
    const qMode = opts.qualityMode || 'auto'
    const qMeta = qualityModeDef(qMode)

    const hub = document.createElement('div')
    hub.id = 'hub'
    hub.innerHTML =
      '<div class="hub-topbar">' +
        '<div class="hub-top-left">' +
          '<button type="button" class="ui-back-btn" data-act="title" aria-label="返回标题首页">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>' +
            '<span>返回</span>' +
          '</button>' +
          '<div class="hub-brand">' +
            '<b>' + esc(dorm.name) + '</b>' +
            '<span>' + esc(season.name.split(' · ').pop() || season.name) + ' · ' + esc(weatherMeta.name) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="hub-top-actions">' +
          '<button class="chip-btn ' + (panelOpen ? 'on' : '') + '" data-act="panel-toggle">' + (panelOpen ? '🎛 收起' : '🎛 场景') + '</button>' +
          '<div class="moon-pop-wrap">' +
            '<button type="button" class="chip-btn" data-act="moon-toggle" title="调节月光明暗">🌙 月光</button>' +
            '<div class="moon-popover" data-moonpop>' + moonlightSliderHtml(opts.moonlight ?? 0.5, true) + '</div>' +
          '</div>' +
          '<button class="chip-btn ' + (opts.tourActive ? 'on' : '') + '" data-act="scenic-tour">' + (opts.tourActive ? '⏸ 停止' : '✨ 巡礼') + '</button>' +
          '<button class="chip-btn" data-act="postcard">📸 留影</button>' +
          '<button class="chip-btn" data-act="bgm-cycle" data-bgmbadge>🎵 ' + esc(opts.bgmState?.customTitle || bgmMeta.shortName) + '</button>' +
          '<button class="chip-btn" data-act="mute">' + (opts.bgmState && opts.bgmState.muted ? '🔇' : '🔊') + '</button>' +
          '<button class="chip-btn" data-act="board">🏆 榜单</button>' +
          '<div class="hub-more-wrap">' +
            '<button class="chip-btn" data-act="more-toggle">⋯</button>' +
            '<div class="hub-more-menu" data-moremenu>' +
              '<div class="nick-inline" data-nickwrap>' +
                '<input data-nick maxlength="8" value="' + esc(opts.nickname) + '" aria-label="夜巡代号" />' +
                '<button class="nick-dice" type="button" data-act="randnick">🎲</button>' +
              '</div>' +
              '<div class="ai-radio-pill ' + (aiActive ? '' : 'offline') + '" style="margin:2px 0;"><i class="ai-radio-dot"></i>' + (opts.keyEnabled ? 'DeepSeek 直连' : (aiActive ? '云端 AI' : '校园剧本')) + '</div>' +
              '<button class="chip-sm" data-act="dialogue">💬 冬夜开场</button>' +
              '<button class="chip-sm" data-act="couple-poster">❄️ 路人镜头 · 长椅冬夜</button>' +
              '<button class="chip-sm" data-act="spring-reunion">🌸 三途终章 · 春信</button>' +
              '<button class="chip-sm" data-act="cats">🐾 校园小猫</button>' +
              '<button class="chip-sm" data-act="npcs">👘 住户人物志</button>' +
              '<button class="chip-sm" data-act="collection">⭐ 结局星图</button>' +
              '<button class="chip-sm" data-act="key">🔑 AI Key</button>' +
              '<button class="chip-sm" data-act="music-guide">🎵 音乐指引</button>' +
              '<button class="chip-sm" data-act="docs">📖 作品说明</button>' +
              '<button class="chip-sm" data-act="title">🏠 标题页</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="hub-mid ' + (panelOpen ? '' : 'collapsed') + '" data-hubmid>' +
        '<div class="hub-panel">' +
          '<div class="hub-tabs" style="--tab-idx:' + (activeTab === 'env' ? 1 : activeTab === 'av' ? 2 : 0) + ';">' +
            '<span class="hub-tab-glider" aria-hidden="true"></span>' +
            '<button type="button" class="hub-tab-btn ' + (activeTab === 'dorm' ? 'on' : '') + '" data-tab="dorm">楼栋</button>' +
            '<button type="button" class="hub-tab-btn ' + (activeTab === 'env' ? 'on' : '') + '" data-tab="env">天气季节</button>' +
            '<button type="button" class="hub-tab-btn ' + (activeTab === 'av' ? 'on' : '') + '" data-tab="av">视角配乐</button>' +
          '</div>' +
          '<div class="hub-tab-pane ' + (activeTab === 'dorm' ? 'on' : '') + '" data-pane="dorm">' +
            '<div class="hub-group-label">楼栋</div>' +
            '<div class="chip-row">' +
              DORM_TYPES.map(d => '<button class="chip-sm ' + (d.id === opts.dormId ? 'on' : '') + '" data-dorm="' + esc(d.id) + '">' + esc(d.shortName) + '·' + d.windowCount + '窗</button>').join('') +
            '</div>' +
          '</div>' +
          '<div class="hub-tab-pane ' + (activeTab === 'env' ? 'on' : '') + '" data-pane="env">' +
            '<div class="hub-group-label">季节</div>' +
            '<div class="chip-row">' +
              SEASONS.map(s => '<button class="chip-sm ' + (s.id === opts.season ? 'on' : '') + '" data-season="' + esc(s.id) + '">' + esc(s.name) + '</button>').join('') +
            '</div>' +
            '<div class="hub-group-label" style="margin-top:8px;">天气</div>' +
            '<div class="chip-row">' +
              WEATHER_CATALOG.map(w => '<button class="chip-sm ' + (w.id === opts.weather ? 'on' : '') + '" data-weather="' + esc(w.id) + '">' + esc(w.name) + '</button>').join('') +
            '</div>' +
            '<div style="margin-top:10px;">' + moonlightSliderHtml(opts.moonlight ?? 0.5, false) + '</div>' +
            '<p class="env-timeline-note">现在时间是冬天哦，改变季节只是改变外观，不是改变时间线</p>' +
          '</div>' +
          '<div class="hub-tab-pane ' + (activeTab === 'av' ? 'on' : '') + '" data-pane="av">' +
            '<div class="hub-group-label">视角</div>' +
            '<div class="chip-row">' +
              CAMERA_VIEWS.map(v => '<button class="chip-sm ' + (v.id === opts.viewId ? 'on' : '') + '" data-view="' + esc(v.id) + '">' + esc(v.name) + '</button>').join('') +
            '</div>' +
            '<div class="hub-group-label" style="margin-top:8px;">配乐轮播</div>' +
            '<div class="chip-row">' +
              '<button type="button" class="chip-sm on" data-act="open-dial">🎡 旋开音乐转盘</button>' +
              '<label class="chip-sm bgm-upload">📁 导入本地<input type="file" accept="audio/*" data-bgmfile style="display:none"/></label>' +
            '</div>' +
            '<div class="hub-group-label" style="margin-top:8px;">画风 · Kuwahara 笔触</div>' +
            '<div class="chip-row">' +
              ART_STYLES.map(as => '<button class="chip-sm ' + (as.id === (opts.artStyle || 'stardew') ? 'on' : '') + '" data-artstyle="' + esc(as.id) + '" title="' + esc(as.desc) + '">🎨 ' + esc(as.name) + '</button>').join('') +
            '</div>' +
            '<div class="hub-group-label" style="margin-top:8px;">画质 · ' + esc(qMeta.desc) + '</div>' +
            '<div class="chip-row">' +
              QUALITY_MODES.map(qm => '<button class="chip-sm ' + (qm.id === qMode ? 'on' : '') + '" data-quality="' + esc(qm.id) + '">' + esc(qm.name) + '</button>').join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="hub-bottom">' +
        (this._isAmbientDiscovered()
          ? ''
          : '<div class="hub-whisper-guide" data-ambientguide>✦ 夜风很轻，轻触路过的行人、长椅、小猫，或带「！」的亮窗，能听见此刻的故事</div>') +
        '<div class="hub-mobile-dormbar" data-mobiledock>' +
          '<div class="mob-drawer-stack">' +
            '<div class="mob-dorm-drawer" data-mobdorm>' +
              '<div class="mob-drawer-title">选择巡查宿舍楼栋</div>' +
              '<div class="chip-row">' +
                DORM_TYPES.map(d => '<button class="chip-sm ' + (d.id === opts.dormId ? 'on' : '') + '" data-dorm="' + esc(d.id) + '">' + esc(d.shortName) + ' · ' + d.windowCount + '窗</button>').join('') +
              '</div>' +
            '</div>' +
            '<div class="mob-env-drawer" data-mobenv>' +
              moonlightSliderHtml(opts.moonlight ?? 0.5, true) +
              '<p class="env-timeline-note">现在时间是冬天哦，改变季节只是改变外观，不是改变时间线</p>' +
              '<div class="chip-row">' + SEASONS.map(s => '<button class="chip-sm ' + (s.id === opts.season ? 'on' : '') + '" data-season="' + esc(s.id) + '">' + esc(s.name) + '</button>').join('') + '</div>' +
              '<div class="chip-row">' + WEATHER_CATALOG.map(w => '<button class="chip-sm ' + (w.id === opts.weather ? 'on' : '') + '" data-weather="' + esc(w.id) + '">' + esc(w.name) + '</button>').join('') + '</div>' +
              '<div class="chip-row">' + CAMERA_VIEWS.map(v => '<button class="chip-sm ' + (v.id === opts.viewId ? 'on' : '') + '" data-view="' + esc(v.id) + '">' + esc(v.name) + '</button>').join('') + '</div>' +
              '<div class="chip-row">' + ART_STYLES.map(as => '<button class="chip-sm ' + (as.id === (opts.artStyle || 'stardew') ? 'on' : '') + '" data-artstyle="' + esc(as.id) + '">' + esc(as.name) + '</button>').join('') + QUALITY_MODES.map(qm => '<button class="chip-sm ' + (qm.id === qMode ? 'on' : '') + '" data-quality="' + esc(qm.id) + '">' + esc(qm.name) + '</button>').join('') + '</div>' +
              '<div class="chip-row"><button type="button" class="chip-sm on" data-act="open-dial">黑胶转盘</button><label class="chip-sm bgm-upload">导入本地<input type="file" accept="audio/*" data-bgmfile style="display:none"/></label></div>' +
            '</div>' +
          '</div>' +
          '<div class="mob-quick-bar">' +
            '<button type="button" class="mob-quick-pill" data-act="mob-dorm-toggle">' +
              '<span class="mqp-label" data-mobdormlabel>' + esc(dorm.shortName) + ' · ' + dorm.windowCount + '窗</span>' +
              '<span class="mqp-caret">▾</span>' +
            '</button>' +
            '<button type="button" class="mob-quick-pill accent" data-act="mob-env-toggle">' +
              '<span class="mqp-label" data-mobenvlabel>' + esc(season.name.split(' · ').pop() || season.name) + ' · ' + esc(weatherMeta.name) + '</span>' +
              '<span class="mqp-caret">▾</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="mob-mode-dock" data-mobmodedock>' +
          '<div class="mob-mode-tabs" role="tablist" aria-label="选择夜巡玩法">' +
            GAME_MODES.map(m =>
              '<button type="button" role="tab" class="mob-mode-tab' + (m.id === opts.gameMode ? ' on' : '') + (m.highDiff ? ' is-hard' : '') + (m.id === 'star_sweep' ? ' is-hero' : '') + '" data-mobtab="' + esc(m.id) + '" aria-selected="' + (m.id === opts.gameMode ? 'true' : 'false') + '">' +
                '<span class="mmt-ico">' + (MODE_ICON_SVG[m.id] || '') + '</span>' +
                '<span class="mmt-txt">' + esc(MODE_SHORT_TAB[m.id] || m.shortName) + '</span>' +
                (m.highDiff ? '<i class="mmt-pip hard" title="高难"></i>' : (m.id === 'star_sweep' ? '<i class="mmt-pip hero" title="主线"></i>' : '')) +
              '</button>'
            ).join('') +
          '</div>' +
          '<div class="mob-mode-spotlight" data-mobspotlight></div>' +
        '</div>' +

        '<div class="hub-modes">' +
          GAME_MODES.map(m =>
            '<div class="mode-card ' + (m.id === opts.gameMode ? 'on' : '') + (m.id === 'star_sweep' ? ' hero-mode' : '') + (m.highDiff ? ' hard-mode' : '') + '" data-mode="' + esc(m.id) + '">' +
              '<div class="mode-card-head">' +
                '<span class="mode-title-wrap">' +
                  '<span class="mode-ico">' + (MODE_ICON_SVG[m.id] || '') + '</span>' +
                  '<b>' + esc(m.shortName) + '</b>' +
                  (m.id === 'star_sweep' ? '<em class="mode-rec-badge">主线</em>' : '') +
                  (m.highDiff ? '<em class="mode-hard-badge">高难</em>' : '') +
                '</span>' +
              '</div>' +
              '<span class="mc-desc">' + esc(m.desc) + '</span>' +
              '<div class="mode-card-foot">' +
                '<span class="mc-meta">' + esc(MODE_STAGE_META[m.id] || '12关 + ∞') + '</span>' +
                '<button class="mode-play-btn" type="button" data-launch="' + esc(m.id) + '">开始 ▸</button>' +
              '</div>' +
            '</div>'
          ).join('') +
        '</div>' +
      '</div>'

    this.el.appendChild(hub)

    const hubMid = qs(hub, '[data-hubmid]')
    const panelBtn = qs(hub, '[data-act="panel-toggle"]')
    if (panelBtn && hubMid) {
      panelBtn.onclick = () => {
        this._hubPanelOpen = !this._hubPanelOpen
        hubMid.classList.toggle('collapsed', !this._hubPanelOpen)
        panelBtn.classList.toggle('on', this._hubPanelOpen)
        panelBtn.textContent = this._hubPanelOpen ? '🎛 收起' : '🎛 场景'
      }
    }

    const moreBtn = qs(hub, '[data-act="more-toggle"]')
    const moreMenu = qs(hub, '[data-moremenu]')
    const positionMoreMenu = () => {
      if (!moreBtn || !moreMenu) return
      const r = moreBtn.getBoundingClientRect()
      const vw = window.innerWidth || 390
      const vh = window.innerHeight || 844
      const mw = Math.min(244, vw - 20)
      const left = Math.max(10, Math.min(vw - mw - 10, Math.round(r.right - mw)))
      const safeLeft = r.left < vw * 0.45 ? Math.max(10, Math.min(vw - mw - 10, Math.round(r.left))) : left
      const top = Math.max(10, Math.min(vh - 280, Math.round(r.bottom + 8)))
      moreMenu.style.position = 'fixed'
      moreMenu.style.left = safeLeft + 'px'
      moreMenu.style.right = 'auto'
      moreMenu.style.top = top + 'px'
      moreMenu.style.width = mw + 'px'
      moreMenu.style.maxHeight = Math.max(200, vh - top - 16) + 'px'
    }
    if (moreBtn && moreMenu) {
      moreBtn.onclick = e => {
        e.stopPropagation()
        const opening = !moreMenu.classList.contains('open')
        moreMenu.classList.toggle('open', opening)
        if (opening) positionMoreMenu()
      }
      const nickWrap = qs(moreMenu, '[data-nickwrap]')
      if (nickWrap) nickWrap.addEventListener('click', e => e.stopPropagation())
      hub.addEventListener('click', () => moreMenu.classList.remove('open'))
    }

    const tabsEl = qs(hub, '.hub-tabs')
    for (const tb of qsa(hub, '[data-tab]')) {
      tb.onclick = () => {
        const t = tb.getAttribute('data-tab') || 'dorm'
        this._hubTab = t
        if (tabsEl) tabsEl.style.setProperty('--tab-idx', String(t === 'env' ? 1 : t === 'av' ? 2 : 0))
        for (const b of qsa(hub, '[data-tab]')) b.classList.toggle('on', b.getAttribute('data-tab') === t)
        for (const p of qsa(hub, '[data-pane]')) p.classList.toggle('on', p.getAttribute('data-pane') === t)
      }
    }

    const mobDormBtn = qs(hub, '[data-act="mob-dorm-toggle"]')
    const mobDormDrawer = qs(hub, '[data-mobdorm]')
    const mobEnvBtn = qs(hub, '[data-act="mob-env-toggle"]')
    const mobEnvDrawer = qs(hub, '[data-mobenv]')
    if (mobDormBtn && mobDormDrawer) {
      mobDormBtn.onclick = e => {
        e.stopPropagation()
        if (mobEnvDrawer) mobEnvDrawer.classList.remove('open')
        if (mobEnvBtn) mobEnvBtn.classList.remove('open')
        const open = mobDormDrawer.classList.toggle('open')
        mobDormBtn.classList.toggle('open', open)
      }
    }
    if (mobEnvBtn && mobEnvDrawer) {
      mobEnvBtn.onclick = e => {
        e.stopPropagation()
        if (mobDormDrawer) mobDormDrawer.classList.remove('open')
        if (mobDormBtn) mobDormBtn.classList.remove('open')
        const open = mobEnvDrawer.classList.toggle('open')
        mobEnvBtn.classList.toggle('open', open)
      }
    }
    if (mobDormDrawer) mobDormDrawer.addEventListener('click', e => e.stopPropagation())
    if (mobEnvDrawer) mobEnvDrawer.addEventListener('click', e => e.stopPropagation())
    hub.addEventListener('click', () => {
      if (mobDormDrawer) mobDormDrawer.classList.remove('open')
      if (mobDormBtn) mobDormBtn.classList.remove('open')
      if (mobEnvDrawer) mobEnvDrawer.classList.remove('open')
      if (mobEnvBtn) mobEnvBtn.classList.remove('open')
    })

    const nickInput = /** @type {HTMLInputElement} */ (qs(hub, 'input[data-nick]'))
    nickInput.onchange = () => opts.onNicknameChange(nickInput.value)
    qs(hub, '[data-act="randnick"]').onclick = () => {
      const next = generateCampusNickname()
      nickInput.value = next
      opts.onNicknameChange(next)
    }

    const cycleBgmBtn = qs(hub, '[data-act="bgm-cycle"]')
    if (cycleBgmBtn) {
      cycleBgmBtn.onclick = () => {
        if (this.musicDial) this.musicDial.toggle()
        else if (opts.onBgmSelect) {
          const order = BGM_TRACKS.map(t => t.id)
          const next = order[(order.indexOf(bgmMode) + 1) % order.length]
          opts.onBgmSelect(next)
        }
      }
    }
    for (const dialBtn of qsa(hub, '[data-act="open-dial"]')) {
      dialBtn.onclick = () => { if (this.musicDial) this.musicDial.open() }
    }
    const muteBtn = qs(hub, '[data-act="mute"]')
    if (muteBtn && opts.onMute) {
      muteBtn.onclick = () => {
        const m = opts.onMute()
        muteBtn.textContent = m ? '🔇' : '🔊'
      }
    }
    for (const b of qsa(hub, '[data-bgm]')) {
      b.onclick = () => opts.onBgmSelect && opts.onBgmSelect(b.getAttribute('data-bgm') || 'auto')
    }
    for (const inp of qsa(hub, 'input[data-bgmfile]')) {
      inp.onchange = () => {
        const f = inp.files && inp.files[0]
        if (f && opts.onBgmUpload) opts.onBgmUpload(f)
      }
    }

    qs(hub, '[data-act="board"]').onclick = () => opts.onLeaderboard()
    if (opts.onOpenCats) qs(hub, '[data-act="cats"]').onclick = () => opts.onOpenCats()
    qs(hub, '[data-act="npcs"]').onclick = () => opts.onNpcGallery()
    qs(hub, '[data-act="dialogue"]').onclick = () => opts.onReplayDialogue()
    const cpBtn = qs(hub, '[data-act="couple-poster"]')
    if (cpBtn && opts.onOpenCouplePoster) cpBtn.onclick = () => opts.onOpenCouplePoster()
    const srBtn = qs(hub, '[data-act="spring-reunion"]')
    if (srBtn && opts.onOpenSpringReunion) srBtn.onclick = () => opts.onOpenSpringReunion()
    this._bindMoonlightControls(hub, opts.onMoonlight)
    qs(hub, '[data-act="collection"]').onclick = () => opts.onCollection()
    qs(hub, '[data-act="key"]').onclick = () => opts.onKeyConfig()
    if (opts.onToggleTour) qs(hub, '[data-act="scenic-tour"]').onclick = () => opts.onToggleTour()
    if (opts.onPostcard) qs(hub, '[data-act="postcard"]').onclick = () => opts.onPostcard()
    const musicGuideBtn = qs(hub, '[data-act="music-guide"]')
    if (musicGuideBtn) {
      musicGuideBtn.onclick = e => {
        e.stopPropagation()
        if (moreMenu) moreMenu.classList.remove('open')
        if (opts.onMusicGuide) opts.onMusicGuide()
        else this.replayMusicCoach()
      }
    }
    if (opts.onDocs) qs(hub, '[data-act="docs"]').onclick = () => opts.onDocs('overview')
    for (const tb of qsa(hub, '[data-act="title"]')) tb.onclick = () => opts.onTitle()

    for (const b of qsa(hub, '[data-dorm]')) {
      b.onclick = () => opts.onDorm(b.getAttribute('data-dorm') || 'grad')
    }
    for (const b of qsa(hub, '[data-season]')) {
      b.onclick = () => opts.onSeason(b.getAttribute('data-season') || 'autumn')
    }
    for (const b of qsa(hub, '[data-weather]')) {
      b.onclick = () => opts.onWeather(b.getAttribute('data-weather') || 'clear')
    }
    for (const b of qsa(hub, '[data-view]')) {
      b.onclick = () => opts.onView(b.getAttribute('data-view') || 'stardew')
    }
    for (const b of qsa(hub, '[data-artstyle]')) {
      b.onclick = () => opts.onArtStyle && opts.onArtStyle(b.getAttribute('data-artstyle') || 'stardew')
    }
    for (const b of qsa(hub, '[data-quality]')) {
      b.onclick = () => opts.onQualityMode && opts.onQualityMode(b.getAttribute('data-quality') || 'auto')
    }
    this._hubOnLaunchMode = opts.onLaunchMode
    this._renderMobileSpotlight(hub, opts.gameMode)

    for (const card of qsa(hub, '.mode-card')) {
      card.onclick = () => opts.onSelectMode(card.getAttribute('data-mode') || 'memory_sequence')
    }
    for (const tab of qsa(hub, '[data-mobtab]')) {
      tab.onclick = () => opts.onSelectMode(tab.getAttribute('data-mobtab') || 'memory_sequence')
    }
    for (const btn of qsa(hub, '.hub-modes [data-launch]')) {
      btn.onclick = e => {
        e.stopPropagation()
        opts.onLaunchMode(btn.getAttribute('data-launch') || 'memory_sequence')
      }
    }
  }

  /**
   * Render the active mode spotlight card for portrait mobile layouts in-place.
   * @param {HTMLElement} hub
   * @param {string} modeId
   */
  _renderMobileSpotlight(hub, modeId) {
    const slot = hub.querySelector('[data-mobspotlight]')
    if (!slot) return
    const m = gameModeDef(modeId)
    const stageTag = MODE_STAGE_META[m.id] || '12关 + ∞'
    const badgeHtml = m.highDiff
      ? '<em class="mode-hard-badge">高难烧脑</em>'
      : (m.id === 'star_sweep' ? '<em class="mode-rec-badge">剧情首推</em>' : '<em class="mms-stage-pill">' + esc(stageTag) + '</em>')
    slot.className = 'mob-mode-spotlight' + (m.highDiff ? ' is-hard' : (m.id === 'star_sweep' ? ' is-hero' : ''))
    slot.innerHTML =
      '<div class="mms-left">' +
        '<div class="mms-top">' +
          '<span class="mms-ico">' + (MODE_ICON_SVG[m.id] || '') + '</span>' +
          '<b class="mms-title">' + esc(m.shortName) + '</b>' +
          badgeHtml +
        '</div>' +
        '<p class="mms-desc">' + esc(m.desc) + (m.highDiff || m.id === 'star_sweep' ? ' · ' + esc(stageTag) : '') + '</p>' +
      '</div>' +
      '<button type="button" class="mms-launch-btn" data-launch="' + esc(m.id) + '" data-moblaunch>开始夜巡 ▸</button>'
    const btn = slot.querySelector('[data-moblaunch]')
    if (btn) {
      btn.addEventListener('click', e => {
        e.stopPropagation()
        if (this._hubOnLaunchMode) this._hubOnLaunchMode(m.id)
      })
    }
  }

  /**
   * Update Hub chips, brand, active mode & mobile spotlight in-place without DOM teardown or scroll reset.
   * @param {{
   *   dormId?: string, dormMeta?: any, season?: string, weather?: string, viewId?: string,
   *   artStyle?: string, qualityMode?: string, gameMode?: string, tourActive?: boolean
   * }} [opts]
   */
  syncHubState(opts = {}) {
    const hub = document.getElementById('hub')
    if (!hub) return
    if (opts.dormId) {
      for (const b of qsa(hub, '[data-dorm]')) b.classList.toggle('on', b.getAttribute('data-dorm') === opts.dormId)
    }
    const dormMeta = opts.dormMeta || (opts.dormId ? dormDef(opts.dormId) : null)
    if (dormMeta) {
      const brandTitle = hub.querySelector('.hub-brand b')
      if (brandTitle) brandTitle.textContent = dormMeta.name
      const mobDormLab = hub.querySelector('[data-mobdormlabel]')
      if (mobDormLab) mobDormLab.textContent = dormMeta.shortName + ' · ' + dormMeta.windowCount + '窗'
    }
    if (opts.season !== undefined) {
      for (const b of qsa(hub, '[data-season]')) b.classList.toggle('on', b.getAttribute('data-season') === opts.season)
    }
    if (opts.weather !== undefined) {
      for (const b of qsa(hub, '[data-weather]')) b.classList.toggle('on', b.getAttribute('data-weather') === opts.weather)
    }
    if (opts.season !== undefined || opts.weather !== undefined) {
      const curSeasonBtn = hub.querySelector('[data-season].on')
      const curWeatherBtn = hub.querySelector('[data-weather].on')
      const sId = opts.season || curSeasonBtn?.getAttribute('data-season') || 'autumn'
      const wId = opts.weather || curWeatherBtn?.getAttribute('data-weather') || 'clear'
      const sDef = seasonDef(sId)
      const wMeta = WEATHER_CATALOG.find(w => w.id === wId) || WEATHER_CATALOG[0]
      const envText = (sDef.name.split(' · ').pop() || sDef.name) + ' · ' + wMeta.name
      const brandSpan = hub.querySelector('.hub-brand span')
      if (brandSpan) brandSpan.textContent = envText
      const mobEnvLab = hub.querySelector('[data-mobenvlabel]')
      if (mobEnvLab) mobEnvLab.textContent = envText
    }
    if (opts.viewId !== undefined) {
      for (const b of qsa(hub, '[data-view]')) b.classList.toggle('on', b.getAttribute('data-view') === opts.viewId)
    }
    if (opts.artStyle !== undefined) {
      for (const b of qsa(hub, '[data-artstyle]')) b.classList.toggle('on', b.getAttribute('data-artstyle') === opts.artStyle)
    }
    if (opts.qualityMode !== undefined) {
      for (const b of qsa(hub, '[data-quality]')) b.classList.toggle('on', b.getAttribute('data-quality') === opts.qualityMode)
    }
    if (opts.gameMode !== undefined) {
      for (const c of qsa(hub, '.mode-card')) c.classList.toggle('on', c.getAttribute('data-mode') === opts.gameMode)
      for (const t of qsa(hub, '[data-mobtab]')) {
        const isOn = t.getAttribute('data-mobtab') === opts.gameMode
        t.classList.toggle('on', isOn)
        t.setAttribute('aria-selected', isOn ? 'true' : 'false')
      }
      this._renderMobileSpotlight(hub, opts.gameMode)
    }
    const tourBtn = hub.querySelector('[data-act="scenic-tour"]')
    if (tourBtn && opts.tourActive !== undefined) {
      tourBtn.classList.toggle('on', Boolean(opts.tourActive))
      tourBtn.textContent = opts.tourActive ? '⏸ 停止' : '✨ 巡礼'
    }
  }

  /**
   * Update Hub chips & brand in-place during scenic tour without DOM teardown flicker.
   * @param {{ dormMeta?: any, season?: string, weather?: string, viewId?: string, tourActive?: boolean }} [opts]
   */
  syncHubTourState(opts = {}) {
    this.syncHubState(opts)
  }

  // ------------------------------------------------------------- Minigame HUD (v4)

  /**
   * @param {{
   *   modeMeta: any, dormMeta: any, aiPattern: string,
   *   bgmState?: any, onCycleBgm?: Function,
   *   orbitLocked?: boolean, onToggleOrbit?: Function, onResetView?: Function,
   *   showHintBtn?: boolean, hintLabel?: string, onHint?: Function,
   *   showGuideBtn?: boolean, onGuide?: Function,
   *   onMute: Function, onExit: Function, muted: boolean,
   *   onViewCycle?: Function
   * }} opts
   */
  startMinigameHud(opts) {
    this.hideAll()
    const bgmMeta = bgmTrackDef(opts.bgmState?.mode || 'theme')
    const locked = opts.orbitLocked !== false
    const modeId = opts.modeMeta?.id || 'memory_sequence'
    const maxStage = MODE_MAX_STAGE[modeId] || 12
    const initTier = evaluateRunTier({ gameMode: modeId, score: 0, stageReached: 1, accuracyPct: 100 })
    const bar = document.createElement('div')
    bar.id = 'hud-v4'
    bar.className = 'hud-v4-pure'
    bar.innerHTML =
      '<div class="hv4-main-row">' +
        '<div class="hv4-left">' +
          backBtnHtml('exit', '返回', '返回校园大厅') +
        '</div>' +
        '<div class="hv4-center">' +
          '<span class="hv4-phase" data-phase>准备中…</span>' +
          '<span class="hv4-time-pill" data-timewrap style="display:none;"><b data-time>45</b>s</span>' +
        '</div>' +
        '<div class="hv4-right">' +
          '<span class="hv4-score-pill"><b data-score>0</b><i>分</i></span>' +
          '<button type="button" class="chip-sm hv4-drawer-btn" data-act="hv4-drawer" aria-expanded="false">详情 ▾</button>' +
        '</div>' +
      '</div>' +
      '<div class="hv4-drawer" data-hv4drawer hidden>' +
        '<div class="hv4-drawer-meta">' +
          '<span class="hv4-dorm-tag">' + esc(opts.dormMeta.shortName) + ' · <b>' + esc(opts.modeMeta.shortName) + '</b></span>' +
          (opts.modeMeta?.highDiff ? '<span class="mode-hard-badge">高难</span>' : '') +
          '<span class="mode-tag" data-pattern>' + esc(opts.aiPattern || '夜巡模式') + '</span>' +
          '<span class="tier-pill ' + initTier.cssClass + '" data-tier>' + initTier.icon + ' ' + initTier.code + ' · ' + esc(initTier.title) + '</span>' +
        '</div>' +
        '<div class="hv4-stats">' +
          '<span>关<b data-stage>1/' + maxStage + '</b></span>' +
          '<span>对<b data-correct>0</b></span>' +
          '<span>准度<b data-acc>100%</b></span>' +
          '<span>护盾<b data-shield>1</b></span>' +
        '</div>' +
        '<div class="hv4-actions">' +
          (opts.showGuideBtn ? '<button type="button" class="chip-sm" data-act="lo-guide">? 十字图解</button>' : '') +
          (opts.onToggleOrbit ? '<button type="button" class="chip-sm ' + (locked ? 'on' : '') + '" data-act="orbit" data-orbitbadge>' + (locked ? '🔒 固定连窗' : '🔄 自由转看') + '</button>' : '') +
          (opts.onResetView ? '<button type="button" class="chip-sm" data-act="reset-view" title="回正正面视角">↺ 回正</button>' : '') +
          (opts.onCycleBgm ? '<button type="button" class="chip-sm" data-act="bgm" data-bgmbadge>🎵 ' + esc(opts.bgmState?.customTitle || bgmMeta.shortName) + '</button>' : '') +
          '<button type="button" class="chip-sm" data-act="mute">' + (opts.muted ? '🔇' : '🔊') + '</button>' +
        '</div>' +
      '</div>'
    this.el.appendChild(bar)

    const bot = document.createElement('div')
    bot.id = 'hv4-bottom'
    bot.className = 'hv4-bottom-banner' + ((opts.showHintBtn || opts.showGuideBtn) ? ' has-tools' : '')
    bot.innerHTML =
      '<span class="hv4-bot-text" data-bottext>' + esc(opts.modeMeta.desc) + '</span>' +
      ((opts.showHintBtn || opts.showGuideBtn)
        ? '<div class="hv4-bot-tools">' +
            (opts.showHintBtn ? '<button type="button" class="chip-sm on" data-act="hint" data-hintbtn>' + esc(opts.hintLabel || '💡 提示') + '</button>' : '') +
            (opts.showGuideBtn ? '<button type="button" class="chip-sm" data-act="lo-guide-bot">? 图解</button>' : '') +
          '</div>'
        : '')
    this.el.appendChild(bot)

    const drawerBtn = qs(bar, '[data-act="hv4-drawer"]')
    const drawerEl = qs(bar, '[data-hv4drawer]')
    if (drawerBtn && drawerEl) {
      drawerBtn.onclick = e => {
        e.stopPropagation()
        const opening = drawerEl.hidden
        drawerEl.hidden = !opening
        drawerBtn.setAttribute('aria-expanded', opening ? 'true' : 'false')
        drawerBtn.textContent = opening ? '收起 ▴' : '详情 ▾'
        drawerBtn.classList.toggle('on', opening)
      }
    }

    this._hv4 = {
      modeId,
      maxStage,
      stageNum: 1,
      scoreNum: 0,
      accNum: 100,
      tier: qs(bar, '[data-tier]'),
      phase: qs(bar, '[data-phase]'),
      pattern: qs(bar, '[data-pattern]'),
      stage: qs(bar, '[data-stage]'),
      correct: qs(bar, '[data-correct]'),
      acc: qs(bar, '[data-acc]'),
      score: qs(bar, '[data-score]'),
      timeWrap: qs(bar, '[data-timewrap]'),
      time: qs(bar, '[data-time]'),
      shield: qs(bar, '[data-shield]'),
      hintBtn: qs(bot, '[data-hintbtn]'),
      bot,
      botText: qs(bot, '[data-bottext]')
    }

    if (opts.showGuideBtn && opts.onGuide) {
      const gTop = qs(bar, '[data-act="lo-guide"]')
      const gBot = qs(bot, '[data-act="lo-guide-bot"]')
      if (gTop) gTop.onclick = () => opts.onGuide()
      if (gBot) gBot.onclick = () => opts.onGuide()
    }
    if (opts.showHintBtn && opts.onHint) {
      const hBtn = qs(bot, '[data-act="hint"]')
      if (hBtn) hBtn.onclick = () => opts.onHint()
    }
    if (opts.onToggleOrbit) qs(bar, '[data-act="orbit"]').onclick = () => opts.onToggleOrbit()
    if (opts.onResetView) qs(bar, '[data-act="reset-view"]').onclick = () => opts.onResetView()
    if (opts.onCycleBgm) qs(bar, '[data-act="bgm"]').onclick = () => opts.onCycleBgm()
    const muteBtn = qs(bar, '[data-act="mute"]')
    muteBtn.onclick = () => {
      const m = opts.onMute()
      muteBtn.textContent = m ? '🔇' : '🔊'
    }
    qs(bar, '[data-act="exit"]').onclick = () => opts.onExit()
  }

  /** @param {{ stage?: number, phaseText?: string, aiPattern?: string, score?: number, accuracyPct?: number, correctCount?: number, timeLeftSec?: number|null, shield?: number, bottomText?: string, hintLabel?: string }} p */
  updateMinigameHud(p) {
    if (!this._hv4) return
    const h = this._hv4
    if (p.phaseText !== undefined) h.phase.textContent = p.phaseText
    if (p.aiPattern !== undefined) h.pattern.textContent = p.aiPattern
    if (p.stage !== undefined) {
      h.stageNum = Number(p.stage) || 1
      h.stage.textContent = h.stageNum > h.maxStage ? ('∞' + h.stageNum) : (String(h.stageNum) + '/' + h.maxStage)
    }
    if (p.hintLabel !== undefined && h.hintBtn) {
      h.hintBtn.textContent = p.hintLabel
    }
    if (p.correctCount !== undefined) h.correct.textContent = String(p.correctCount)
    if (p.accuracyPct !== undefined) {
      h.accNum = Math.round(p.accuracyPct)
      h.acc.textContent = String(h.accNum) + '%'
    }
    if (p.score !== undefined) {
      h.scoreNum = Math.round(p.score)
      h.score.textContent = String(h.scoreNum)
    }
    if (h.tier && (p.score !== undefined || p.stage !== undefined)) {
      const tier = evaluateRunTier({ gameMode: h.modeId, score: h.scoreNum, stageReached: h.stageNum, accuracyPct: h.accNum })
      const nextText = tier.icon + ' ' + tier.code + ' · ' + tier.title
      if (h.tier.textContent !== nextText) {
        h.tier.textContent = nextText
        h.tier.className = 'tier-pill ' + tier.cssClass
      }
    }
    if (p.shield !== undefined) h.shield.textContent = String(p.shield)
    if (p.timeLeftSec !== undefined) {
      if (p.timeLeftSec === null) h.timeWrap.style.display = 'none'
      else {
        h.timeWrap.style.display = 'inline'
        h.time.textContent = String(Math.max(0, Math.ceil(p.timeLeftSec)))
      }
    }
    if (p.bottomText !== undefined) {
      if (h.botText) h.botText.textContent = p.bottomText
      else if (h.bot) h.bot.textContent = p.bottomText
    }
  }

  hideLightsOutGuide() {
    const existing = document.getElementById('lo-guide-modal')
    if (existing) existing.remove()
  }

  /**
   * Present an interactive 3x3 cross-toggle miniature dorm facade blueprint while stage timer is paused.
   * Players can tap any of the 9 miniature windows right inside the guide to feel the cross-flip mechanic.
   * @param {{ onStart?: () => void }} [opts]
   */
  showLightsOutGuide({ onStart } = {}) {
    this.hideLightsOutGuide()
    const modal = document.createElement('div')
    modal.id = 'lo-guide-modal'
    modal.className = 'lo-guide-backdrop'

    // Start with the center cross lit so one tap on the center window extinguishes all 5!
    const demoState = [0, 1, 0, 1, 1, 1, 0, 1, 0]
    let userTouched = false

    const cellsHtml = demoState.map((lit, i) => {
      const isCenter = i === 4
      const isCross = i === 1 || i === 3 || i === 4 || i === 5 || i === 7
      return '<button type="button" class="lo-demo-cell' +
        (lit ? ' is-lit' : '') +
        (isCross ? ' is-auto-cross' : '') +
        (isCenter ? ' is-center' : '') +
        '" data-democell="' + i + '" aria-label="试玩第 ' + (i + 1) + ' 扇演示窗">' +
          '<span class="lo-pane-mullion" aria-hidden="true"></span>' +
          (isCenter ? '<span class="lo-tap-ring" aria-hidden="true"></span>' : '') +
        '</button>'
    }).join('')

    modal.innerHTML =
      '<div class="panel lo-guide-panel" role="dialog" aria-modal="true" aria-label="十字联动熄灯玩法图解">' +
        '<div class="lo-guide-head">' +
          '<span class="lo-guide-badge"><span class="lo-badge-dot"></span>高难烧脑 · 熄灯图解</span>' +
          '<span class="lo-pause-tag"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.8v3.4l2.2 1.4"/></svg>阅读时倒计时已暂停</span>' +
        '</div>' +
        '<h2 class="lo-guide-title">全楼归眠 · 十字联动规则</h2>' +
        '<div class="lo-guide-body">' +
          '<div class="lo-demo-facade">' +
            '<div class="lo-facade-roof" aria-hidden="true"><span></span></div>' +
            '<div class="lo-demo-grid" data-demogrid>' + cellsHtml + '</div>' +
            '<div class="lo-facade-sill" aria-hidden="true"></div>' +
            '<div class="lo-demo-cap" data-democap>试着轻触中间窗：<b>1 窗 = 十字 5 窗</b> 同步明暗翻转</div>' +
          '</div>' +
          '<div class="lo-tips-list">' +
            '<div class="lo-tip-item">' +
              '<span class="lo-tip-idx">01</span>' +
              '<div class="lo-tip-txt"><b>通关目标</b><span>将楼面所有长明亮窗全部熄灭，助整栋楼按时安睡（12 关主线 + ∞ 无尽残局）。</span></div>' +
            '</div>' +
            '<div class="lo-tip-item">' +
              '<span class="lo-tip-idx">02</span>' +
              '<div class="lo-tip-txt"><b>追灯口诀</b><span>从上往下逐层追灯——想灭上一排的灯，就点它正下方那一排；同窗点两次等于复原。</span></div>' +
            '</div>' +
            '<div class="lo-tip-item">' +
              '<span class="lo-tip-idx">03</span>' +
              '<div class="lo-tip-txt"><b>最优指引</b><span>每关赠送 2 次免费 GF(2) 最优解提示，卡关时点顶部「提示」可随时续借过关。</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lo-guide-foot">' +
          '<button type="button" class="btn primary lo-start-btn" data-act="lo-start">我懂啦 · 开始熄灯挑战 ▸</button>' +
        '</div>' +
      '</div>'
    this.root.appendChild(modal)

    const gridEl = qs(modal, '[data-demogrid]')
    const capEl = qs(modal, '[data-democap]')
    const repaintDemo = (tappedIdx) => {
      const buttons = qsa(gridEl, '[data-democell]')
      buttons.forEach((btn, idx) => {
        btn.classList.remove('is-auto-cross')
        btn.classList.toggle('is-lit', demoState[idx] === 1)
        btn.classList.toggle('is-just-tapped', idx === tappedIdx)
      })
      const litLeft = demoState.reduce((a, b) => a + b, 0)
      if (capEl) {
        capEl.innerHTML = litLeft === 0
          ? '<b>全楼熄灭！</b>你已经掌握十字联动了，可以开始挑战'
          : '已翻转十字联动（剩余 <b>' + litLeft + '</b> 扇亮窗）· 可继续试点'
      }
    }

    for (const btn of qsa(gridEl, '[data-democell]')) {
      btn.addEventListener('click', e => {
        e.stopPropagation()
        const idx = Number(btn.getAttribute('data-democell'))
        const r = Math.floor(idx / 3)
        const c = idx % 3
        if (!userTouched) {
          userTouched = true
          // Remove center pulse ring once user begins testing manually
          const ring = gridEl.querySelector('.lo-tap-ring')
          if (ring) ring.remove()
        }
        const neighbors = [idx]
        if (r > 0) neighbors.push(idx - 3)
        if (r < 2) neighbors.push(idx + 3)
        if (c > 0) neighbors.push(idx - 1)
        if (c < 2) neighbors.push(idx + 1)
        for (const n of neighbors) demoState[n] = demoState[n] ? 0 : 1
        repaintDemo(idx)
      })
    }

    const closeAndStart = () => {
      this.hideLightsOutGuide()
      if (onStart) onStart()
    }
    qs(modal, '[data-act="lo-start"]').onclick = closeAndStart
    modal.addEventListener('click', e => {
      if (e.target === modal) closeAndStart()
    })
  }

  /**
   * Minigame completion card with AI Inspector Debrief, postcard, rank & quick replay.
   * @param {{
   *   modeMeta: any, dormMeta: any, summary: any, debrief: any, aiSource: string,
   *   postcard: string, rank: number, myRank: any, nickname: string,
   *   onReplay: Function, onLeaderboard: Function, onHub: Function, onNicknameChange: (name: string) => void
   * }} opts
   */
  showMinigameResult(opts) {
    this.hideAll()
    const { modeMeta, dormMeta, summary, debrief, aiSource, postcard, rank, myRank } = opts
    const tier = evaluateRunTier({
      gameMode: summary.gameMode || modeMeta?.id,
      score: summary.score || 0,
      stageReached: summary.stageReached || 1,
      accuracyPct: summary.accuracyPct ?? 100
    })
    const stageProgText = tier.milestoneText + ' · 准确率 ' + (summary.accuracyPct ?? 100) + '%'
    const nextHint = tier.nextTier
      ? '距 <b>' + tier.nextTier.icon + ' ' + tier.nextTier.code + ' · ' + esc(tier.nextTier.title) + '</b> 仅差 <b>' + tier.pointsToNext + '</b> 分'
      : '👑 已达最高段位「全校熄灯传说」！'

    const s = this._layer()
    s.classList.add('result-screen')
    s.innerHTML = '<div class="result-scroll">' +
      '<div class="panel glass result-panel">' +
        '<div class="kicker">' + esc(dormMeta.name + ' · ' + modeMeta.name) + '</div>' +
        '<h2 class="h2">' + esc(debrief?.rankTitle || debrief?.verdictTitle || '夜间巡查完成') + '</h2>' +
        '<div class="tier-medal-card">' +
          '<div class="tmc-top">' +
            '<div class="tmc-badge"><span class="tmc-code ' + tier.cssClass + '">' + tier.icon + ' ' + tier.code + '</span><span class="tmc-title">' + esc(tier.title) + '</span></div>' +
            '<div class="tmc-stage">' + esc(stageProgText) + '</div>' +
          '</div>' +
          '<div class="tmc-bar"><i style="width:' + Math.round(tier.stageRatio * 100) + '%"></i></div>' +
          '<div class="tmc-next">' + nextHint + '</div>' +
        '</div>' +
        '<div class="statgrid">' +
          '<div class="cell"><b>' + (summary.score || 0) + '</b><span>夜巡积分</span></div>' +
          '<div class="cell"><b>' + (summary.accuracyPct ?? 100) + '%</b><span>准确率</span></div>' +
          '<div class="cell"><b>第 ' + (summary.stageReached || 1) + '/' + tier.maxStage + ' ' + (summary.gameMode === 'patrol_reflex' ? '波' : '关') + '</b><span>挑战深度</span></div>' +
          (summary.gameMode === 'patrol_reflex'
            ? '<div class="cell"><b>' + (summary.correctCount || 0) + ' / ' + (summary.missedOwls || 0) + '</b><span>捕获 / 漏网</span></div>'
            : '<div class="cell"><b>' + (summary.correctCount || 0) + '</b><span>正确点亮</span></div>') +
        '</div>' +
        (rank || (myRank && myRank.rank)
          ? '<div class="rank-line">当前榜单第 <b>#' + (myRank?.rank || rank) + '</b> 名' + (myRank ? ' · 领先 ' + myRank.percentile + '% 同学' : '') + '</div>'
          : '') +
        '<div class="letter">' +
          '<div class="letter-from">AI 夜巡评语 · ' + esc(sourceLabel(aiSource)) + '</div>' +
          '<p class="letter-body">' + esc(debrief?.auntComment || debrief?.comment || '') + '</p>' +
          '<div class="letter-sign">' + esc(debrief?.deanComment || debrief?.deanNote || '') + '</div>' +
          (debrief?.sleepTip ? '<div class="note" style="margin-top:8px;">🌙 助眠小贴士：' + esc(debrief.sleepTip) + '</div>' : '') +
        '</div>' +
        (postcard ? '<img class="postcard" alt="夜巡明信片" src="' + postcard + '"/>' : '') +
        (postcard ? '<a class="btn ghost" download="light-patrol-' + Date.now() + '.png" href="' + postcard + '"><span data-icon="download"></span>保存纪念明信片</a>' : '') +
        '<div class="result-actions">' +
          '<button class="btn primary" data-act="replay"><span data-icon="replay"></span>再玩一局</button>' +
          '<button class="btn ghost" data-act="board">🏆 查看我的排名</button>' +
          '<button class="btn ghost" data-act="hub"><span data-icon="home"></span>更换宿舍/玩法</button>' +
        '</div>' +
      '</div>' +
    '</div>'
    paintIcons(s)
    qs(s, '[data-act="replay"]').onclick = () => opts.onReplay()
    qs(s, '[data-act="board"]').onclick = () => opts.onLeaderboard()
    qs(s, '[data-act="hub"]').onclick = () => opts.onHub()
  }

  // ------------------------------------------------------------- NPC Weather Cast Gallery

  /**
   * Browse all 8 campus NPCs & test weather/season outfits live.
   * @param {{ season: string, weather: string, onSeason: (s: string) => void, onWeather: (w: string) => void, onClose: Function }} opts
   */
  showNpcGallery(opts) {
    let curSeason = opts.season || 'autumn'
    let curWeather = opts.weather || 'clear'
    const s = this._layer()

    const renderGrid = () => {
      const outfitKey = outfitForEnv(curWeather, curSeason)
      const label = OUTFIT_LABELS[outfitKey] || '值班常服'
      const cards = Object.values(NPC_CATALOG).map(npc =>
        '<div class="npc-card">' +
          '<div class="npc-card-art">' + renderNpcPortraitImg(npc.id) + '</div>' +
          '<b>' + esc(npc.name) + (npc.alias ? ' · ' + esc(npc.alias) : '') + '</b>' +
          '<span>' + esc(npc.role) + ' · ' + esc(npc.propHint) + '</span>' +
        '</div>'
      ).join('')

      s.innerHTML = '<div class="panel glass wide">' +
        '<div class="panel-top-nav">' +
          backBtnHtml('back', '返回', '返回校园大厅') +
          '<div class="kicker" style="margin:0;">冬夜楼宇 · 住户人物志</div>' +
        '</div>' +
        '<h2 class="h2">全校人物换装图鉴 · ' + esc(label) + '</h2>' +
        '<div class="filter-bar">' +
          SEASONS.map(ss => '<button class="chip-sm ' + (ss.id === curSeason ? 'on' : '') + '" data-ns="' + esc(ss.id) + '">' + esc(ss.name) + '</button>').join('') +
        '</div>' +
        '<div class="filter-bar">' +
          WEATHER_CATALOG.map(ww => '<button class="chip-sm ' + (ww.id === curWeather ? 'on' : '') + '" data-nw="' + esc(ww.id) + '">' + esc(ww.name) + '</button>').join('') +
        '</div>' +
        '<div class="npc-cast-grid">' + cards + '</div>' +
        '<button class="btn ghost" data-act="back"><span data-icon="close"></span>返回校园</button>' +
      '</div>'
      paintIcons(s)
      for (const b of qsa(s, '[data-act="back"]')) b.onclick = () => opts.onClose()
      for (const b of qsa(s, '[data-ns]')) {
        b.onclick = () => {
          curSeason = b.getAttribute('data-ns') || 'autumn'
          opts.onSeason(curSeason)
          renderGrid()
        }
      }
      for (const b of qsa(s, '[data-nw]')) {
        b.onclick = () => {
          curWeather = b.getAttribute('data-nw') || 'clear'
          opts.onWeather(curWeather)
          renderGrid()
        }
      }
    }
    renderGrid()
  }

  // ------------------------------------------------------------- v3 Prologue & Intro (preserved)

  showPrologue({ onChoose }) {
    this.hideAll()
    const s = this._layer()
    const cards = MOOD_TOKENS.map((m, i) => '<button class="mood-card" data-mood="' + esc(m.id) + '">' +
      '<span class="mood-icon" data-icon="' + (MOOD_ICONS[i] || 'star') + '"></span>' +
      '<b>' + esc(m.name) + '</b>' +
      '<span class="mood-hint">' + esc(m.hint) + '</span>' +
    '</button>').join('')
    s.innerHTML = '<div class="panel glass">' +
      '<div class="kicker">今夜心境</div>' +
      '<h2 class="h2">选一件夜巡小物</h2>' +
      '<p class="lede">只影响今夜的天色与节奏</p>' +
      '<div class="mood-grid">' + cards + '</div>' +
    '</div>'
    paintIcons(s)
    for (const b of qsa(s, '.mood-card')) b.onclick = () => onChoose(b.getAttribute('data-mood'))
  }

  intro(lines, onDone) {
    this.hideAll()
    const wrap = document.createElement('div')
    wrap.id = 'intro'
    wrap.innerHTML = '<div class="intro-inner">' +
      '<div id="intro-line" class="intro-line"></div>' +
      '<button id="intro-skip" class="intro-skip">跳过 ▸</button>' +
    '</div>'
    document.body.appendChild(wrap)
    requestAnimationFrame(() => wrap.classList.add('on'))
    const lineEl = qs(wrap, '#intro-line')
    let idx = 0, typing = false, finished = false
    /** @type {any} */ let timer = 0

    const finish = () => {
      if (finished) return
      finished = true
      clearTimeout(timer)
      wrap.classList.remove('on')
      setTimeout(() => { wrap.remove(); onDone && onDone() }, 520)
    }
    const typeLine = () => {
      if (finished) return
      if (idx >= lines.length) { setTimeout(finish, 820); return }
      const text = lines[idx]
      lineEl.textContent = ''
      typing = true
      let i = 0
      const step = () => {
        if (finished) return
        if (i <= text.length) {
          lineEl.textContent = text.slice(0, i); i += 1; timer = setTimeout(step, 54)
        } else {
          typing = false; idx += 1; timer = setTimeout(typeLine, 1050)
        }
      }
      step()
    }
    wrap.addEventListener('pointerdown', e => {
      const target = e.target
      if (target instanceof HTMLElement && target.id === 'intro-skip') return
      if (typing) {
        clearTimeout(timer); typing = false; lineEl.textContent = lines[idx]; idx += 1; timer = setTimeout(typeLine, 320)
      } else finish()
    })
    qs(wrap, '#intro-skip').onclick = e => { e.stopPropagation(); finish() }
    typeLine()
  }

  // ------------------------------------------------------------------ v3 Story HUD + VN Chapter Opener

  showChapterOpener({ chapter, dormMeta, commissions, bgmState, onCycleBgm, onStart, onBack }) {
    this.hideAll()
    const bgmMeta = bgmTrackDef(bgmState?.mode || 'auto')
    const s = this._layer()
    const beatsHtml = (chapter.beats || []).map(b => {
      const npc = NPC_CATALOG[b.speakerId] || NPC_CATALOG.aunt_lin
      return '<div class="chap-beat">' +
        '<span class="cb-spk">' + esc(npc.name) + ' · ' + esc(npc.role) + '</span>' +
        '<p class="cb-line">' + esc(b.line) + '</p>' +
      '</div>'
    }).join('')

    const goalsHtml = (commissions || []).map(c => '<li>' + esc(c.label) + '</li>').join('')

    s.innerHTML = '<div class="panel glass chapter-panel">' +
      '<div class="panel-top-nav">' +
        (onBack ? backBtnHtml('back', '返回', '返回上一级页面') : '<span></span>') +
        '<div class="kicker" style="margin-bottom:0;">' + esc(chapter.kicker + ' · ' + dormMeta.shortName) + '</div>' +
        (onCycleBgm ? '<button class="chip-sm" type="button" data-act="bgm" data-bgmbadge>🎵 ' + esc(bgmState?.customTitle || bgmMeta.shortName) + '</button>' : '') +
      '</div>' +
      '<h2 class="h2" style="margin-top:8px;">' + esc(chapter.title) + '</h2>' +
      '<p class="chap-cue">' + esc(chapter.sceneCue) + '</p>' +
      '<div class="chap-beats">' + beatsHtml + '</div>' +
      '<div class="chap-rules">' +
        '<div class="cr-head">75s 内达成任意 1 项即过关</div>' +
        '<ul class="cr-goals">' + goalsHtml + '</ul>' +
        '<div class="cr-legend">' +
          '<span>✨ <b>微光</b> · 点/划亮</span>' +
          '<span>🏮 <b>信标</b> · 抉择</span>' +
          '<span>🌟 <b>星轨</b> · 连两窗</span>' +
        '</div>' +
      '</div>' +
      '<div class="dialog-actions" style="margin-top:14px;">' +
        '<button class="btn primary" type="button" data-act="go">开始第 ' + chapter.night + ' 夜</button>' +
      '</div>' +
    '</div>'
    paintIcons(s)
    if (onCycleBgm) qs(s, '[data-act="bgm"]').onclick = () => onCycleBgm()
    qs(s, '[data-act="go"]').onclick = () => onStart()
    if (onBack) for (const b of qsa(s, '[data-act="back"]')) b.onclick = () => onBack()
  }

  startNight({ night, index, count, commissions, muted, totalWindows = 24, dormMeta, bgmState, onCycleBgm, orbitLocked = true, onToggleOrbit, onResetView, onAdvanceNight, onPause, onBack, onMute, onPingCommission, onReplayTutorial }) {
    this.hideAll()
    const bgmMeta = bgmTrackDef(bgmState?.mode || 'auto')
    const hud = document.createElement('div')
    hud.id = 'hud'
    const ledger = (commissions || []).map((c, i) => '<div class="ledger-item" data-cid="' + esc(c.id || c.type) + '" data-cidx="' + i + '" title="点击在楼栋定位目标">' +
      '<span class="ledger-dot"></span>' +
      '<div class="ledger-row-main">' +
        '<span class="ledger-label">' + esc(c.label) + '</span>' +
        '<span class="ledger-count" data-count>0/' + Number(c.target || 1) + '</span>' +
      '</div>' +
      '<span class="ledger-prog"><i></i></span>' +
    '</div>').join('')

    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth <= 760
    hud.innerHTML = '<div class="hud-top hud-top-pure">' +
        '<div class="hud-left-cluster">' +
          backBtnHtml('back-hub', '返回', '返回校园大厅') +
          '<span class="hud-night-pill">第 ' + (index + 1) + '/' + count + ' 夜</span>' +
        '</div>' +
        '<div class="stats hud-stats-pure">' +
          '<div class="stat"><span class="lab">暖</span><b data-warm>0</b></div>' +
          '<div class="stat"><span class="lab">窗</span><b data-lit>0</b><span class="lab">/' + totalWindows + '</span></div>' +
          '<div class="stat combo-stat"><div class="stat-main"><span class="lab">×</span><b data-combo>0</b></div><span class="combo-decay"><i data-combobar></i></span></div>' +
          '<div class="stat time"><b data-time>' + Math.ceil(75) + '</b><span class="lab">s</span></div>' +
        '</div>' +
        '<div class="hud-actions">' +
          '<button class="iconbtn" data-act="pause" data-icon="pause" title="暂停"></button>' +
          '<button type="button" class="chip-sm hud-drawer-btn" data-act="hud-drawer" aria-expanded="false">详情 ▾</button>' +
        '</div>' +
        '<div class="hud-drawer" data-huddrawer hidden>' +
          '<div class="hud-drawer-meta">' +
            '<span class="hv4-dorm-tag">' + esc(dormMeta ? dormMeta.shortName : '17号楼') + ' · ' + esc(weatherLabel(night && night.weather)) + '</span>' +
            '<div class="warmbar"><i data-warmbar></i></div>' +
            '<span class="tier-pill tier-d" data-tier>🕯️ D · 见习点灯生</span>' +
            '<div class="flow-pill flow-state-flow" id="flow-pill" title="夜巡心流状态"><i class="flow-dot"></i><span data-flow-text>心流</span></div>' +
          '</div>' +
          '<div class="hud-drawer-tools">' +
            (onToggleOrbit ? '<button class="chip-sm ' + (orbitLocked ? 'on' : '') + '" type="button" data-act="orbit" data-orbitbadge title="固定连窗 / 自由转看">' + (orbitLocked ? '🔒 固定连窗' : '🔄 自由转看') + '</button>' : '') +
            (onResetView ? '<button class="chip-sm" type="button" data-act="reset-view" title="回正视角">↺ 回正</button>' : '') +
            (onCycleBgm ? '<button class="chip-sm" type="button" data-act="bgm" data-bgmbadge title="切换配乐">🎵 ' + esc(bgmState?.customTitle || bgmMeta.shortName) + '</button>' : '') +
            '<button class="chip-sm" type="button" data-act="rules" title="操作提示">? 指引</button>' +
            '<button class="iconbtn" data-act="mute" data-icon="' + (muted ? 'mute' : 'sound') + '" title="声音"></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ledger-dock glass" id="ledger">' +
        '<div class="ledger-head">' +
          '<span class="kicker" data-pass-status>今夜手记 0/' + (commissions || []).length + ' · 达 1 项过关</span>' +
          '<div class="ledger-head-btns">' +
            '<button class="chip-sm" type="button" data-act="next-night" style="display:none;">迎向下一夜 ▸</button>' +
            '<button class="chip-sm" type="button" data-act="collapse">' + (isCompactViewport ? '展开手记 ▴' : '收起 ▾') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ledger-body' + (isCompactViewport ? ' collapsed' : '') + '" data-lbody>' +
          '<div class="ledger-grid">' + ledger + '</div>' +
        '</div>' +
      '</div>'

    this.el.appendChild(hud)
    paintIcons(hud)
    const hudDrawerBtn = qs(hud, '[data-act="hud-drawer"]')
    const hudDrawerEl = qs(hud, '[data-huddrawer]')
    if (hudDrawerBtn && hudDrawerEl) {
      hudDrawerBtn.onclick = e => {
        e.stopPropagation()
        const opening = hudDrawerEl.hidden
        hudDrawerEl.hidden = !opening
        hudDrawerBtn.setAttribute('aria-expanded', opening ? 'true' : 'false')
        hudDrawerBtn.textContent = opening ? '收起 ▴' : '详情 ▾'
        hudDrawerBtn.classList.toggle('on', opening)
      }
    }
    qs(hud, '[data-act="back-hub"]').onclick = onBack || onPause
    requestAnimationFrame(() => hud.classList.add('on'))
    qs(hud, '[data-act="pause"]').onclick = onPause
    if (onToggleOrbit) qs(hud, '[data-act="orbit"]').onclick = () => onToggleOrbit()
    if (onResetView) qs(hud, '[data-act="reset-view"]').onclick = () => onResetView()
    if (onCycleBgm) qs(hud, '[data-act="bgm"]').onclick = () => onCycleBgm()
    qs(hud, '[data-act="mute"]').onclick = () => {
      const m = onMute()
      const btn = qs(hud, '[data-act="mute"]')
      btn.setAttribute('data-icon', m ? 'mute' : 'sound')
      paintIcons(btn.parentNode || hud)
    }

    const bodyEl = qs(hud, '[data-lbody]')
    const colBtn = qs(hud, '[data-act="collapse"]')
    if (bodyEl && colBtn) {
      colBtn.onclick = () => {
        const collapsed = bodyEl.classList.toggle('collapsed')
        colBtn.textContent = collapsed ? '展开目标 ▴' : '收起 ▾'
      }
    }

    const nextNightBtn = qs(hud, '[data-act="next-night"]')
    if (nextNightBtn && onAdvanceNight) {
      nextNightBtn.onclick = () => onAdvanceNight()
    }

    const ledgerItems = qsa(hud, '.ledger-item')
    ledgerItems.forEach(item => {
      item.onclick = () => {
        const cidx = Number(item.getAttribute('data-cidx'))
        const c = commissions && commissions[cidx]
        if (c && onPingCommission) {
          onPingCommission(c)
        }
      }
    })

    const rulesBtn = qs(hud, '[data-act="rules"]')
    if (rulesBtn) {
      rulesBtn.onclick = () => {
        if (onReplayTutorial) {
          this.toast('重播新手教学', '已为您重置教学指引')
          onReplayTutorial()
        } else {
          this.toast('默认「🔒固定连窗」不误转楼！点/划亮微光窗完成底部任意 1 项即过关', '星轨支持拖连或先后点击两窗 · 点「🔄自由转看」可转楼欣赏')
        }
      }
    }

    this.hudEl = hud
    this._warmEl = qs(hud, 'b[data-warm]')
    this._barEl = qs(hud, 'i[data-warmbar]')
    this._comboEl = qs(hud, 'b[data-combo]')
    this._comboBarEl = qs(hud, 'i[data-combobar]')
    this._comboDecayEl = qs(hud, '.combo-decay')
    this._timeEl = qs(hud, 'b[data-time]')
    this._litEl = qs(hud, 'b[data-lit]')
    this._ledger = qs(hud, '#ledger')
    this._passStatus = qs(hud, '[data-pass-status]')
    this._nextNightBtn = nextNightBtn
    this._nightTierEl = qs(hud, '[data-tier]')
    this._dirty = { sec: -1, warmth: -1, combo: -1, lit: -1 }
  }

  tick(game) {
    if (!this._timeEl || !game.night) return
    const sec = Math.ceil(game.night.timeLeft)
    if (sec !== this._dirty.sec) {
      this._dirty.sec = sec
      this._timeEl.textContent = String(sec)
      this._timeEl.classList.toggle('urgent', sec <= 10)
    }
    this.setStats(game)
    this.updateComboDecay(game)
    this.updateWindowTags(game)
  }

  updateComboDecay(game) {
    if (!this._comboBarEl || !game.night) return
    const n = game.night
    if (!n.combo || n.combo <= 0) {
      this._comboBarEl.style.setProperty('--p', '0')
      if (this._comboDecayEl) this._comboDecayEl.classList.remove('frozen')
      return
    }
    const now = performance.now()
    const frozen = Boolean(game._choiceOpen) || now <= (game._comboFreezeUntil || 0)
    if (this._comboDecayEl) this._comboDecayEl.classList.toggle('frozen', frozen)
    if (frozen) {
      this._comboBarEl.style.setProperty('--p', '1')
      return
    }
    const winMs = (n.cfg && n.cfg.comboWindowMs) || 2100
    const leftRatio = Math.max(0, Math.min(1, 1 - (now - (game._lastTap || now)) / winMs))
    this._comboBarEl.style.setProperty('--p', leftRatio.toFixed(3))
  }

  setStats(game) {
    if (!game.night) return
    const n = game.night
    if (this._warmEl && n.warmth !== this._dirty.warmth) {
      this._dirty.warmth = n.warmth
      this._warmEl.textContent = String(n.warmth)
      if (this._barEl) this._barEl.style.setProperty('--p', String(Math.min(1, n.warmth / 460)))
      if (this._nightTierEl) {
        const totalWarmth = (game.run?.totalWarmth || 0) + n.warmth
        const tier = evaluateRunTier({ gameMode: 'star_sweep', score: totalWarmth, stageReached: (n.index || 0) + 1 })
        const nextText = tier.icon + ' ' + tier.code + ' · ' + tier.title
        if (this._nightTierEl.textContent !== nextText) {
          this._nightTierEl.textContent = nextText
          this._nightTierEl.className = 'tier-pill ' + tier.cssClass
        }
      }
    }
    if (this._comboEl && n.combo !== this._dirty.combo) {
      this._dirty.combo = n.combo
      this._comboEl.textContent = String(n.combo)
    }
    if (this._litEl && n.litCount !== this._dirty.lit) {
      this._dirty.lit = n.litCount
      this._litEl.textContent = String(n.litCount)
    }
  }

  updateCommissions(items, status) {
    if (!this._ledger) return
    const list = items || []
    let doneCount = 0
    for (const item of list) {
      if (item.done) doneCount += 1
      const row = this._ledger.querySelector('[data-cid="' + String(item.id).replace(/"/g, '') + '"]')
      if (!row) continue
      const bar = row.querySelector('.ledger-prog i')
      if (bar) bar.style.setProperty('--p', String(Math.min(1, item.progress / item.target)))
      const countEl = row.querySelector('[data-count]')
      if (countEl) countEl.textContent = item.done ? '✓ ' + item.target + '/' + item.target : item.progress + '/' + item.target
      row.classList.toggle('done', item.done)
    }
    if (this._passStatus) {
      if (doneCount > 0) {
        this._passStatus.textContent = status?.allDone
          ? `🏆 全 3 项已满贯`
          : `✓ 已过关 (${doneCount}/${list.length})`
        this._passStatus.classList.add('passed')
      } else {
        this._passStatus.textContent = `目标 0/${list.length} · 达 1 项过关`
        this._passStatus.classList.remove('passed')
      }
    }
    if (this._nextNightBtn) {
      if (doneCount > 0) {
        this._nextNightBtn.style.display = 'inline-block'
        this._nextNightBtn.classList.add('on')
        this._nextNightBtn.textContent = status?.isLastNight ? '提前揭晓终局 ▸' : '提前进下一夜 ▸'
      } else {
        this._nextNightBtn.style.display = 'none'
      }
    }
  }

  stampCommission(id, label) {
    if (!this._ledger) return
    const row = this._ledger.querySelector('[data-cid="' + String(id).replace(/"/g, '') + '"]')
    if (row) {
      row.classList.add('done', 'stamped')
      const seal = document.createElement('span')
      seal.className = 'seal'
      seal.textContent = '印'
      row.appendChild(seal)
      setTimeout(() => seal.classList.add('settled'), 20)
    }
    this.toast('火漆盖章 · ' + (label || '委托完成'), '+12')
  }

  // ------------------------------------------------------------- feedback

  combo(n) {
    let c = document.getElementById('combo')
    if (!c) {
      c = document.createElement('div')
      c.id = 'combo'
      this.el.appendChild(c)
    }
    if (!n || n < 2) { c.classList.remove('show'); return }
    const words = n >= 15 ? '灯海' : n >= 10 ? '光链' : n >= 6 ? '连击' : '点亮'
    c.innerHTML = '<div class="n">×' + n + '</div><div class="t">' + words + '</div>'
    c.classList.add('show')
  }

  floatText(text, x, y, color, kind) {
    if (!this.fx) return
    const d = document.createElement('div')
    d.className = 'pop' + (kind === 'big' ? ' big' : '')
    d.textContent = text
    d.style.color = color || '#ffe7b0'
    d.style.left = x + 'px'
    d.style.top = y + 'px'
    this.fx.appendChild(d)
    const anim = d.animate([
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(0) scale(1)' },
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(-68px) scale(1.12)' }
    ], { duration: 900, easing: 'cubic-bezier(.2,.9,.25,1)' })
    anim.onfinish = () => d.remove()
  }

  shockwave(x, y) {
    if (!this.fx) return
    const d = document.createElement('div')
    d.className = 'shock'
    d.style.left = x + 'px'
    d.style.top = y + 'px'
    this.fx.appendChild(d)
    const anim = d.animate([
      { width: '12px', height: '12px', opacity: 0.9 },
      { width: '132px', height: '132px', opacity: 0 }
    ], { duration: 540, easing: 'cubic-bezier(.2,.8,.3,1)' })
    anim.onfinish = () => d.remove()
  }

  /**
   * Floating circular gold sequence badge popped during drag chains (auto-fading in 0.6s).
   * @param {number} x
   * @param {number} y
   * @param {number} count
   */
  showSequenceBadge(x, y, count) {
    if (!this.fx) return
    const BADGES = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩']
    const idx = Math.max(1, Math.min(10, Number(count) || 1))
    const char = BADGES[idx - 1]
    const d = document.createElement('div')
    d.className = 'seq-badge'
    d.textContent = char
    d.style.left = Math.round(x) + 'px'
    d.style.top = Math.round(y) + 'px'
    this.fx.appendChild(d)
    const anim = d.animate([
      { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 0 },
      { transform: 'translate(-50%, -50%) scale(1.22)', opacity: 1, offset: 0.28 },
      { transform: 'translate(-50%, calc(-50% - 18px)) scale(1.0)', opacity: 0 }
    ], { duration: 600, easing: 'cubic-bezier(.18,.85,.25,1)' })
    anim.onfinish = () => d.remove()
  }

  toast(text, gain) {
    const old = document.getElementById('toast')
    if (old) old.remove()
    const d = document.createElement('div')
    d.id = 'toast'
    d.innerHTML = '<span class="tw" data-icon="star"></span><span class="tb"><b>' + esc(text) + '</b>' + (gain ? '<em>' + esc(gain) + '</em>' : '') + '</span>'
    if (typeof window !== 'undefined' && window.innerWidth <= 720) {
      const flash = document.querySelector('.story-flash')
      if (flash) {
        const fr = flash.getBoundingClientRect()
        if (fr.height > 0) d.style.top = Math.round(fr.bottom + 8) + 'px'
      }
    }
    document.body.appendChild(d)
    paintIcons(d)
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => d.remove(), 2400)
  }

  hideHintBubble() {
    clearTimeout(this._hintBubbleTimer)
    this._hintBubbleTimer = 0
    if (this._hintBubbleDismiss) {
      window.removeEventListener('pointerdown', this._hintBubbleDismiss)
      this._hintBubbleDismiss = null
    }
    const old = document.getElementById('hint-bubble')
    if (old) old.remove()
  }

  /**
   * Show contextual tooltip speech bubble pointing at a target button/element.
   * @param {string|HTMLElement} target
   * @param {string} text
   * @param {string} [subtext]
   * @param {number} [durationMs=3200]
   */
  showHintBubble(target, text, subtext = '', durationMs = 3200) {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (!el) return
    this.hideHintBubble()

    const r = el.getBoundingClientRect()
    const bubble = document.createElement('div')
    bubble.id = 'hint-bubble'
    bubble.className = 'hint-bubble'
    bubble.innerHTML = '<div class="hint-arrow"></div><div class="hint-title">' + esc(text) + '</div>' +
      (subtext ? '<div class="hint-sub">' + esc(subtext) + '</div>' : '')
    document.body.appendChild(bubble)

    const bubbleRect = bubble.getBoundingClientRect()
    let left = r.left + r.width / 2 - bubbleRect.width / 2
    left = Math.max(12, Math.min(window.innerWidth - bubbleRect.width - 12, left))
    let top = r.bottom + 10
    if (top + bubbleRect.height > window.innerHeight - 10) {
      top = r.top - bubbleRect.height - 10
      bubble.classList.add('arrow-bottom')
    } else {
      bubble.classList.add('arrow-top')
    }
    const arrow = bubble.querySelector('.hint-arrow')
    if (arrow instanceof HTMLElement) {
      const arrowLeft = Math.max(12, Math.min(bubbleRect.width - 16, r.left + r.width / 2 - left))
      arrow.style.left = arrowLeft + 'px'
    }
    bubble.style.left = Math.round(left) + 'px'
    bubble.style.top = Math.round(top) + 'px'
    requestAnimationFrame(() => bubble.classList.add('show'))

    const dismiss = () => {
      clearTimeout(this._hintBubbleTimer)
      this._hintBubbleTimer = 0
      if (this._hintBubbleDismiss) {
        window.removeEventListener('pointerdown', this._hintBubbleDismiss)
        this._hintBubbleDismiss = null
      }
      bubble.classList.remove('show')
      setTimeout(() => bubble.remove(), 260)
    }
    this._hintBubbleDismiss = dismiss
    window.addEventListener('pointerdown', dismiss, { once: true })
    this._hintBubbleTimer = setTimeout(dismiss, durationMs)
  }

  banner(text, sub) {
    const d = document.createElement('div')
    d.className = 'lit-banner'
    d.innerHTML = '<b>' + esc(text) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '')
    this.el.appendChild(d)
    requestAnimationFrame(() => d.classList.add('show'))
    setTimeout(() => { d.classList.remove('show'); setTimeout(() => d.remove(), 520) }, 1700)
  }

  flash(kind) {
    if (!this.fx) return
    const d = document.createElement('div')
    d.className = 'screenflash ' + (kind === 'golden' ? 'golden' : 'warm')
    this.fx.appendChild(d)
    const anim = d.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 720, easing: 'ease-out' })
    anim.onfinish = () => d.remove()
  }

  // -------------------------------------------------------------- choices

  showChoice({ story, resident, whisper, onLike, onChoose, onTimeout }) {
    this.hideEncounterDock()
    this.hideChoice()
    for (const oldFlash of document.querySelectorAll('.story-flash')) oldFlash.remove()
    const oldToast = document.getElementById('toast')
    if (oldToast) oldToast.remove()
    const card = document.createElement('div')
    card.id = 'choice'
    const options = (story.choices || []).map(c => '<button class="choice-btn" data-choice="' + esc(c.id) + '">' +
      '<span class="choice-id">' + esc(c.id) + '</span><span class="choice-label">' + esc(normalizeStoryNames(c.label)) + '</span>' +
    '</button>').join('')
    const whisperHtml = whisper ? '<div class="whisper-note">' +
      '<span class="whisper-text">「' + esc(whisper.content) + '」</span>' +
      '<span class="whisper-from">· ' + esc(whisper.nickname || '远方的守夜人') + '</span>' +
      '<button class="whisper-like" data-like="' + Number(whisper.id) + '"><span data-icon="heart"></span><b>' + Number(whisper.resonances || 0) + '</b></button>' +
    '</div>' : ''

    const roomId = Number(story.roomId || (resident && resident.roomId) || 102)
    const roomArt = getMainStoryArtForRoom(roomId)
    const speakerId = ROOM_TO_SPEAKER[roomId] || 'aunt_lin'
    const npc = NPC_CATALOG[speakerId] || NPC_CATALOG.aunt_lin
    const speakerTitle = (resident && resident.name) || npc.name
    const speakerSub = (resident && resident.role) || npc.role

    card.innerHTML = '<div class="choice-card">' +
      (roomArt
        ? '<div class="choice-art-wrap">' +
            '<img class="choice-art-img" src="' + esc(roomArt) + '" alt="' + esc(speakerTitle) + '" />' +
            '<span class="choice-room-chip">' + esc(roomId) + ' 室 · 主线来信</span>' +
          '</div>'
        : '') +
      '<div class="choice-body">' +
        '<div class="choice-speaker-bar">' +
          '<div class="choice-speaker-left">' +
            renderNpcPortraitImg(speakerId, 'choice-ava') +
            '<div class="choice-speaker-meta">' +
              '<b class="choice-speaker-name">' + esc(speakerTitle) + (npc.alias ? '<em>' + esc(npc.alias) + '</em>' : '') + '</b>' +
              '<span class="choice-speaker-role">' + esc(speakerSub) + '</span>' +
            '</div>' +
          '</div>' +
          '<span class="freeze" data-choice-cd>✦ 20s</span>' +
        '</div>' +
        '<p class="choice-text">' + esc(normalizeStoryNames(story.text)) + '</p>' +
        whisperHtml +
        '<div class="choice-opts">' + options + '</div>' +
        '<div class="choice-bar"><i></i></div>' +
      '</div>' +
    '</div>'
    this.el.appendChild(card)
    paintIcons(card)
    card.classList.add('on')

    for (const b of qsa(card, '.choice-btn')) {
      b.onclick = () => {
        const id = b.getAttribute('data-choice')
        const choice = (story.choices || []).find(c => c.id === id) || story.choices[0]
        this.hideChoice()
        onChoose(choice)
      }
    }
    const likeBtn = qs(card, '[data-like]')
    if (likeBtn) {
      likeBtn.onclick = async () => {
        const n = await onLike(Number(likeBtn.getAttribute('data-like')))
        if (typeof n === 'number') qs(likeBtn, 'b').textContent = String(n)
      }
    }
    const cdEl = qs(card, '[data-choice-cd]')
    let remainSec = 20
    clearInterval(this._choiceCountdown)
    this._choiceCountdown = setInterval(() => {
      remainSec = Math.max(0, remainSec - 1)
      if (cdEl) cdEl.textContent = '✦ ' + remainSec + 's'
      if (remainSec <= 0) clearInterval(this._choiceCountdown)
    }, 1000)
    this._choiceTimer = setTimeout(() => { this.hideChoice(); onTimeout() }, 20000)
    this._choiceEl = card
  }

  hideChoice() {
    clearTimeout(this._choiceTimer)
    clearInterval(this._choiceCountdown)
    if (this._choiceEl) { this._choiceEl.remove(); this._choiceEl = null }
    const n = document.getElementById('choice')
    if (n) n.remove()
  }

  storyResult({ choiceLabel, outcome, auto, item }) {
    for (const old of document.querySelectorAll('.story-flash')) old.remove()
    const d = document.createElement('div')
    d.className = 'story-flash'
    d.innerHTML = '<div class="sf-head">' + esc(normalizeStoryNames(choiceLabel)) + (auto ? ' · 随风应下' : '') + '</div>' +
      '<div class="sf-body">' + esc(normalizeStoryNames(outcome)) + '</div>' +
      (item ? '<div class="sf-item">收进今晚的小物件：' + esc(item) + '</div>' : '')
    this.el.appendChild(d)
    requestAnimationFrame(() => d.classList.add('on'))
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 480) }, 3800)
  }

  // ------------------------------------------------------------- summaries & v3 result

  nightSummary(sum, onNext) {
    this.hideAll()
    const titles = ['螺蛳粉危机暂歇，更大的瓜要炸了', '广播忘关大社死！全楼吃瓜停不下来', '换电表前最后一夜，全楼笑完安稳睡']
    const s = this._layer()
    s.innerHTML = '<div class="panel glass center">' +
      '<div class="kicker">第 ' + sum.night + ' 晚 · ' + (sum.minPassed ? '✓ 过关达成' : '手记收尾') + '</div>' +
      '<h2 class="h2">' + esc(titles[sum.night - 1] || '灯，亮了') + '</h2>' +
      '<div class="statgrid">' +
        '<div class="cell"><b>' + sum.warmth + '</b><span>温暖</span></div>' +
        '<div class="cell"><b>' + sum.lit + '</b><span>点亮窗</span></div>' +
        '<div class="cell"><b>' + sum.maxCombo + '</b><span>最高连击</span></div>' +
        '<div class="cell"><b>' + sum.stamps + '</b><span>火漆章</span></div>' +
      '</div>' +
      '<p class="lede center">' + (sum.allLit ? '整栋楼都亮过了。' : '这一晚的光路已经被大楼记下。') + (sum.resonanceCount ? ' 你接通了 ' + sum.resonanceCount + ' 道跨窗星轨。' : '') + '</p>' +
      '<div class="commission-recap">' + (sum.commissions || []).map(c => '<span class="recap ' + (c.done ? 'on' : '') + '">' + esc(c.label) + '</span>').join('') + '</div>' +
      (sum.cliffhanger ? '<div class="cliffhanger-box"><div class="cf-tag">📖 下夜悬念预告</div><p>' + esc(sum.cliffhanger) + '</p></div>' : '') +
      '<button class="btn primary" data-act="next">' + (sum.night === sum.count ? '揭晓最终结局与信件 ▸' : '继续第 ' + (sum.night + 1) + ' 晚 · 追查真相 ▸') + '</button>' +
    '</div>'
    paintIcons(s)
    qs(s, '[data-act="next"]').onclick = onNext
  }

  showEnding({ ending, lifeEnding, run }) {
    const script = endingScript(ending.id)
    const life = lifeEnding || resolveLifeEnding(run || { endingId: ending.id })
    const d = document.createElement('div')
    d.className = 'ending-card'
    d.innerHTML = '<div class="ending-badge" data-icon="star"></div>' +
      '<div class="kicker">' + esc(life.badge) + '</div>' +
      '<h2 class="ending-name">' + esc(life.title) + '</h2>' +
      '<p class="ending-narration">' + esc(life.subtitle || script.narration) + '</p>' +
      '<div class="ending-title">此夜注脚 · ' + esc(ending.title) + '</div>' +
      '<div class="ending-motto">' + esc(script.motto) + '</div>'
    this.el.appendChild(d)
    paintIcons(d)
    requestAnimationFrame(() => d.classList.add('on'))
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 700) }, 3600)
  }

  /**
   * Render one self-contained illustrated storybook page (image + cohesive narrative copy).
   * Used identically by both end-of-run `showResult` and Hub `showSpringReunionModal`.
   * @param {any} page
   */
  _renderStoryPageHtml(page) {
    const artBlock = page.artUrl
      ? '<div class="sb-art-wrap">' +
          '<img class="sb-art-img" src="' + esc(page.artUrl) + '" alt="' + esc(page.artAlt || page.title) + '" />' +
          (page.caption ? '<span class="sb-art-cap">' + esc(page.caption) + '</span>' : '') +
        '</div>'
      : ''

    if (page.letter) {
      const l = page.letter
      return artBlock +
        '<div class="sb-copy">' +
          '<div class="sb-kicker">' + esc(page.kicker) + '</div>' +
          '<h2 class="sb-title">' + esc(page.title) + '</h2>' +
          '<div class="sb-letter-card">' +
            '<div class="sb-letter-head">' +
              renderNpcPortraitImg(page.bondRoomId || 102, 'sb-letter-ava') +
              '<div class="sb-letter-meta">' +
                '<div class="sb-letter-from">' + esc(l.fromRoom || '') + '</div>' +
                '<div class="sb-letter-sal">' + esc(l.salutation || '') + '</div>' +
              '</div>' +
            '</div>' +
            '<p class="sb-letter-body">' + esc(normalizeStoryNames(l.body || '')) + '</p>' +
            '<div class="sb-letter-sign">' + esc(l.sign || '') + '</div>' +
          '</div>' +
        '</div>'
    }

    return artBlock +
      '<div class="sb-copy' + (page.isQuoteTone ? ' is-quote' : '') + '">' +
        '<div class="sb-kicker">' + esc(page.kicker) + '</div>' +
        '<h2 class="sb-title">' + esc(page.title) + '</h2>' +
        (page.subtitle ? '<p class="sb-sub">' + esc(page.subtitle) + '</p>' : '') +
        '<div class="sb-paras">' +
          (page.paragraphs || []).map(p => '<p>' + esc(normalizeStoryNames(p)) + '</p>').join('') +
        '</div>' +
      '</div>'
  }

  /**
   * Personalized 5-page Flip-Page Storybook ending + keepsake archive curtain.
   */
  showResult(opts) {
    this.hideAll()
    const { run, records, postcard, letter, rank, aiSource, suggestedWhisper } = opts
    const dorm = dormDef(run.dormType || 'grad')
    const gridWindows = buildWindowIds(dorm.rows, dorm.cols)
    const stageReached = Math.max(1, (run.nights && run.nights.length) || 3)
    const tier = evaluateRunTier({
      gameMode: 'star_sweep',
      score: run.totalWarmth || 0,
      stageReached,
      stampsEarned: run.stampsEarned || 0
    })

    const earnedEnding = resolveLifeEnding(run)
    const earnedSet = new Set([...(records.unlockedLifeEndings || []), earnedEnding.id])
    let activeLifeId = earnedEnding.id
    let pageIdx = 0
    let whisperOpen = false
    let pickedRoom = run.bondRoomId || gridWindows[0].roomId
    let whisperDraft = ''
    let whisperStatus = { text: '', cls: '' }

    const s = this._layer()
    s.classList.add('sb-screen')
    document.body.classList.add('couple-poster-open')

    const buildBook = (lifeId) => {
      const targetRun = lifeId === earnedEnding.id
        ? run
        : {
          ...run,
          bondRoomId: lifeId === 'admitted' ? 304 : lifeId === 'beyond_exam' ? 205 : 102,
          choices: [],
          endingId: lifeId === 'admitted' ? 'ENDING_E_DAWN' : lifeId === 'beyond_exam' ? 'ENDING_D_HARMONY' : 'ENDING_B_COMPANION',
          totalWarmth: lifeId === 'admitted' ? 360 : 180
        }
      return buildEndingStorybook(targetRun, lifeId === earnedEnding.id ? letter : null)
    }

    let curBook = buildBook(activeLifeId)
    for (const p of curBook.pages) {
      if (p.artUrl) { const im = new Image(); im.src = p.artUrl }
    }

    const totalPages = 5
    const deck = document.createElement('div')
    deck.className = 'sb-deck glass'
    s.appendChild(deck)

    const renderPage = () => {
      if (!document.body.contains(s)) return
      const isKeepsake = pageIdx === totalPages - 1
      const page = !isKeepsake ? curBook.pages[pageIdx] : null

      const dotsHtml = Array.from({ length: totalPages }, (_, i) =>
        '<button type="button" class="sb-dot' + (i === pageIdx ? ' on' : '') + '" data-sbdot="' + i + '" aria-label="第 ' + (i + 1) + ' 页"></button>'
      ).join('')

      const stepLabel = isKeepsake ? '留念 · 今夜档案' : page.stepLabel
      const topAction = isKeepsake
        ? '<button type="button" class="sb-skip" data-sbgoto="0">← 重温故事</button>'
        : '<button type="button" class="sb-skip" data-sbgoto="4">收尾档案 ▸</button>'

      let stageHtml = ''
      if (!isKeepsake) {
        stageHtml = '<div class="sb-page">' + this._renderStoryPageHtml(page) + '</div>'
      } else {
        const archiveHtml = LIFE_ENDINGS.map(le => {
          const isCur = le.id === earnedEnding.id
          const isUnlocked = earnedSet.has(le.id)
          if (!isUnlocked) {
            return '<div class="sb-arch-card is-locked">' +
              '<div class="sb-arch-row"><b>🔒 ' + esc(le.tabLabel) + ' · 尚未抵达</b><span>平行终章</span></div>' +
              '<p>' + esc(le.unlockHint) + '</p>' +
            '</div>'
          }
          return '<button type="button" class="sb-arch-card is-open' + (le.id === activeLifeId ? ' on' : '') + '" data-sbopen="' + esc(le.id) + '">' +
            '<div class="sb-arch-row"><b>' + esc(le.title) + '</b><span class="sb-arch-tag">' + (isCur ? '此夜所赴' : '已解锁') + ' · 翻阅 ▸</span></div>' +
            '<p>' + esc(le.badge) + '</p>' +
          '</button>'
        }).join('')

        const pickerHtml = gridWindows.map(w =>
          '<button type="button" class="wp' + (w.roomId === pickedRoom ? ' on' : '') + '" data-pickroom="' + w.roomId + '">' + w.roomId + '</button>'
        ).join('')

        const whisperDrawerHtml = whisperOpen
          ? '<div class="sb-whisper-drawer">' +
              '<div class="window-picker" style="grid-template-columns:repeat(' + dorm.cols + ',1fr)">' + pickerHtml + '</div>' +
              '<div class="seal-row">' +
                '<input data-whisper maxlength="40" value="' + esc(whisperDraft) + '" placeholder="' + esc(suggestedWhisper || '今晚的雨很轻，祝你也做个好梦。') + '"/>' +
                '<button type="button" class="btn primary" data-act="seal">封存</button>' +
              '</div>' +
              '<div class="seal-status ' + esc(whisperStatus.cls) + '" data-status>' + esc(whisperStatus.text) + '</div>' +
            '</div>'
          : ''

        stageHtml = '<div class="sb-page sb-keepsake">' +
          '<div class="sb-rank-card">' +
            '<div class="sb-rank-left">' +
              '<span class="tmc-code ' + tier.cssClass + '">' + tier.icon + ' ' + tier.code + '</span>' +
              '<div><b>' + esc(tier.title) + ' · ' + esc(dorm.shortName) + '</b>' +
                '<span>点亮 ' + run.litTotal + ' 窗 · 温暖 ' + run.totalWarmth + ' · 火漆 ' + (run.stampsEarned || 0) + ' 枚' + (rank ? ' · 全校 #' + rank : '') + '</span></div>' +
            '</div>' +
            '<span class="sb-arch-count">终章 ' + earnedSet.size + '/3</span>' +
          '</div>' +
          '<div class="sb-arch-head">你走出的春天 · 可随时翻阅已抵达的终章</div>' +
          '<div class="sb-archive-grid">' + archiveHtml + '</div>' +
          '<div class="sb-tools-row">' +
            '<button type="button" class="chip-sm ' + (whisperOpen ? 'on' : '') + '" data-sbwhisper>✉️ 把一句微光封存进窗 ' + (whisperOpen ? '▴' : '▾') + '</button>' +
            (postcard ? '<a class="chip-sm" download="light-a-window-' + Date.now() + '.png" href="' + postcard + '">🖼️ 保存明信片</a>' : '') +
          '</div>' +
          whisperDrawerHtml +
          '<div class="sb-actions">' +
            '<button type="button" class="btn primary" data-act="replay">再来三晚</button>' +
            (opts.replayEvents && opts.replayEvents.length
              ? '<button type="button" class="btn secondary btn-replay" data-act="watch-replay" style="margin-top:0;">🎬 6秒夜巡回放</button>'
              : '<button type="button" class="btn ghost" data-act="board">🏆 查看排名</button>') +
            (opts.replayEvents && opts.replayEvents.length && opts.onLeaderboard
              ? '<button type="button" class="btn ghost" data-act="board">🏆 查看排名</button>'
              : '') +
            '<button type="button" class="btn ghost" data-act="home">回到校园</button>' +
          '</div>' +
          '<div class="sb-source-note">' + esc(sourceLabel(aiSource)) + ' · 历史最高温暖 ' + (records.bestWarmth || 0) + '</div>' +
        '</div>'
      }

      const pagerHtml = !isKeepsake
        ? '<div class="sb-pager">' +
            '<button type="button" class="btn ghost sb-prev" data-sbdir="-1"' + (pageIdx === 0 ? ' disabled' : '') + '>← 上一页</button>' +
            '<button type="button" class="btn primary sb-next" data-sbdir="1">' + esc(page.nextLabel || '下一页 →') + '</button>' +
          '</div>'
        : ''

      deck.innerHTML =
        '<div class="sb-top">' +
          '<span class="sb-step">' + (pageIdx + 1) + ' / ' + totalPages + ' · ' + esc(stepLabel) + '</span>' +
          '<div class="sb-dots">' + dotsHtml + '</div>' +
          topAction +
        '</div>' +
        '<div class="sb-stage" data-sbstage>' + stageHtml + '</div>' +
        pagerHtml

      const stageEl = qs(deck, '[data-sbstage]')
      if (stageEl) stageEl.scrollTop = 0

      for (const b of qsa(deck, '[data-sbdot]')) {
        b.onclick = () => { pageIdx = Number(b.getAttribute('data-sbdot')) || 0; renderPage() }
      }
      for (const b of qsa(deck, '[data-sbgoto]')) {
        b.onclick = () => { pageIdx = Number(b.getAttribute('data-sbgoto')) || 0; renderPage() }
      }
      for (const b of qsa(deck, '[data-sbdir]')) {
        b.onclick = () => {
          const dir = Number(b.getAttribute('data-sbdir')) || 0
          pageIdx = Math.max(0, Math.min(totalPages - 1, pageIdx + dir))
          renderPage()
        }
      }
      for (const b of qsa(deck, '[data-sbopen]')) {
        b.onclick = () => {
          const id = b.getAttribute('data-sbopen') || earnedEnding.id
          activeLifeId = id
          curBook = buildBook(id)
          pageIdx = 1
          renderPage()
        }
      }
      const wToggle = qs(deck, '[data-sbwhisper]')
      if (wToggle) {
        wToggle.onclick = () => { whisperOpen = !whisperOpen; renderPage() }
      }
      for (const pr of qsa(deck, '[data-pickroom]')) {
        pr.onclick = () => { pickedRoom = Number(pr.getAttribute('data-pickroom')) || pickedRoom; renderPage() }
      }
      const input = qs(deck, 'input[data-whisper]')
      if (input) {
        input.oninput = () => { whisperDraft = input.value }
      }
      const sealBtn = qs(deck, '[data-act="seal"]')
      if (sealBtn) {
        sealBtn.onclick = async () => {
          const content = (whisperDraft || (input ? input.value : '') || '').trim() || String(suggestedWhisper || '').trim()
          if (content.length < 6) {
            whisperStatus = { text: '再写长一点点吧', cls: 'bad' }
            renderPage()
            return
          }
          whisperStatus = { text: '正在封存…', cls: '' }
          renderPage()
          const out = await opts.onSealWhisper({ roomId: pickedRoom, content })
          if (out) {
            whisperDraft = ''
            whisperStatus = { text: '已封存进 ' + pickedRoom + ' 室，等下一个路过的人', cls: 'good' }
          } else {
            whisperStatus = { text: '暂时封存不了，稍后再试', cls: 'bad' }
          }
          renderPage()
        }
      }
      const replayBtn = qs(deck, '[data-act="replay"]')
      if (replayBtn) replayBtn.onclick = () => opts.onReplay()
      const homeBtn = qs(deck, '[data-act="home"]')
      if (homeBtn) homeBtn.onclick = () => opts.onHome()
      const watchReplayBtn = qs(deck, '[data-act="watch-replay"]')
      if (watchReplayBtn) {
        watchReplayBtn.onclick = () => this.playAcceleratedReplay(opts.replayEvents, opts.scene, opts.audio)
      }
      const boardBtn = qs(deck, '[data-act="board"]')
      if (boardBtn && opts.onLeaderboard) boardBtn.onclick = () => opts.onLeaderboard()
    }

    // Touch horizontal swipe + ArrowLeft/Right keyboard flip
    let touchX = 0
    let touchY = 0
    const onTouchStart = e => {
      const t = e.touches && e.touches[0]
      if (!t) return
      touchX = t.clientX; touchY = t.clientY
    }
    const onTouchEnd = e => {
      const t = e.changedTouches && e.changedTouches[0]
      if (!t || (e.target instanceof HTMLElement && e.target.closest('input, button, a'))) return
      const dx = t.clientX - touchX
      const dy = t.clientY - touchY
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        const dir = dx < 0 ? 1 : -1
        const next = Math.max(0, Math.min(totalPages - 1, pageIdx + dir))
        if (next !== pageIdx) { pageIdx = next; renderPage() }
      }
    }
    const onKeyDown = e => {
      if (!document.body.contains(s)) return
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return
      if (e.key === 'ArrowRight') {
        const next = Math.min(totalPages - 1, pageIdx + 1)
        if (next !== pageIdx) { e.preventDefault(); pageIdx = next; renderPage() }
      } else if (e.key === 'ArrowLeft') {
        const prev = Math.max(0, pageIdx - 1)
        if (prev !== pageIdx) { e.preventDefault(); pageIdx = prev; renderPage() }
      }
    }
    deck.addEventListener('touchstart', onTouchStart, { passive: true })
    deck.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    this._sbCleanup = () => {
      window.removeEventListener('keydown', onKeyDown)
      deck.removeEventListener('touchstart', onTouchStart)
      deck.removeEventListener('touchend', onTouchEnd)
    }

    renderPage()
  }

  // ------------------------------------------------------- collection & rank-aware leaderboard

  showCollection({ records, onClose }) {
    const unlocked = new Set(records.unlockedEndings || [])
    const tiles = endingGallery().map(e => '<div class="ending-tile ' + (unlocked.has(e.id) ? 'on' : 'locked') + '">' +
      '<span class="et-badge">' + esc(unlocked.has(e.id) ? e.badge : '？') + '</span>' +
      '<b>' + esc(unlocked.has(e.id) ? e.name : '未解锁的结局') + '</b>' +
      '<span class="et-clue">' + esc(unlocked.has(e.id) ? e.title : e.clue) + '</span>' +
    '</div>').join('')

    const residentRows = Object.keys(RESIDENT_ORDER).map(room => {
      const level = Number(records.residentBonds ? records.residentBonds[room] : 0) || 0
      const pips = [1, 2, 3].map(i => '<i class="' + (i <= level ? 'on' : '') + '"></i>').join('')
      return '<div class="resident-row"><span class="rr-name">' + esc(RESIDENT_ORDER[room]) + '</span><span class="pips">' + pips + '</span><span class="rr-bond">' + esc(bondLabel(level)) + '</span></div>'
    }).join('')

    const items = (records.items || []).length
      ? (records.items || []).map(i => '<span class="item-chip">' + esc(i) + '</span>').join('')
      : '<span class="empty">还没有收进任何小物件</span>'

    const s = this._layer()
    s.innerHTML = '<div class="panel glass wide">' +
      '<div class="panel-top-nav">' +
        backBtnHtml('back', '返回', '返回上一级页面') +
        '<div class="kicker" style="margin:0;">守夜人档案 · 结局星图</div>' +
      '</div>' +
      '<h2 class="h2">已解锁 ' + unlocked.size + ' / 6 个结局</h2>' +
      '<div class="ending-grid">' + tiles + '</div>' +
      '<div class="kicker section">住户羁绊</div>' +
      '<div class="resident-list">' + residentRows + '</div>' +
      '<div class="kicker section">物件图鉴</div>' +
      '<div class="item-list">' + items + '</div>' +
      '<button class="btn ghost" data-act="back"><span data-icon="close"></span>返回</button>' +
    '</div>'
    paintIcons(s)
    for (const b of qsa(s, '[data-act="back"]')) b.onclick = onClose
  }

  /**
   * Filterable, rank-aware leaderboard showing the player's own rank, percentile & gap.
   * @param {{ uid?: string, nickname?: string, defaultMode?: string, defaultDorm?: string, onNicknameChange?: (name: string) => void, onClose: Function }} opts
   */
  async showLeaderboard({ uid = '', nickname = '', defaultMode = '', defaultDorm = '', onNicknameChange, onClose }) {
    /** @type {'all'|'tonight'} */
    let scope = 'all'
    let mode = defaultMode
    let dormType = defaultDorm
    let curNick = nickname || generateCampusNickname()

    const s = this._layer()
    s.innerHTML = '<div class="panel glass wide">' +
      '<div class="panel-top-nav">' +
        backBtnHtml('back', '返回', '返回上一级页面') +
        '<div class="kicker" style="margin:0;">CAMPUS NIGHT PATROL LEADERBOARD</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<h2 class="h2" style="margin:6px 0;">全校夜巡排行榜</h2>' +
        '<div class="nick-inline">' +
          '<span>我的代号</span>' +
          '<input data-nick maxlength="8" value="' + esc(curNick) + '" />' +
          '<button class="nick-dice" type="button" data-act="rand">🎲</button>' +
        '</div>' +
      '</div>' +
      '<div data-myrank></div>' +
      '<div class="filter-bar" data-scope>' +
        '<button class="chip-sm on" data-val="all">全部记录</button>' +
        '<button class="chip-sm" data-val="tonight">今晚</button>' +
      '</div>' +
      '<div class="filter-bar" data-modes>' +
        '<button class="chip-sm ' + (!mode ? 'on' : '') + '" data-val="">全部小游戏</button>' +
        GAME_MODES.map(m => '<button class="chip-sm ' + (m.id === mode ? 'on' : '') + '" data-val="' + esc(m.id) + '">' + esc(m.shortName) + '</button>').join('') +
      '</div>' +
      '<div class="filter-bar" data-dorms>' +
        '<button class="chip-sm ' + (!dormType ? 'on' : '') + '" data-val="">全部宿舍楼</button>' +
        DORM_TYPES.map(d => '<button class="chip-sm ' + (d.id === dormType ? 'on' : '') + '" data-val="' + esc(d.id) + '">' + esc(d.shortName) + '</button>').join('') +
      '</div>' +
      '<div class="board" data-body><div class="empty">正在读取排行榜…</div></div>' +
      '<button class="btn ghost" data-act="back"><span data-icon="close"></span>返回</button>' +
    '</div>'
    paintIcons(s)
    for (const b of qsa(s, '[data-act="back"]')) b.onclick = onClose

    const nickInput = /** @type {HTMLInputElement} */ (qs(s, 'input[data-nick]'))
    nickInput.onchange = () => {
      curNick = nickInput.value.trim().slice(0, 8) || generateCampusNickname()
      nickInput.value = curNick
      if (onNicknameChange) onNicknameChange(curNick)
    }
    qs(s, '[data-act="rand"]').onclick = () => {
      curNick = generateCampusNickname()
      nickInput.value = curNick
      if (onNicknameChange) onNicknameChange(curNick)
    }

    const myRankEl = qs(s, '[data-myrank]')
    const body = qs(s, '[data-body]')

    const loadBoard = async () => {
      body.innerHTML = '<div class="empty">正在刷新排名…</div>'
      const data = await fetchLeaderboardWithRank({ scope, limit: 20, mode, dormType, uid })
      if (data.myRank) {
        const mr = data.myRank
        const myTier = evaluateRunTier({
          gameMode: mr.gameMode || mode || 'memory_sequence',
          score: mr.bestScore,
          stageReached: mr.bestStage,
          accuracyPct: mr.bestAccuracy
        })
        const myMilestone = formatStageMilestone(mr.gameMode || mode || 'memory_sequence', mr.bestStage, mr.bestAccuracy)
        const aheadTier = mr.rank > 1 ? evaluateRunTier({
          gameMode: mr.gameMode || mode || 'memory_sequence',
          score: mr.bestScore + (mr.nextGap || 0),
          stageReached: mr.nextStage || mr.bestStage
        }) : null
        const aheadMilestone = mr.rank > 1 && mr.nextStage
          ? formatStageMilestone(mr.gameMode || mode || 'memory_sequence', mr.nextStage, mr.nextAccuracy || 0)
          : ''
        const gapHtml = mr.rank === 1
          ? '👑 当前榜首'
          : ('距 #' + (mr.rank - 1) + (aheadTier ? ' [' + aheadTier.code + (aheadMilestone ? ' · ' + esc(aheadMilestone) : '') + ']' : '') + ' 差 ' + mr.nextGap + ' 分')

        myRankEl.innerHTML = '<div class="my-rank-card">' +
          '<div class="mrc-num">#' + mr.rank + '</div>' +
          '<div class="mrc-meta">' +
            '<b>📌 我的当前排名 · <span class="tier-chip ' + myTier.cssClass + '">' + myTier.icon + ' ' + myTier.code + '</span> ' + esc(mr.nickname || curNick) + '（第 ' + mr.rank + ' / ' + mr.total + ' 名）</b>' +
            '<span>' + esc(myTier.title) + ' · ' + esc(myMilestone) + ' · 最高 ' + mr.bestScore + ' 分 · 准 ' + mr.bestAccuracy + '% · 领先 ' + mr.percentile + '% 同学</span>' +
          '</div>' +
          '<div class="mrc-gap">' + gapHtml + '</div>' +
        '</div>'
      } else if (data.offline) {
        myRankEl.innerHTML = '<div class="my-rank-card">' +
          '<div class="mrc-num">☁</div>' +
          '<div class="mrc-meta">' +
            '<b>📡 当前为离线 / 纯前端体验模式 · ' + esc(curNick) + '</b>' +
            '<span>五大玩法、本地存档、手写全结局与自带 DeepSeek Key 直连 AI 均可完整使用；全服排行与流光留声机需访问在线云端版</span>' +
          '</div>' +
          '<div class="mrc-gap"><a href="https://game.xiaoxin.email/" target="_blank" rel="noopener noreferrer" style="color:#ffd88a;text-decoration:underline;">前往在线云端版 ↗</a></div>' +
        '</div>'
      } else {
        myRankEl.innerHTML = '<div class="my-rank-card">' +
          '<div class="mrc-num">—</div>' +
          '<div class="mrc-meta">' +
            '<b>📌 我的当前排名 · ' + esc(curNick) + '（暂无此筛选成绩）</b>' +
            '<span>完成一局当前玩法或切换筛选条件后，这里会立刻显示你的段位、关数与排名</span>' +
          '</div>' +
          '<div class="mrc-gap">共 ' + data.totalEntries + ' 条成绩</div>' +
        '</div>'
      }

      if (data.offline) {
        body.innerHTML = '<div class="empty">离线静态包不包含全服排行榜服务；如需查看实时排行与全校留声墙，请访问 <a href="https://game.xiaoxin.email/" target="_blank" rel="noopener noreferrer" style="color:#ffd88a;text-decoration:underline;">https://game.xiaoxin.email/</a></div>'
        return
      }
      if (!data.items.length) {
        body.innerHTML = '<div class="empty">这个分榜还没有人挑战过，快去拿下第一名吧！</div>'
        return
      }
      body.innerHTML = data.items.map((it, i) => {
        const rk = it.rank || (i + 1)
        const mName = gameModeDef(it.gameMode).shortName
        const dName = dormDef(it.dormType).shortName
        const isMe = it.rank && data.myRank && it.rank === data.myRank.rank && it.nickname === data.myRank.nickname
        const rowScore = Number(it.score || it.total_warmth || 0)
        const rowTier = evaluateRunTier({
          gameMode: it.gameMode,
          score: rowScore,
          stageReached: it.stageReached || 1,
          accuracyPct: it.accuracyPct || 0
        })
        const rowMilestone = formatStageMilestone(it.gameMode, it.stageReached || 1, it.accuracyPct || 0)
        return '<div class="row ' + (rk <= 3 ? 'top' : '') + (isMe ? ' me' : '') + '">' +
          '<span class="rk">#' + rk + '</span>' +
          '<span class="tier-chip ' + rowTier.cssClass + '" title="' + esc(rowTier.title) + '">' + rowTier.code + '</span>' +
          '<span class="nm">' + esc(it.nickname) + ' <em style="color:#8f9ebe;font-style:normal;font-size:11px;">[' + esc(mName) + ' · ' + esc(dName) + ']</em></span>' +
          '<span class="sc"><span class="board-milestone">' + esc(rowMilestone) + (it.accuracyPct ? (' · 准 ' + Math.round(it.accuracyPct) + '%') : '') + '</span><b>' + rowScore + '</b> 分</span>' +
        '</div>'
      }).join('')
    }

    const bindGroup = (sel, setter) => {
      const container = qs(s, sel)
      for (const b of qsa(container, '.chip-sm')) {
        b.onclick = () => {
          for (const o of qsa(container, '.chip-sm')) o.classList.remove('on')
          b.classList.add('on')
          setter(b.getAttribute('data-val') || '')
          loadBoard()
        }
      }
    }
    bindGroup('[data-scope]', v => { scope = v || 'all' })
    bindGroup('[data-modes]', v => { mode = v })
    bindGroup('[data-dorms]', v => { dormType = v })

    await loadBoard()
  }

  showWhisperWall({ whispers, onLike, onClose }) {
    const rows = (whispers || []).length
      ? whispers.map(w => '<div class="wall-row">' +
          '<span class="wr-room">' + Number(w.roomId) + '</span>' +
          '<div class="wr-body"><div class="wr-text">「' + esc(w.content) + '」</div><div class="wr-from">' + esc(w.nickname) + '</div></div>' +
          '<button class="whisper-like" data-like="' + Number(w.id) + '"><span data-icon="heart"></span><b>' + Number(w.resonances || 0) + '</b></button>' +
        '</div>').join('')
      : '<div class="empty">还没有人留下声音</div>'
    const s = this._layer()
    s.innerHTML = '<div class="panel glass wide">' +
      '<div class="panel-top-nav">' +
        backBtnHtml('back', '返回', '返回上一级页面') +
        '<div class="kicker" style="margin:0;">流光留声机</div>' +
      '</div>' +
      '<h2 class="h2">别人留在窗户上的话</h2>' +
      '<div class="wall-list">' + rows + '</div>' +
      '<button class="btn ghost" data-act="back"><span data-icon="close"></span>返回</button>' +
    '</div>'
    paintIcons(s)
    for (const b of qsa(s, '[data-act="back"]')) b.onclick = onClose
    for (const b of qsa(s, '[data-like]')) {
      b.onclick = async () => {
        const n = await onLike(Number(b.getAttribute('data-like')))
        if (typeof n === 'number') qs(b, 'b').textContent = String(n)
      }
    }
  }

  showKeyDialog({ status, onVerify, onClose }) {
    const s = this._layer()
    s.innerHTML = '<div class="panel glass small">' +
      '<div class="panel-top-nav">' +
        backBtnHtml('back', '返回', '返回上一级页面') +
        '<div class="kicker" style="margin:0;">AI 模式</div>' +
      '</div>' +
      '<h2 class="h2">评审 / 自带 DeepSeek Key</h2>' +
      '<p class="lede small">填一个 DeepSeek Key，浏览器会直接连 api.deepseek.com。Key 只存在这一页的内存里，不写本地存储，也不发到本服。</p>' +
      '<div class="key-state ' + (status && status.enabled ? 'on' : '') + '" data-state>' + (status && status.enabled ? '✓ 已启用浏览器直连模式（Key 仅驻留内存）' : '当前为云端智能体模式') + '</div>' +
      '<input data-key type="password" spellcheck="false" placeholder="sk-..." autocomplete="off"/>' +
      '<div class="dialog-actions"><button class="btn primary" data-act="verify">验证并启用</button><button class="btn ghost" data-act="back">返回</button></div>' +
      '<div class="seal-status" data-msg></div>' +
      '<div class="note">也可以直接开始游戏：云端模式会用本服的智能体管线，离线时自动使用手写剧本。</div>' +
    '</div>'
    paintIcons(s)
    for (const b of qsa(s, '[data-act="back"]')) b.onclick = onClose
    const input = qs(s, 'input[data-key]')
    const msg = qs(s, '[data-msg]')
    qs(s, '[data-act="verify"]').onclick = async () => {
      msg.textContent = '正在用最小请求验证…'; msg.className = 'seal-status'
      const res = await onVerify(input.value, undefined)
      msg.textContent = res.message
      msg.className = 'seal-status ' + (res.ok ? 'good' : 'bad')
      if (res.ok) {
        const state = qs(s, '[data-state]')
        state.textContent = '✓ 已启用浏览器直连模式（Key 仅驻留内存）'
        state.classList.add('on')
        input.value = ''
      }
    }
  }

  /**
   * Lazily load and present the in-app project specification & player manual modal.
   * @param {{ initialTab?: 'overview' | 'spec' | 'manual', onClose?: () => void, onEnterGame?: () => void, onQuickAction?: (act: string) => void }} [opts]
   */
  async showDocsModal({ initialTab = 'overview', onClose, onEnterGame, onQuickAction } = {}) {
    const s = this._layer()
    s.classList.add('docs-screen')
    s.innerHTML = '<div class="panel glass small"><div class="spin"></div><h2 class="h2">正在打开作品说明</h2><p class="lede center">载入评审白皮书与玩家完整手册</p></div>'
    try {
      const { mountDocsModal } = await import('./docs-modal.js')
      if (!s.isConnected) return
      mountDocsModal({ container: s, initialTab, onClose, onEnterGame, onQuickAction })
    } catch {
      if (!s.isConnected) return
      s.innerHTML = '<div class="panel glass small"><h2 class="h2">文档模块载入失败</h2><p class="lede small">请刷新页面后重试。</p><button class="btn ghost" data-act="back">返回</button></div>'
      qs(s, '[data-act="back"]').onclick = () => { if (onClose) onClose() }
    }
  }

  /**
   * Present a keepsake evening campus postcard rendered from the live 3D diorama snapshot.
   * @param {{
   *   imageDataUrl: string, dormName: string, seasonName: string, weatherName: string,
   *   nickname: string, litCount: number, totalWindows: number, onClose?: () => void
   * }} opts
   */
  showPostcardModal({ imageDataUrl, dormName, seasonName, weatherName, nickname, litCount, totalWindows, onClose }) {
    const s = this._layer()
    const stampDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
    s.innerHTML =
      '<div class="panel glass wide">' +
        '<div class="panel-top-nav">' +
          backBtnHtml('close-postcard', '返回', '返回上一级页面') +
          '<span class="kicker" style="margin:0;">CAMPUS KEEPSAKE POSTCARD</span>' +
        '</div>' +
        '<h2 class="h2">📸 晚安明信片</h2>' +
        '<p class="lede small">' + esc(dormName) + ' · ' + esc(seasonName) + ' · ' + esc(weatherName) + ' · ' + esc(litCount) + '/' + esc(totalWindows) + ' 窗</p>' +
        '<div class="postcard-stage">' +
          '<canvas class="postcard-canvas" width="1040" height="700"></canvas>' +
        '</div>' +
        '<div class="dialog-actions" style="justify-content:center;">' +
          '<button class="btn primary" data-act="save-postcard">💾 保存 PNG</button>' +
          '<button class="btn ghost" data-act="close-postcard">返回</button>' +
        '</div>' +
      '</div>'
    paintIcons(s)

    const canvas = /** @type {HTMLCanvasElement} */ (qs(s, '.postcard-canvas'))
    const ctx = canvas.getContext('2d')
    const renderCard = photo => {
      if (!ctx) return
      ctx.fillStyle = '#f6ebd2'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.strokeStyle = '#b9894d'
      ctx.lineWidth = 4
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36)

      ctx.fillStyle = '#151c36'
      ctx.fillRect(42, 42, 956, 486)
      if (photo && photo.width > 0 && photo.height > 0) {
        const scale = Math.max(956 / photo.width, 486 / photo.height)
        const dw = photo.width * scale
        const dh = photo.height * scale
        const dx = 42 + (956 - dw) * 0.5
        const dy = 42 + (486 - dh) * 0.5
        ctx.save()
        ctx.beginPath()
        ctx.rect(42, 42, 956, 486)
        ctx.clip()
        ctx.drawImage(photo, dx, dy, dw, dh)
        ctx.restore()
      }

      ctx.fillStyle = '#472a15'
      ctx.font = 'bold 28px "Songti SC", "Noto Serif SC", serif'
      ctx.fillText('今晚，亮一盏灯 · ' + dormName, 48, 578)
      ctx.fillStyle = '#6c4829'
      ctx.font = '18px "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.fillText(`${seasonName} · ${weatherName} · 守夜人「${nickname}」 · 共亮 ${litCount}/${totalWindows} 扇暖窗`, 48, 616)
      ctx.fillStyle = '#8b6138'
      ctx.font = 'italic 16px "Songti SC", "Noto Serif SC", serif'
      ctx.fillText('“总有一扇为你留着的微光，陪你走过今晚的校园星夜。” — ' + stampDate, 48, 654)

      ctx.save()
      ctx.translate(930, 608)
      ctx.rotate(-0.14)
      ctx.strokeStyle = 'rgba(176, 66, 48, 0.86)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, 0, 44, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(176, 66, 48, 0.88)'
      ctx.font = 'bold 14px "Songti SC", serif'
      ctx.textAlign = 'center'
      ctx.fillText('夜巡纪念', 0, -4)
      ctx.font = '12px sans-serif'
      ctx.fillText('LIGHT A WINDOW', 0, 16)
      ctx.restore()
    }

    if (imageDataUrl) {
      const img = new Image()
      img.onload = () => renderCard(img)
      img.onerror = () => renderCard(null)
      img.src = imageDataUrl
    } else {
      renderCard(null)
    }

    qs(s, '[data-act="save-postcard"]').onclick = () => {
      const link = document.createElement('a')
      link.download = `light-a-window-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    }
    for (const b of qsa(s, '[data-act="close-postcard"]')) {
      b.onclick = () => {
        this.hideAll()
        if (onClose) onClose()
      }
    }
  }

  /**
   * Interactive 3D Campus Cat Status Panel (view name, location, status bars, pet & feed).
   * @param {{
   *   cat: any, allCats: any[],
   *   onSelectCat?: (catId: string) => any,
   *   onPet?: (catId: string) => any,
   *   onFeed?: (catId: string) => any,
   *   onFocusCat?: (catId: string) => void,
   *   onClose?: () => void
   * }} opts
   */
  showCatModal({ cat, allCats = [], onSelectCat, onPet, onFeed, onFocusCat, onClose }) {
    this.hideEncounterDock()
    this.hideCatFocusBar()
    const s = this._layer()
    s.classList.add('couple-poster-screen')
    document.body.classList.add('couple-poster-open')
    let current = cat

    const closeModal = (skipOnClose = false) => {
      document.body.classList.remove('couple-poster-open')
      window.removeEventListener('keydown', onKeyDown)
      s.remove()
      this._cur = null
      if (!skipOnClose && onClose) onClose()
    }
    /** @param {KeyboardEvent} e */
    const onKeyDown = e => {
      if (e.key === 'Escape') { e.preventDefault(); closeModal() }
    }
    window.addEventListener('keydown', onKeyDown)
    s.addEventListener('click', e => { if (e.target === s) closeModal() })

    const renderBody = () => {
      const chips = allCats.map(item =>
        '<button type="button" class="chip-sm ' + (item.id === current.id ? 'on' : '') + '" data-cattab="' + esc(item.id) + '">' +
          '🐾 ' + esc(item.name) + ' · ' + esc(item.breed.split('（')[0]) +
        '</button>'
      ).join('')

      const catArtUrl = getCampusVignetteDataUrl(current.id)
      s.innerHTML =
        '<div class="panel glass cat-modal-panel">' +
          '<div class="cat-switcher">' + chips + '</div>' +
          (catArtUrl
            ? '<div class="cat-vignette-frame"><img class="cat-vignette-img" src="' + catArtUrl + '" alt="' + esc(current.name) + ' · 冬夜校园随拍" /></div>'
            : '') +
          '<div class="cat-head">' +
            '<div class="cat-avatar">' + renderCatPortraitSvg(current.id) + '</div>' +
            '<div class="cat-meta">' +
              '<div class="cat-meta-row"><h2 class="cat-name">' + esc(current.name) + '</h2><span class="cat-breed">' + esc(current.breed) + '</span></div>' +
              '<div class="cat-spot">📍 ' + esc(current.spotName) + '</div>' +
            '</div>' +
          '</div>' +
          '<p class="cat-bio">' + esc(current.bio) + '</p>' +
          '<div class="cat-mood" data-catmood>' + esc(current.moodText) + '</div>' +
          '<div class="cat-bars">' +
            '<div class="cat-bar-row"><span>🔥 暖意</span><span class="cat-bar-track"><i class="cat-bar-fill warmth" style="width:' + current.warmth + '%"></i></span><b>' + current.warmth + '</b></div>' +
            '<div class="cat-bar-row"><span>🐟 饱腹</span><span class="cat-bar-track"><i class="cat-bar-fill fullness" style="width:' + current.fullness + '%"></i></span><b>' + current.fullness + '</b></div>' +
            '<div class="cat-bar-row"><span>💛 亲密</span><span class="cat-bar-track"><i class="cat-bar-fill bond" style="width:' + current.bond + '%"></i></span><b>' + current.bond + '</b></div>' +
          '</div>' +
          '<div class="cat-actions">' +
            '<button type="button" class="btn primary" data-act="pet">🤍 轻轻摸摸它</button>' +
            '<button type="button" class="btn secondary" data-act="feed">🐟 递一小块鱼干</button>' +
          '</div>' +
          '<div class="cat-actions" style="margin-top:8px;">' +
            '<button type="button" class="btn ghost" data-act="focus-cat">🐾 走近看看它</button>' +
            '<button type="button" class="btn ghost" data-act="close-cat">悄悄离开</button>' +
          '</div>' +
        '</div>'

      for (const tab of qsa(s, '[data-cattab]')) {
        tab.onclick = () => {
          const nextId = tab.getAttribute('data-cattab') || ''
          const nextSnap = onSelectCat ? onSelectCat(nextId) : allCats.find(item => item.id === nextId)
          if (nextSnap) {
            current = nextSnap
            renderBody()
          }
        }
      }
      qs(s, '[data-act="pet"]').onclick = () => {
        if (!onPet) return
        const nextSnap = onPet(current.id)
        if (nextSnap) {
          current = nextSnap
          renderBody()
        }
      }
      qs(s, '[data-act="feed"]').onclick = () => {
        if (!onFeed) return
        const nextSnap = onFeed(current.id)
        if (nextSnap) {
          current = nextSnap
          renderBody()
        }
      }
      qs(s, '[data-act="focus-cat"]').onclick = () => {
        const targetId = current.id
        closeModal(true)
        if (onFocusCat) onFocusCat(targetId)
      }
      qs(s, '[data-act="close-cat"]').onclick = () => closeModal(false)
    }
    renderBody()
  }

  /**
   * Non-blocking floating random encounter card shown during gameplay.
   * @param {{
   *   title: string, badge?: string, speakerId?: string, roomId?: number, eventKey?: string, line: string,
   *   choices?: Array<{ id: string, label: string, onPick?: () => void }>,
   *   durationMs?: number
   * }} opts
   */
  showEncounterDock({ title, badge = '', speakerId = 'aunt_lin', eventKey = '', line, choices = [], durationMs = 6400 }) {
    if (document.getElementById('choice')) return
    this.hideEncounterDock()
    const d = document.createElement('div')
    d.id = 'encounter-dock'
    const artUrl = getEncounterArt(eventKey || title)
    const npc = NPC_CATALOG[speakerId] || NPC_CATALOG.aunt_lin
    const portrait = renderNpcPortraitImg(npc.id, 'enc-ava')
    const btns = choices.length
      ? '<div class="enc-btns">' + choices.map((c, idx) =>
          '<button type="button" class="enc-cta ' + (idx === 0 ? 'primary' : 'ghost') + '" data-encchoice="' + esc(c.id) + '">' + esc(c.label) + '</button>'
        ).join('') + '</div>'
      : ''
    d.innerHTML =
      (artUrl
        ? '<div class="enc-art-banner">' +
            '<img class="enc-art-img" src="' + esc(artUrl) + '" alt="' + esc(title) + '" />' +
            '<button type="button" class="enc-close" data-encclose aria-label="收起">×</button>' +
          '</div>'
        : '') +
      '<div class="enc-inner">' +
        '<div class="enc-head">' +
          portrait +
          '<div class="enc-meta">' +
            '<span class="enc-title">' + esc(title) + '</span>' +
            '<span class="enc-spk">' + esc(npc.name) + (npc.alias ? ' · ' + esc(npc.alias) : '') + '</span>' +
          '</div>' +
          (badge ? '<span class="enc-badge">' + esc(badge) + '</span>' : '') +
        '</div>' +
        '<p class="enc-line">' + esc(line) + '</p>' +
        btns +
      '</div>'
    document.body.appendChild(d)
    requestAnimationFrame(() => d.classList.add('on'))

    const closeBtn = qs(d, '[data-encclose]')
    if (closeBtn) closeBtn.onclick = () => this.hideEncounterDock()
    for (const btn of qsa(d, '[data-encchoice]')) {
      btn.onclick = () => {
        const id = btn.getAttribute('data-encchoice')
        const found = choices.find(c => c.id === id)
        this.hideEncounterDock()
        if (found && found.onPick) found.onPick()
      }
    }
    this._encounterTimer = setTimeout(() => this.hideEncounterDock(), durationMs)
  }

  hideEncounterDock() {
    clearTimeout(this._encounterTimer)
    this._encounterTimer = null
    const old = document.getElementById('encounter-dock')
    if (old) old.remove()
  }

  // ---------------------------------------------------------------- chrome

  coach(text, x, y, diam = 64) {
    if (!this._coachEl) {
      this._coachEl = document.createElement('div')
      this._coachEl.id = 'coach'
      this._coachEl.innerHTML = '<div class="ring"></div><div class="ct"></div>'
      document.body.appendChild(this._coachEl)
    }
    const r = Math.max(48, Math.round(diam || 64))
    const ring = qs(this._coachEl, '.ring')
    const ct = qs(this._coachEl, '.ct')
    ring.style.width = r + 'px'
    ring.style.height = r + 'px'
    ct.textContent = text
    ct.style.top = -(Math.round(r / 2) + 12) + 'px'
    const vw = window.innerWidth || 390
    const halfLabel = Math.min(110, Math.max(66, (ct.offsetWidth || 156) * 0.5))
    const clampedX = Math.max(halfLabel + 10, Math.min(vw - halfLabel - 10, x))
    ct.style.left = Math.round(clampedX - x) + 'px'
    this._coachEl.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)'
    this._coachEl.classList.add('on')
  }

  hideCoach() {
    if (this._coachEl) { this._coachEl.remove(); this._coachEl = null }
  }

  /**
   * Show or update the tutorial overlay card and gesture visualization.
   * @param {Object} options
   * @param {string|number} options.step
   * @param {string} options.title
   * @param {string} [options.desc]
   * @param {string} [options.text]
   * @param {() => void} [options.onSkip]
   */
  showTutorialOverlay({ step, title, desc, text, onSkip }) {
    const existing = document.getElementById('tut-overlay')
    if (existing && existing !== this._tutOverlayEl) existing.remove()
    if (!this._tutOverlayEl || !this._tutOverlayEl.parentNode) {
      this._tutOverlayEl = document.createElement('div')
      this._tutOverlayEl.id = 'tut-overlay'
      this._tutOverlayEl.className = 'tut-overlay'
      this._tutOverlayEl.innerHTML =
        '<div class="tut-card">' +
          '<div class="tut-step-badge"></div>' +
          '<div class="tut-title"></div>' +
          '<div class="tut-desc"></div>' +
          '<button class="tut-skip-btn" type="button">跳过教程 ▸</button>' +
        '</div>' +
        '<svg class="tut-gesture-svg" id="tut-gesture-svg"></svg>'
      this.root.appendChild(this._tutOverlayEl)
      this._tutSvgKey = ''
      this._tutHandEl = null
    }

    const card = qs(this._tutOverlayEl, '.tut-card')
    if (card) card.classList.remove('tut-pulse')
    const badgeEl = qs(card, '.tut-step-badge')
    const titleEl = qs(card, '.tut-title')
    const descEl = qs(card, '.tut-desc')
    const skipBtn = qs(card, '.tut-skip-btn')
    const svg = qs(this._tutOverlayEl, '#tut-gesture-svg')

    // Never leave Step 2's SVG path/hand frozen on screen during Step 1 or Step 3
    if (svg && step !== 'step2_drag' && step !== 2) {
      svg.innerHTML = ''
      this._tutSvgKey = ''
      this._tutHandEl = null
    }

    if (badgeEl) {
      let badgeText = '新手教学'
      if (step === 'step1_tap' || step === 1) badgeText = '新手教学 1/3 · 点亮'
      else if (step === 'step2_drag' || step === 2) badgeText = '新手教学 2/3 · 拖连'
      else if (step === 'step3_bridge' || step === 3) badgeText = '新手教学 3/3 · 星桥'
      badgeEl.textContent = badgeText
    }
    if (titleEl) titleEl.textContent = title || ''
    if (descEl) descEl.textContent = desc || text || ''
    if (skipBtn && onSkip) {
      skipBtn.onclick = (e) => {
        e.stopPropagation()
        onSkip()
      }
    }
  }

  /**
   * Trigger inactivity pulse reminder on tutorial card.
   * @param {string} [text]
   */
  pulseTutorialInactivity(text) {
    if (!this._tutOverlayEl) return
    const card = qs(this._tutOverlayEl, '.tut-card')
    if (!card) return
    card.classList.add('tut-pulse')
    if (text) {
      const descEl = qs(card, '.tut-desc')
      if (descEl) descEl.textContent = text
    }
  }

  /**
   * Render or update SVG trajectory demonstration for step 2 (drag ①->②->③).
   * Reuses the static SVG path & badges across frames, updating only the hand <g> transform/opacity.
   * @param {Array<{ x: number, y: number, w?: number, h?: number }>} points
   * @param {number} [timeSec=0]
   */
  updateTutorialGesture(points, timeSec = 0) {
    if (!this._tutOverlayEl) return
    const svg = qs(this._tutOverlayEl, '#tut-gesture-svg')
    if (!svg) return

    if (!Array.isArray(points) || points.length < 2) {
      if (this._tutSvgKey) {
        svg.innerHTML = ''
        this._tutSvgKey = ''
        this._tutHandEl = null
      }
      return
    }

    const p0 = points[0]
    const p1 = points[1]
    const p2 = points[2] || points[points.length - 1]
    const key = points.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join('|')

    if (key !== this._tutSvgKey) {
      this._tutSvgKey = key
      const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${Math.round(p.x)} ${Math.round(p.y)}`).join(' ')
      const badgesHtml = points.map((p, i) => {
        const num = ['①', '②', '③', '④'][i] || (i + 1)
        return `<g transform="translate(${Math.round(p.x)}, ${Math.round(p.y)})">` +
          `<circle r="18" fill="rgba(18, 14, 32, 0.82)" stroke="rgba(255, 215, 120, 0.85)" stroke-width="2"/>` +
          `<text text-anchor="middle" dominant-baseline="central" fill="#fff5d0" font-size="14" font-weight="bold">${num}</text>` +
        `</g>`
      }).join('')

      svg.innerHTML =
        `<path d="${pathD}" fill="none" stroke="rgba(255, 215, 120, 0.30)" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="${pathD}" fill="none" stroke="rgba(255, 224, 140, 0.88)" stroke-width="3" stroke-dasharray="6,4" stroke-linecap="round"/>` +
        badgesHtml +
        `<g transform="translate(${Math.round(p0.x)}, ${Math.round(p0.y)}) scale(1)" opacity="1">` +
          `<circle r="24" fill="rgba(255, 220, 130, 0.16)" stroke="rgba(255, 230, 150, 0.85)" stroke-width="2"/>` +
          `<path d="M 0 0 L 8 22 L 3 20 L 0 27 L -3 20 L -8 22 Z" fill="#fff" stroke="#ffcc66" stroke-width="1.5" transform="rotate(-25) translate(0, -6)" />` +
        `</g>`
      this._tutHandEl = svg.querySelector('g:last-child')
    }

    const period = 2.2
    const phase = (timeSec % period) / period
    let handX = p0.x
    let handY = p0.y
    let handScale = 1.0
    let handOpacity = 1.0

    if (phase < 0.2) {
      const sub = phase / 0.2
      handScale = 1.0 - 0.15 * Math.sin(sub * Math.PI)
    } else if (phase < 0.55) {
      const sub = (phase - 0.2) / 0.35
      const ease = sub * sub * (3 - 2 * sub)
      handX = p0.x + (p1.x - p0.x) * ease
      handY = p0.y + (p1.y - p0.y) * ease
    } else if (phase < 0.85) {
      const sub = (phase - 0.55) / 0.30
      const ease = sub * sub * (3 - 2 * sub)
      handX = p1.x + (p2.x - p1.x) * ease
      handY = p1.y + (p2.y - p1.y) * ease
    } else {
      const sub = (phase - 0.85) / 0.15
      handX = p2.x
      handY = p2.y
      handOpacity = Math.max(0, 1 - sub * 1.5)
    }

    if (this._tutHandEl) {
      this._tutHandEl.setAttribute('transform', `translate(${Math.round(handX)}, ${Math.round(handY)}) scale(${handScale.toFixed(3)})`)
      this._tutHandEl.setAttribute('opacity', handOpacity.toFixed(2))
    }
  }

  /**
   * Hide and remove tutorial overlay plus any orphaned DOM duplicates.
   */
  hideTutorialOverlay() {
    if (this._tutOverlayEl) {
      this._tutOverlayEl.remove()
      this._tutOverlayEl = null
    }
    const orphan = document.getElementById('tut-overlay')
    if (orphan) orphan.remove()
    this._tutSvgKey = ''
    this._tutHandEl = null
  }

  /** Immediately clear floating capsule tags & reset pool. */
  clearWindowTags() {
    if (this._tagPool && this._tagPool.length) {
      for (const el of this._tagPool) el.remove()
      this._tagPool = []
    }
    if (this.tagsEl) this.tagsEl.innerHTML = ''
  }

  /**
   * Update floating smart capsule tags above special actionable windows (max 4, DOM-pooled).
   * @param {any} game
   */
  updateWindowTags(game) {
    if (!this.tagsEl || !game || !game.scene || !Array.isArray(game.scene.windows)) {
      this.clearWindowTags()
      return
    }

    /** @type {Array<{ x: number, y: number, text: string, type: string, priority: number }>} */
    const candidates = []
    const wins = game.scene.windows
    const vw = window.innerWidth
    const vh = window.innerHeight

    for (let i = 0; i < wins.length; i++) {
      const w = wins[i]
      let text = ''
      let type = ''
      let priority = 0
      if (w.state === 'story_beacon' || w.state === 3) {
        text = '📖偷听'; type = 'beacon'; priority = 10
      } else if (w.state === 'resonance_pair' || w.state === 4) {
        const isA = game.scene.resonancePair && w.roomId === game.scene.resonancePair.a
        text = isA ? '🌉星桥①' : '🌉星桥②'; type = 'bridge'; priority = 9
      } else if (w.crisis === 'cat' || w.state === 'crisis_cat') {
        text = '📱抓猫'; type = 'crisis'; priority = 12
      } else if (w.crisis === 'sleep' || w.state === 'sleep') {
        text = '💤安睡'; type = 'sleep'; priority = 8
      } else {
        continue
      }

      const rect = game.scene.windowScreenRect(w)
      if (!rect) continue
      const x = Math.round(rect.x)
      const y = Math.round(rect.y - rect.h / 2 - 12)
      if (x < -40 || x > vw + 40 || y < -40 || y > vh + 40) continue
      candidates.push({ x, y, text, type, priority })
    }

    if (candidates.length > 1) candidates.sort((a, b) => b.priority - a.priority)
    const count = Math.min(4, candidates.length)

    // Remove stale pooled elements if external code cleared tagsEl
    if (this._tagPool.length && !this.tagsEl.contains(this._tagPool[0])) {
      this._tagPool = []
    }

    while (this._tagPool.length > count) {
      const dead = this._tagPool.pop()
      if (dead) dead.remove()
    }

    for (let i = 0; i < count; i++) {
      const item = candidates[i]
      let el = this._tagPool[i]
      if (!el) {
        el = document.createElement('div')
        this.tagsEl.appendChild(el)
        this._tagPool[i] = el
      }
      const cls = 'win-tag ' + item.type
      if (el.className !== cls) el.className = cls
      if (el.textContent !== item.text) el.textContent = item.text
      const leftStr = item.x + 'px'
      const topStr = item.y + 'px'
      if (el.style.left !== leftStr) el.style.left = leftStr
      if (el.style.top !== topStr) el.style.top = topStr
    }
  }

  pause({ onResume, onHome }) {
    this.hidePause()
    const s = this._layer()
    s.classList.add('pause-screen')
    s.innerHTML = '<div class="panel glass center small">' +
      '<div class="kicker">PAUSED</div>' +
      '<h2 class="h2">灯先替你留着</h2>' +
      '<p class="lede center">暂停时，天色和窗户都不会变化。</p>' +
      '<div class="dialog-actions"><button class="btn primary" data-act="resume"><span data-icon="play"></span>继续点亮</button>' +
      '<button class="btn ghost" data-act="home">离开这一晚</button></div>' +
    '</div>'
    paintIcons(s)
    qs(s, '[data-act="resume"]').onclick = onResume
    qs(s, '[data-act="home"]').onclick = onHome
    this._pauseEl = s
  }

  hidePause() {
    if (this._pauseEl) { this._pauseEl.remove(); this._pauseEl = null }
  }

  setFlowState(flowState) {
    const pill = document.getElementById('flow-pill')
    if (!pill) return
    pill.className = 'flow-pill flow-state-' + flowState
    const txt = pill.querySelector('[data-flow-text]')
    if (txt) {
      txt.textContent = flowState === 'flow' ? '心流' : (flowState === 'breeze' ? '悠闲' : '急迫')
    }
  }

  showCrisisPrompt(crisis) {
    if (!crisis) return
    let card = document.getElementById('crisis-card')
    if (!card) {
      card = document.createElement('div')
      card.id = 'crisis-card'
      card.className = 'crisis-card glass'
      this.el.appendChild(card)
    }
    const rem = Math.max(0, crisis.remainingSec || crisis.durationSec).toFixed(1)
    const prog = Math.min(1.0, (crisis.progress || 0)) * 100
    card.innerHTML =
      '<div class="crisis-top">' +
        '<span class="crisis-badge">' + esc(crisis.tag || '⚡ 突发事件') + '</span>' +
        '<span class="crisis-title">' + esc(crisis.title) + '</span>' +
        '<span class="crisis-time">' + rem + 's</span>' +
      '</div>' +
      '<div class="crisis-prompt">' + esc(crisis.prompt) + '</div>' +
      '<div class="crisis-bar"><i style="width:' + (100 - prog).toFixed(1) + '%"></i></div>'
    requestAnimationFrame(() => card.classList.add('on'))
  }

  updateCrisisPrompt(crisis) {
    const card = document.getElementById('crisis-card')
    if (!card || !crisis) return
    const timeEl = card.querySelector('.crisis-time')
    const barEl = /** @type {HTMLElement|null} */ (card.querySelector('.crisis-bar i'))
    if (timeEl) timeEl.textContent = Math.max(0, crisis.remainingSec || 0).toFixed(1) + 's'
    if (barEl) {
      const prog = Math.min(1.0, (crisis.progress || 0)) * 100
      barEl.style.width = Math.max(0, (100 - prog)).toFixed(1) + '%'
    }
  }

  hideCrisisPrompt(immediate = false) {
    const card = document.getElementById('crisis-card')
    if (card) {
      if (immediate) {
        card.remove()
      } else {
        card.classList.remove('on')
        setTimeout(() => card.remove(), 400)
      }
    }
  }

  stopReplay() {
    if (this._replayPlayer) {
      this._replayPlayer.stop()
      this._replayPlayer = null
    }
    const dock = document.getElementById('replay-dock')
    if (dock) dock.remove()
  }

  playAcceleratedReplay(events, scene, audio) {
    if (!Array.isArray(events) || events.length === 0) return
    this.stopReplay()

    const dock = document.createElement('div')
    dock.id = 'replay-dock'
    dock.className = 'replay-dock glass on'
    dock.innerHTML =
      '<div class="replay-status">🎬 6秒夜巡延时回放中 (<span id="replay-time">0.0</span>s / 6.0s)</div>' +
      '<div class="replay-track"><div class="replay-fill" id="replay-fill"></div></div>' +
      '<button class="chip-sm replay-skip" id="btn-replay-skip">跳过回放</button>'
    this.el.appendChild(dock)

    const player = new ReplayPlayer(events, 75000, 6000)
    this._replayPlayer = player
    const timeEl = dock.querySelector('#replay-time')
    const fillEl = /** @type {HTMLElement|null} */ (dock.querySelector('#replay-fill'))
    const skipBtn = /** @type {HTMLElement|null} */ (dock.querySelector('#btn-replay-skip'))

    if (scene && Array.isArray(scene.windows)) {
      scene.windows.forEach(w => {
        scene.setWindowState(w, WINDOW_STATES.DARK)
      })
    }

    const cleanup = () => {
      player.stop()
      if (dock) {
        dock.classList.remove('on')
        setTimeout(() => dock.remove(), 300)
      }
    }

    if (skipBtn) skipBtn.onclick = cleanup

    player.start((evt, prog) => {
      if (timeEl) timeEl.textContent = (prog * 6.0).toFixed(1)
      if (fillEl) fillEl.style.width = (prog * 100).toFixed(1) + '%'
      if (scene) {
        scene.setWindowState(evt.idx, WINDOW_STATES.LIT)
        scene.burstWindow(evt.idx, 0xffd700)
      }
      if (audio && audio.tap) {
        audio.tap(1)
      }
    }, () => {
      cleanup()
    })
  }

  /**
   * Standalone Flip-Page Storybook archive modal accessible from Campus Hub.
   * Only shows already-unlocked life endings; shows a calm non-spoiling cover if none unlocked yet.
   * @param {{ run?: any, records?: any, onClose?: () => void }} [opts]
   */
  showSpringReunionModal({ run, records, onClose } = {}) {
    const s = this._layer()
    s.classList.add('sb-screen')
    document.body.classList.add('couple-poster-open')
    document.body.classList.add('couple-poster-open')

    const unlocked = Array.isArray(records && records.unlockedLifeEndings) ? [...records.unlockedLifeEndings] : []
    const lastId = (run && (run.lifeEndingId || (run.totalWarmth ? resolveLifeEnding(run).id : ''))) || ''
    if (lastId && !unlocked.includes(lastId)) unlocked.push(lastId)

    const deck = document.createElement('div')
    deck.className = 'sb-deck glass'
    s.appendChild(deck)

    const close = () => {
      document.body.classList.remove('couple-poster-open')
      if (this._sbCleanup) { this._sbCleanup(); this._sbCleanup = null }
      if (onClose) onClose()
    }

    if (unlocked.length === 0) {
      deck.innerHTML =
        '<div class="sb-top">' +
          backBtnHtml('close-sr', '返回', '回到校园夜色') +
          '<span class="sb-step">冬尽春来 · 个人终章书架</span>' +
          '<span style="width:42px;"></span>' +
        '</div>' +
        '<div class="sb-stage">' +
          '<div class="sb-page sb-locked-cover">' +
            '<div class="sb-art-wrap">' +
              '<img class="sb-art-img" src="./art/ending_spring_letter.webp?v=1" alt="等待亲手翻开的春日信笺" />' +
            '</div>' +
            '<div class="sb-copy">' +
              '<div class="sb-kicker">🔒 尚未写就的个人结局</div>' +
              '<h2 class="sb-title">这一年春天，由你在三夜里亲手写下</h2>' +
              '<div class="sb-paras">' +
                '<p>这本春信集不会提前剧透。完成一次「剧情夜巡」的三晚值守后，系统会根据你停驻最多的宿舍、每次岔路抉择与暖意积累，为你翻开专属于你的那一页春天。</p>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="sb-pager">' +
          '<button type="button" class="btn primary" style="flex:1;" data-act="close-sr">返回校园大厅 · 开启夜巡 ▸</button>' +
        '</div>'

      for (const b of qsa(deck, '[data-act="close-sr"]')) b.onclick = close
      const onKeyDown = e => { if (e.key === 'Escape') { e.preventDefault(); close() } }
      window.addEventListener('keydown', onKeyDown)
      s.addEventListener('click', e => { if (e.target === s) close() })
      this._sbCleanup = () => window.removeEventListener('keydown', onKeyDown)
      return
    }

    let activeId = (lastId && unlocked.includes(lastId)) ? lastId : unlocked[unlocked.length - 1]
    let pageIdx = 0

    const buildBook = (id) => {
      const targetRun = (run && run.lifeEndingId === id && Array.isArray(run.choices) && run.choices.length)
        ? run
        : {
          bondRoomId: id === 'admitted' ? 304 : id === 'beyond_exam' ? 205 : 102,
          endingId: id === 'admitted' ? 'ENDING_E_DAWN' : id === 'beyond_exam' ? 'ENDING_D_HARMONY' : 'ENDING_B_COMPANION',
          totalWarmth: id === 'admitted' ? 360 : 180,
          litTotal: 42
        }
      return buildEndingStorybook(targetRun, null)
    }

    let curBook = buildBook(activeId)

    const render = () => {
      const page = curBook.pages[pageIdx]
      const dotsHtml = curBook.pages.map((_, i) =>
        '<button type="button" class="sb-dot' + (i === pageIdx ? ' on' : '') + '" data-sbdot="' + i + '" aria-label="第 ' + (i + 1) + ' 页"></button>'
      ).join('')

      const unlockedSwitchHtml = unlocked.length > 1
        ? '<div class="sb-unlocked-pills">' +
            unlocked.map(id => {
              const le = LIFE_ENDINGS.find(e => e.id === id)
              return le
                ? '<button type="button" class="chip-sm ' + (id === activeId ? 'on' : '') + '" data-sbpick="' + esc(id) + '">' + esc(le.tabLabel) + '</button>'
                : ''
            }).join('') +
          '</div>'
        : ''

      deck.innerHTML =
        '<div class="sb-top">' +
          backBtnHtml('close-sr', '返回', '回到校园夜色') +
          '<div class="sb-dots">' + dotsHtml + '</div>' +
          '<span class="sb-step">' + (pageIdx + 1) + ' / ' + curBook.pages.length + '</span>' +
        '</div>' +
        unlockedSwitchHtml +
        '<div class="sb-stage" data-sbstage><div class="sb-page">' + this._renderStoryPageHtml(page) + '</div></div>' +
        '<div class="sb-pager">' +
          '<button type="button" class="btn ghost sb-prev" data-sbdir="-1"' + (pageIdx === 0 ? ' disabled' : '') + '>← 上一页</button>' +
          (pageIdx < curBook.pages.length - 1
            ? '<button type="button" class="btn primary sb-next" data-sbdir="1">' + esc(page.nextLabel || '下一页 →') + '</button>'
            : '<button type="button" class="btn primary sb-next" data-act="close-sr">合上书页 · 回到校园</button>') +
        '</div>'

      const st = qs(deck, '[data-sbstage]')
      if (st) st.scrollTop = 0
      for (const b of qsa(deck, '[data-act="close-sr"]')) b.onclick = close
      for (const b of qsa(deck, '[data-sbdot]')) {
        b.onclick = () => { pageIdx = Number(b.getAttribute('data-sbdot')) || 0; render() }
      }
      for (const b of qsa(deck, '[data-sbdir]')) {
        b.onclick = () => {
          const dir = Number(b.getAttribute('data-sbdir')) || 0
          pageIdx = Math.max(0, Math.min(curBook.pages.length - 1, pageIdx + dir))
          render()
        }
      }
      for (const b of qsa(deck, '[data-sbpick]')) {
        b.onclick = () => {
          activeId = b.getAttribute('data-sbpick') || activeId
          curBook = buildBook(activeId)
          pageIdx = 0
          render()
        }
      }
    }

    const onKeyDown = e => {
      if (!document.body.contains(s)) return
      if (e.key === 'Escape') { e.preventDefault(); close() }
      else if (e.key === 'ArrowRight' && pageIdx < curBook.pages.length - 1) { pageIdx += 1; render() }
      else if (e.key === 'ArrowLeft' && pageIdx > 0) { pageIdx -= 1; render() }
    }
    window.addEventListener('keydown', onKeyDown)
    s.addEventListener('click', e => { if (e.target === s) close() })
    this._sbCleanup = () => window.removeEventListener('keydown', onKeyDown)
    render()
  }

  /**
   * Bind moonlight toggle popovers, range sliders & preset buttons inside a container.
   * @param {HTMLElement} rootEl
   * @param {(v: number) => void} [onMoonlight]
   */
  _bindMoonlightControls(rootEl, onMoonlight) {
    if (!rootEl) return
    const moonBtn = qs(rootEl, '[data-act="moon-toggle"]')
    const moonPop = qs(rootEl, '[data-moonpop]')
    const positionMoonPop = () => {
      if (!moonBtn || !moonPop) return
      const r = moonBtn.getBoundingClientRect()
      const vw = window.innerWidth || 390
      const pw = Math.min(254, vw - 24)
      const left = Math.max(12, Math.min(vw - pw - 12, Math.round(r.right - pw)))
      moonPop.style.position = 'fixed'
      moonPop.style.left = left + 'px'
      moonPop.style.right = 'auto'
      moonPop.style.top = Math.round(r.bottom + 8) + 'px'
      moonPop.style.width = pw + 'px'
    }
    if (moonBtn && moonPop) {
      moonBtn.onclick = e => {
        e.stopPropagation()
        const opening = !moonPop.classList.contains('open')
        moonPop.classList.toggle('open', opening)
        moonBtn.classList.toggle('on', opening)
        if (opening) positionMoonPop()
      }
      moonPop.addEventListener('click', e => e.stopPropagation())
      rootEl.addEventListener('click', () => {
        moonPop.classList.remove('open')
        moonBtn.classList.remove('on')
      })
    }

    for (const inp of qsa(rootEl, '[data-moonrange]')) {
      const el = /** @type {HTMLInputElement} */ (inp)
      el.oninput = () => {
        const v = Math.max(0, Math.min(1, Number(el.value) / 100))
        if (onMoonlight) onMoonlight(v)
      }
    }
    for (const btn of qsa(rootEl, '[data-moonpreset]')) {
      btn.onclick = e => {
        e.stopPropagation()
        const v = Number(btn.getAttribute('data-moonpreset'))
        if (Number.isFinite(v) && onMoonlight) onMoonlight(v)
      }
    }
  }

  /** Sync every visible moonlight range slider, tier label & preset state in-place. @param {number} level */
  syncMoonlight(level) {
    const v = Math.max(0, Math.min(1, Number.isFinite(Number(level)) ? Number(level) : 0.5))
    const pct = Math.round(v * 100)
    const labelText = moonlightLabel(v) + ' · ' + pct + '%'
    for (const inp of document.querySelectorAll('[data-moonrange]')) {
      const el = /** @type {HTMLInputElement} */ (inp)
      if (el.value !== String(pct)) el.value = String(pct)
    }
    for (const lab of document.querySelectorAll('[data-moonlabel]')) {
      lab.textContent = labelText
    }
    for (const btn of document.querySelectorAll('[data-moonpreset]')) {
      const pv = Number(btn.getAttribute('data-moonpreset'))
      const active = (pv <= 0.25 && pct <= 25) || (pv > 0.25 && pv <= 0.65 && pct > 25 && pct <= 65) || (pv > 0.65 && pct > 65)
      btn.classList.toggle('on', active)
    }
  }

  /** Remove all ambient floating thought-cloud pins & whisper pops cleanly. */
  clearAmbientBubbles() {
    if (this._ambientNodes) {
      for (const el of this._ambientNodes.values()) el.remove()
      this._ambientNodes.clear()
    }
    this.hideCoupleWhisperBubble()
    if (this.ambientEl) this.ambientEl.innerHTML = ''
  }

  hideCoupleWhisperBubble() {
    if (this._coupleWhisperTimer) {
      clearTimeout(this._coupleWhisperTimer)
      this._coupleWhisperTimer = 0
    }
    if (this._coupleWhisperEl) {
      this._coupleWhisperEl.remove()
      this._coupleWhisperEl = null
    }
  }

  _isAmbientDiscovered() {
    try {
      return Boolean(typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem('law_ambient_discovered') === '1')
    } catch {
      return false
    }
  }

  /** Gently retire the subtle Campus Hub discovery whisper once the player has tapped a character/cat/window. */
  markAmbientDiscovered() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('law_ambient_discovered', '1')
      }
    } catch {}
    const guide = document.querySelector('[data-ambientguide]')
    if (guide) {
      guide.classList.add('out')
      setTimeout(() => guide.remove(), 380)
    }
  }

  /** Lightweight floating return chip shown while camera is zoomed closely onto a campus cat. */
  showCatFocusBar(catName, onReturn, onReopenCard) {
    this.hideCatFocusBar()
    const bar = document.createElement('div')
    bar.id = 'cat-focus-bar'
    bar.className = 'cat-focus-bar'
    bar.innerHTML =
      '<span>🐾 正在近看 · <b>' + esc(catName || '校园小猫') + '</b></span>' +
      (onReopenCard ? '<button type="button" class="chip-sm" data-act="cat-focus-card">抚摸 / 换只猫</button>' : '') +
      '<button type="button" class="chip-sm on" data-act="cat-focus-back">退回校园全景</button>'
    const cardBtn = qs(bar, '[data-act="cat-focus-card"]')
    if (cardBtn && onReopenCard) {
      cardBtn.onclick = () => {
        this.hideCatFocusBar()
        onReopenCard()
      }
    }
    const btn = qs(bar, '[data-act="cat-focus-back"]')
    if (btn) {
      btn.onclick = () => {
        this.hideCatFocusBar()
        if (onReturn) onReturn()
      }
    }
    this.el.appendChild(bar)
  }

  hideCatFocusBar() {
    const old = document.getElementById('cat-focus-bar')
    if (old) old.remove()
  }

  /**
   * Subtle discovery hint is now integrated seamlessly into the Hub whisper line (.hub-whisper-guide).
   */
  maybeShowNpcAmbientHint() {
    // Kept as a clean hook for callers; visual hint lives unobtrusively in #hub (.hub-whisper-guide)
  }

  /**
   * Reveal a single compact, poetic click-triggered whisper above the bench couple (auto-fades cleanly).
   * @param {{ speaker: string, mood?: string, text: string }} line
   * @param {{ onNext?: () => void, onOpenPoster?: () => void }} [opts]
   */
  showCoupleWhisperBubble(line, { onNext, onOpenPoster } = {}) {
    if (!this.ambientEl || !line) return
    this.hideCoupleWhisperBubble()
    const pop = document.createElement('div')
    pop.className = 'couple-whisper-pop' + (line.mood === 'girl' ? ' mood-girl' : line.mood === 'boy' ? ' mood-boy' : '')
    pop.innerHTML =
      '<div class="cw-top">' +
        '<span class="cw-spk">' + esc(line.speaker) + '</span>' +
      '</div>' +
      '<div class="cw-text">「' + esc(line.text) + '」</div>' +
      '<div class="cw-foot-acts">' +
        '<button type="button" class="cw-mini-btn" data-cwnext>他们心里还在想什么？</button>' +
        '<button type="button" class="cw-mini-btn primary" data-cwposter>路人镜头下的那一刻 ▸</button>' +
      '</div>'
    const anchor = this._lastCoupleScreenPos || { x: (window.innerWidth || 390) * 0.36, y: (window.innerHeight || 844) * 0.64 }
    const vw = window.innerWidth || 390
    const vh = window.innerHeight || 844
    const safeX = Math.max(122, Math.min(vw - 122, anchor.x))
    const safeY = Math.max(96, Math.min(vh - (vw <= 640 ? 225 : 150), anchor.y - 16))
    pop.style.transform = `translate3d(${Math.round(safeX)}px, ${Math.round(safeY)}px, 0) translate(-50%, -100%)`

    const nextBtn = qs(pop, '[data-cwnext]')
    const posterBtn = qs(pop, '[data-cwposter]')
    if (nextBtn && onNext) nextBtn.onclick = e => { e.stopPropagation(); onNext() }
    if (posterBtn && onOpenPoster) posterBtn.onclick = e => { e.stopPropagation(); this.hideCoupleWhisperBubble(); onOpenPoster() }
    pop.onclick = e => {
      e.stopPropagation()
      if (onOpenPoster) { this.hideCoupleWhisperBubble(); onOpenPoster() }
    }
    this.ambientEl.appendChild(pop)
    this._coupleWhisperEl = pop
    this._coupleWhisperTimer = setTimeout(() => this.hideCoupleWhisperBubble(), 7600)
  }

  /**
   * Project minimal click-to-reveal cloud markers & `!` lit-window badges above campus interactive targets.
   * @param {Array<{ id: string, kind: 'couple'|'pedestrian'|'cat'|'window_exclaim', targetId?: string, roomId?: number, fading?: boolean, speaker: string, mood?: string, text: string, x: number, y: number }>} items
   * @param {{ onCoupleCloud?: () => void, onCouplePoster?: () => void, onPedestrianTap?: (id: string) => void, onCatTap?: (id: string) => void, onWindowExclaim?: (roomId: number) => void } | (() => void)} [handlers]
   */
  syncAmbientBubbles(items, handlers) {
    if (!this.ambientEl) return
    const cb = typeof handlers === 'function' ? { onCoupleCloud: handlers, onCouplePoster: handlers } : (handlers || {})
    const vw = window.innerWidth || 390
    const vh = window.innerHeight || 844
    const isMobile = vw <= 640
    const seen = new Set()

    const cloudSvg =
      '<svg class="cloud-pin-svg" viewBox="0 0 36 28" width="28" height="22" aria-hidden="true">' +
        '<path d="M10.5 21.5h15.2a5.8 5.8 0 0 0 1.1-11.5A7.6 7.6 0 0 0 12 8.2a5.4 5.4 0 0 0-1.5 10.6z" fill="currentColor" fill-opacity="0.20" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<circle cx="13.5" cy="15.2" r="1.35" fill="currentColor"/><circle cx="18" cy="15.2" r="1.35" fill="currentColor"/><circle cx="22.5" cy="15.2" r="1.35" fill="currentColor"/>' +
        '<circle cx="12.5" cy="24.8" r="1.5" fill="currentColor" fill-opacity="0.72"/>' +
      '</svg>'

    for (const item of items || []) {
      const minY = item.kind === 'window_exclaim' ? (isMobile ? 96 : 64) : 52
      if (item.x < 16 || item.x > vw - 16 || item.y < minY || item.y > vh - (isMobile ? 205 : 136)) continue
      seen.add(item.id)
      if (item.kind === 'couple') {
        this._lastCoupleScreenPos = { x: item.x, y: item.y }
        if (this._coupleWhisperEl) {
          const sx = Math.max(122, Math.min(vw - 122, item.x))
          const sy = Math.max(96, Math.min(vh - (isMobile ? 225 : 150), item.y - 16))
          this._coupleWhisperEl.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`
        }
      }

      let el = this._ambientNodes.get(item.id)
      if (!el) {
        const btn = document.createElement('button')
        btn.type = 'button'
        el = btn
        if (item.kind === 'window_exclaim') {
          el.className = 'win-exclaim-pin'
          el.setAttribute('data-wex', String(item.roomId || ''))
          el.innerHTML = '<span class="wex-glyph">!</span>'
          el.setAttribute('aria-label', `${item.roomId || ''} 寝室亮窗故事`)
          el.title = '亮窗故事 · 点击查看'
          el.onclick = e => {
            e.stopPropagation()
            if (cb.onWindowExclaim && item.roomId) cb.onWindowExclaim(item.roomId)
          }
        } else {
          el.className = 'campus-cloud-pin is-' + item.kind
          el.innerHTML = cloudSvg
          el.setAttribute('aria-label', item.kind === 'couple' ? '聆听长椅情侣心声' : item.kind === 'cat' ? '看看校园小猫' : '聆听夜行同学心事')
          el.title = item.kind === 'couple' ? '点击聆听悄悄话' : item.kind === 'cat' ? '点击互动小猫' : '点击聆听心事'
          el.onclick = e => {
            e.stopPropagation()
            if (item.kind === 'couple' && cb.onCoupleCloud) cb.onCoupleCloud()
            else if (item.kind === 'pedestrian' && cb.onPedestrianTap) cb.onPedestrianTap(item.targetId || '')
            else if (item.kind === 'cat' && cb.onCatTap) cb.onCatTap(item.targetId || 'mochi')
          }
        }
        this.ambientEl.appendChild(el)
        this._ambientNodes.set(item.id, el)
      }

      const safeX = Math.max(22, Math.min(vw - 22, item.x))
      const safeY = Math.max(isMobile ? 96 : 64, Math.min(vh - (isMobile ? 208 : 138), item.y))
      if (item.kind === 'window_exclaim') {
        el.classList.toggle('is-fading', Boolean(item.fading))
        el.style.transform = `translate3d(${Math.round(safeX)}px, ${Math.round(safeY)}px, 0) translate(-50%, -50%)`
      } else {
        el.style.transform = `translate3d(${Math.round(safeX)}px, ${Math.round(safeY)}px, 0) translate(-50%, -100%)`
      }
    }

    for (const [id, el] of this._ambientNodes.entries()) {
      if (!seen.has(id)) {
        el.remove()
        this._ambientNodes.delete(id)
      }
    }
  }

  /**
   * Minimalist Light-Wash Keepsake Vignette Card for strolling campus NPCs.
   * @param {{ info: any, line: string, onNextLine?: () => string, onClose?: () => void }} opts
   */
  showNpcVignetteModal({ info, line, onNextLine, onClose }) {
    if (!info) return
    const artUrl = getCampusVignetteDataUrl(info.id)
    const pronoun = info.gender === 'female' ? '她' : info.gender === 'male' ? '他' : '他'
    const morePrompt = pronoun + '还有什么心事吗？'
    const s = this._layer()
    s.classList.add('couple-poster-screen')
    document.body.classList.add('couple-poster-open')
    s.innerHTML =
      '<div class="panel glass npc-vignette-panel" role="dialog" aria-modal="true" aria-label="' + esc(info.name) + '">' +
        '<div class="panel-top-nav cp-nav-minimal">' +
          backBtnHtml('close-nv', '返回', '回到校园夜色') +
          '<span class="nv-role">' + esc(info.name) + '</span>' +
          '<span style="width:42px;"></span>' +
        '</div>' +
        '<div class="cp-gallery-frame nv-frame">' +
          '<img class="cp-gallery-img" src="' + artUrl + '" alt="' + esc(info.name) + ' · 冬夜路人随拍" />' +
        '</div>' +
        '<p class="nv-quote" data-nvquote>「' + esc(line) + '」</p>' +
        (onNextLine
          ? '<div class="nv-foot-ask"><button type="button" class="nv-ask-btn" data-nvnext>' + esc(morePrompt) + '</button></div>'
          : '') +
      '</div>'

    const qEl = qs(s, '[data-nvquote]')
    const nextBtn = qs(s, '[data-nvnext]')
    if (nextBtn && onNextLine) {
      nextBtn.onclick = () => {
        const next = onNextLine()
        if (qEl && next) qEl.textContent = '「' + next + '」'
      }
    }
    const close = () => {
      document.body.classList.remove('couple-poster-open')
      window.removeEventListener('keydown', onKeyDown)
      if (onClose) onClose()
    }
    /** @param {KeyboardEvent} e */
    const onKeyDown = e => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
    }
    window.addEventListener('keydown', onKeyDown)
    s.addEventListener('click', e => { if (e.target === s) close() })
    for (const b of qsa(s, '[data-act="close-nv"]')) b.onclick = close
  }

  /**
   * Minimalist Light-Wash Window Story Vignette Modal (triggered when clicking a lit `!` dorm window in Hub).
   * Supports rich multi-act branching follow-ups (natural / contrast twists), rewinding, & hopping to another lit window!
   * @param {{
   *   vignette: { title: string, artUrl: string, preloadUrls?: string[], text: string, moodTag?: string, endTag?: string, isRoot?: boolean, choices?: Array<{ label: string, nextId: string, mood?: string }>, askMore?: string },
   *   onChooseBranch?: (nextId: string) => any,
   *   onRewindRoom?: () => any,
   *   onMoreInWindow?: () => any,
   *   onExploreOtherWindow?: () => any,
   *   onClose?: () => void
   * }} opts
   */
  showWindowVignetteModal({ vignette, onChooseBranch, onRewindRoom, onMoreInWindow, onExploreOtherWindow, onClose }) {
    if (!vignette) return
    const s = this._layer()
    s.classList.add('couple-poster-screen')
    document.body.classList.add('couple-poster-open')
    let cur = vignette

    s.innerHTML =
      '<div class="panel glass npc-vignette-panel win-vignette-panel" role="dialog" aria-modal="true" aria-label="' + esc(cur.title) + '">' +
        '<div class="panel-top-nav cp-nav-minimal">' +
          backBtnHtml('close-wv', '返回', '回到校园夜色') +
          '<span class="nv-role" data-wvtitle></span>' +
          '<span class="wv-mood-pill" data-wvmood hidden></span>' +
        '</div>' +
        '<div class="cp-gallery-frame nv-frame">' +
          '<img class="cp-gallery-img" data-wvimg src="" alt="" />' +
        '</div>' +
        '<p class="nv-quote win-vignette-text" data-wvtext></p>' +
        '<div class="wv-end-seal" data-wvend hidden></div>' +
        '<div class="nv-foot-ask win-vignette-acts" data-wvacts></div>' +
      '</div>'

    const panelEl = qs(s, '.win-vignette-panel')
    const titleEl = qs(s, '[data-wvtitle]')
    const moodEl = qs(s, '[data-wvmood]')
    const imgEl = /** @type {HTMLImageElement|null} */ (qs(s, '[data-wvimg]'))
    const textEl = qs(s, '[data-wvtext]')
    const endEl = qs(s, '[data-wvend]')
    const actsEl = qs(s, '[data-wvacts]')

    const renderBody = () => {
      if (panelEl) panelEl.setAttribute('aria-label', cur.title)
      if (titleEl) titleEl.textContent = cur.title
      if (moodEl) {
        if (cur.moodTag) {
          moodEl.hidden = false
          moodEl.textContent = cur.moodTag
          moodEl.className = 'wv-mood-pill' + (cur.moodTag.includes('反差') ? ' is-twist' : cur.moodTag.includes('尾声') ? ' is-end' : '')
        } else {
          moodEl.hidden = true
        }
      }
      if (imgEl) {
        if (imgEl.getAttribute('src') !== cur.artUrl) {
          imgEl.classList.add('is-swapping')
          imgEl.onload = () => imgEl.classList.remove('is-swapping')
          imgEl.onerror = () => imgEl.classList.remove('is-swapping')
          imgEl.src = cur.artUrl
          if (imgEl.complete && imgEl.naturalWidth > 0) imgEl.classList.remove('is-swapping')
        }
        imgEl.alt = cur.title
      }
      if (Array.isArray(cur.preloadUrls) && typeof Image !== 'undefined') {
        for (const preUrl of cur.preloadUrls) {
          const pre = new Image()
          pre.src = preUrl
        }
      }
      if (textEl) textEl.textContent = cur.text
      if (endEl) {
        if (cur.endTag) {
          endEl.hidden = false
          endEl.textContent = cur.endTag
        } else {
          endEl.hidden = true
        }
      }
      if (actsEl) {
        const parts = []
        const choices = Array.isArray(cur.choices) ? cur.choices : []
        if (choices.length && onChooseBranch) {
          for (const ch of choices) {
            const cls = 'nv-ask-btn' + (ch.mood === 'twist' || ch.mood === 'sad' ? ' is-twist' : '')
            parts.push('<button type="button" class="' + cls + '" data-wvchoice="' + esc(ch.nextId) + '">' + esc(ch.label) + '</button>')
          }
        } else if (!choices.length && onMoreInWindow && !cur.endTag) {
          parts.push('<button type="button" class="nv-ask-btn" data-wvmore>' + esc(cur.askMore || '窗里后来怎么了？') + '</button>')
        }
        if (cur.endTag && !cur.isRoot && onRewindRoom) {
          parts.push('<button type="button" class="nv-ask-btn" data-wvrewind>回到刚才岔路口，试试另一种后续</button>')
        }
        if (onExploreOtherWindow) {
          parts.push('<button type="button" class="nv-ask-btn subtle" data-wvother>去看看另一扇带「！」的亮窗</button>')
        }
        actsEl.innerHTML = parts.join('')

        for (const chBtn of qsa(actsEl, '[data-wvchoice]')) {
          chBtn.onclick = () => {
            const nextId = chBtn.getAttribute('data-wvchoice') || ''
            const next = onChooseBranch && nextId ? onChooseBranch(nextId) : null
            if (next) { cur = next; renderBody() }
          }
        }
        const moreBtn = qs(actsEl, '[data-wvmore]')
        if (moreBtn && onMoreInWindow) {
          moreBtn.onclick = () => {
            const next = onMoreInWindow()
            if (next) { cur = next; renderBody() }
          }
        }
        const rewindBtn = qs(actsEl, '[data-wvrewind]')
        if (rewindBtn && onRewindRoom) {
          rewindBtn.onclick = () => {
            const next = onRewindRoom()
            if (next) { cur = next; renderBody() }
          }
        }
        const otherBtn = qs(actsEl, '[data-wvother]')
        if (otherBtn && onExploreOtherWindow) {
          otherBtn.onclick = () => {
            const next = onExploreOtherWindow()
            if (next) { cur = next; renderBody() }
          }
        }
      }
    }

    const close = () => {
      document.body.classList.remove('couple-poster-open')
      window.removeEventListener('keydown', onKeyDown)
      if (onClose) onClose()
    }
    /** @param {KeyboardEvent} e */
    const onKeyDown = e => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
    }
    window.addEventListener('keydown', onKeyDown)
    s.addEventListener('click', e => { if (e.target === s) close() })
    for (const b of qsa(s, '[data-act="close-wv"]')) b.onclick = close
    renderBody()
  }

  /**
   * Minimalist Gallery Keepsake Poster Modal for Jasper & Cynthia.
   * Artwork takes center stage with zero clutter — ONLY the painting and the user's exact poetic inscription.
   * @param {{ info: any, onClose?: () => void }} opts
   */
  showCouplePosterModal({ info, onClose }) {
    if (!info) return
    const posters = Array.isArray(info.posters) && info.posters.length
      ? info.posters
      : [{ id: 'wide', orientation: 'wide', label: '横版', url: './art/jasper_cynthia_poster_main.webp?v=2' }]
    const pickAutoPoster = () => {
      const isPortrait = window.innerHeight > window.innerWidth * 1.02
      const pref = isPortrait ? 'vertical' : 'wide'
      return posters.find(p => p.orientation === pref) || posters[0]
    }
    const initPoster = pickAutoPoster()
    const initIsVert = initPoster.orientation === 'vertical'

    const dlIconSvg =
      '<svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M9 3v8.5M5.5 8.5L9 12l3.5-3.5M3.5 14.5h11"/>' +
      '</svg>'

    const s = this._layer()
    s.classList.add('couple-poster-screen')
    document.body.classList.add('couple-poster-open')
    s.innerHTML =
      '<div class="panel glass couple-poster-panel cp-minimal-panel" role="dialog" aria-modal="true" aria-label="寒风凄微，庚子年冬，临别依依">' +
        '<div class="panel-top-nav cp-nav-minimal">' +
          backBtnHtml('close-cp', '返回', '回到校园夜色') +
          '<div class="cp-nav-right">' +
            '<a class="cp-dl-ghost" data-cpdl href="' + esc(initPoster.url) + '" download="jasper-cynthia-' + esc(initPoster.id) + '.webp" title="留存这张冬夜相片">' + dlIconSvg + '<span>留存相片</span></a>' +
          '</div>' +
        '</div>' +
        '<div class="cp-gallery-frame' + (initIsVert ? ' is-vertical' : '') + '" data-cpframe>' +
          '<img class="cp-gallery-img" data-cpimg src="' + esc(initPoster.url) + '" alt="寒风凄微，庚子年冬，临别依依" />' +
        '</div>' +
        '<div class="cp-inscription-bar">' +
          '<h2 class="cp-inscription-pure">' + esc(info.inscription || '寒风凄微，庚子年冬，临别依依') + '</h2>' +
          '<span class="cp-seal-pure" aria-hidden="true">庚子冬</span>' +
        '</div>' +
      '</div>' +
      '<div class="cp-lightbox" data-cplb hidden>' +
        '<img class="cp-lb-img" data-cplbimg src="' + esc(initPoster.url) + '" alt="寒风凄微，庚子年冬，临别依依" />' +
        '<div class="cp-lb-bar cp-lb-bar-minimal">' +
          '<span class="cp-lb-poetic">' + esc(info.inscription || '寒风凄微，庚子年冬，临别依依') + '</span>' +
          '<div class="cp-lb-acts">' +
            '<a class="cp-dl-ghost" data-cplbdl href="' + esc(initPoster.url) + '" download="jasper-cynthia-' + esc(initPoster.id) + '.webp">' + dlIconSvg + '<span>留存原片</span></a>' +
            '<button type="button" class="chip-sm" data-cplbclose>收起相片</button>' +
          '</div>' +
        '</div>' +
      '</div>'

    const frameEl = qs(s, '[data-cpframe]')
    const imgEl = /** @type {HTMLImageElement|null} */ (qs(s, '[data-cpimg]'))
    const dlEl = /** @type {HTMLAnchorElement|null} */ (qs(s, '[data-cpdl]'))
    const lbEl = qs(s, '[data-cplb]')
    const lbImgEl = /** @type {HTMLImageElement|null} */ (qs(s, '[data-cplbimg]'))
    const lbDlEl = /** @type {HTMLAnchorElement|null} */ (qs(s, '[data-cplbdl]'))

    let lastPosterId = initPoster.id
    const syncOrientation = () => {
      const cur = pickAutoPoster()
      if (!cur || cur.id === lastPosterId) return
      lastPosterId = cur.id
      const isVert = cur.orientation === 'vertical'
      if (frameEl) frameEl.classList.toggle('is-vertical', isVert)
      if (imgEl) imgEl.src = cur.url
      if (dlEl) {
        dlEl.href = cur.url
        dlEl.download = `jasper-cynthia-${cur.id}.webp`
      }
      if (lbImgEl) lbImgEl.src = cur.url
      if (lbDlEl) {
        lbDlEl.href = cur.url
        lbDlEl.download = `jasper-cynthia-${cur.id}.webp`
      }
    }

    const openLb = () => { if (lbEl) lbEl.hidden = false }
    const closeLb = () => { if (lbEl) lbEl.hidden = true }
    if (imgEl) imgEl.onclick = openLb
    const lbCloseBtn = qs(s, '[data-cplbclose]')
    if (lbCloseBtn) lbCloseBtn.onclick = closeLb
    if (lbEl) {
      lbEl.addEventListener('click', e => {
        if (e.target === lbEl || e.target === lbImgEl) closeLb()
      })
    }

    const close = () => {
      document.body.classList.remove('couple-poster-open')
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', syncOrientation)
      if (onClose) onClose()
    }
    /** @param {KeyboardEvent} e */
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (lbEl && !lbEl.hidden) closeLb()
        else close()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', syncOrientation)
    s.addEventListener('click', e => {
      if (e.target === s) close()
    })
    for (const b of qsa(s, '[data-act="close-cp"]')) b.onclick = close
  }

  setMuted(muted) {
    const btn = document.querySelector('#hud [data-act="mute"]')
    if (!btn) return
    btn.setAttribute('data-icon', muted ? 'mute' : 'sound')
    paintIcons(btn.parentNode || document.body)
  }
}

const RESIDENT_ORDER = {
  102: '102 · 林晚晴（值班室）',
  203: '203 · 姜晚棠（数学/英语笔记）',
  205: '205 · 江屿白（上铺背单词）',
  301: '301 · 程燃与室友（宿舍健身）',
  304: '304 · 苏知夏（考研数学/英语）',
  406: '406 · 陆星野（写代码/考研408）'
}

const WEATHER_LABEL = { light_rain: '细雨', fog: '浓雾', wind: '晚风', clear: '晴夜', snow: '落雪' }

function weatherLabel(weather) { return WEATHER_LABEL[weather] || '晴夜' }

function sourceLabel(source) {
  if (source === 'ai') return 'DeepSeek AI 云端智能体'
  if (source === 'direct') return '你的 Key 直连 DeepSeek'
  if (source === 'cache') return 'AI 缓存复用'
  return '本地校园剧本（离线可用）'
}

export { ENDINGS, WINDOW_STATES, esc }
