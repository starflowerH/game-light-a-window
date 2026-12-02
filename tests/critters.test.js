import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  CAMPUS_CATS,
  CAMPUS_PEDESTRIANS,
  COUPLE_BENCH_INFO,
  CampusCritterSystem,
  renderCatPortraitSvg
} from '../src/campus-critters.js'
import {
  ENCOUNTER_ART_URLS,
  MAIN_STORY_ART_URLS,
  WINDOW_SCENE_THEMES,
  WINDOW_VIGNETTE_POOL,
  getEncounterArt,
  getMainStoryArtForRoom,
  getWindowEventVignette,
  getWindowStoryNode
} from '../src/campus-vignettes.js'
import { NPC_CATALOG, renderNpcPortraitImg } from '../src/npc-portraits.js'
import { CAMPUS_TREE_SPECS, DORM_FLANK_TREE_SPECS } from '../src/campus-trees.js'
import { RANDOM_EVENTS } from '../src/random-events.js'
import { loadRecords } from '../src/records.js'
import { renderNationalEmblemSvg } from '../src/music-dial.js'
import { Game } from '../src/game.js'
import { Scene } from '../src/scene.js'
import { WINDOW_STATES } from '../shared/constants.js'

describe('campus-critters & tranquil snow night upgrades', () => {
  it('defines 3 distinct interactive cats, 4 winter pedestrians, and entrance bench couple', () => {
    expect(CAMPUS_CATS).toHaveLength(3)
    expect(CAMPUS_CATS.map(c => c.id)).toEqual(['mochi', 'marmalade', 'sooty'])
    expect(CAMPUS_PEDESTRIANS).toHaveLength(4)
    expect(COUPLE_BENCH_INFO.inscription).toBe('寒风凄微，庚子年冬，临别依依')
    expect(COUPLE_BENCH_INFO.lines).toHaveLength(5)
    expect(COUPLE_BENCH_INFO.posters.map(p => p.orientation)).toEqual(['wide', 'vertical'])
    expect(CAMPUS_TREE_SPECS).toHaveLength(14)
    expect(DORM_FLANK_TREE_SPECS.grad).toHaveLength(2)
    expect(DORM_FLANK_TREE_SPECS.highschool).toHaveLength(1)
    expect(DORM_FLANK_TREE_SPECS.staff).toHaveLength(1)
    expect(DORM_FLANK_TREE_SPECS.university).toHaveLength(0)
    for (const c of CAMPUS_CATS) {
      const svg = renderCatPortraitSvg(c.id)
      expect(svg).toContain('<svg')
    }
  })

  it('constructs 3D articulated cats/birds/pedestrians/bench couple and updates stats on pet & feed', () => {
    const scene = new THREE.Scene()
    const bursts = []
    const sys = new CampusCritterSystem(scene, {
      vfx: { emitBurst: (pos, color, n) => bursts.push({ pos, color, n }) }
    })

    expect(sys.cats).toHaveLength(3)
    expect(sys.birds).toHaveLength(6)
    expect(sys.pedestrians).toHaveLength(4)
    expect(sys.couple).toBeTruthy()
    expect(sys.getRooftopCatGroup()).toBeTruthy()
    expect(sys.pickables.length).toBe(8)

    const bubbles = sys.getAmbientBubbles(1.0)
    expect(bubbles.some(b => b.kind === 'couple')).toBe(true)

    const before = sys.getCatSnapshot('mochi')
    const afterPet = sys.interactCat('mochi', 'pet')
    expect(afterPet.warmth).toBeGreaterThan(before.warmth)
    expect(afterPet.bond).toBeGreaterThan(before.bond)
    expect(afterPet.petCount).toBe(1)

    const afterFeed = sys.interactCat('mochi', 'feed')
    expect(afterFeed.fullness).toBeGreaterThan(afterPet.fullness)
    expect(afterFeed.feedCount).toBe(1)
    expect(bursts.length).toBe(2)

    sys.triggerBirdFlyby()
    sys.update(1.5, false)
    sys.dispose()
    expect(sys.cats).toHaveLength(0)
  })

  it('defaults preferredDorm to 30-window grad, preferredWeather to snow, and preferredMoonlight to 0.5', () => {
    const rec = loadRecords()
    expect(rec.preferredDorm).toBe('grad')
    expect(rec.preferredWeather).toBe('snow')
    expect(rec.preferredMoonlight).toBe(0.5)
    const ids = RANDOM_EVENTS.map(e => e.id)
    expect(ids).toContain('evt_snow_birds')
    expect(ids).toContain('evt_bench_cat')
    const emblem = renderNationalEmblemSvg()
    expect(emblem).toContain('<svg')
    expect(emblem).toContain('#b91c1c')
  })

  it('uses authentic Chinese dorm scenes without telescope or auntie-soup tropes and requires lit+! to trigger window stories', () => {
    expect(WINDOW_SCENE_THEMES).toHaveLength(9)
    const keys = WINDOW_SCENE_THEMES.map(t => t.key)
    expect(keys).toContain('bbq_feast')
    expect(keys).toContain('squad_gaming')
    expect(keys).toContain('dorm_poker')
    const urls = new Set(WINDOW_SCENE_THEMES.map(t => t.artUrl))
    expect(urls.size).toBe(9)
    for (const u of urls) expect(u).toContain('./art/win_dorm_')
    expect(WINDOW_VIGNETTE_POOL.length).toBe(45)
    const poolText = JSON.stringify(WINDOW_VIGNETTE_POOL)
    expect(poolText).not.toMatch(/望远镜|红枣茶|绿豆汤|送汤/)
    expect(getWindowEventVignette(304, 0, 1).artUrl).toContain('win_dorm_408_math')
    expect(getWindowEventVignette(105, 0, 6).artUrl).toContain('win_dorm_bbq_feast')
    expect(getWindowEventVignette(402, 0, 7).artUrl).toContain('win_dorm_squad_gaming')
    expect(getWindowEventVignette(504, 0, 8).artUrl).toContain('win_dorm_poker_cards')

    // Multi-act branching checks (warm natural vs contrast twist paths across all 9 dorm themes + 18 unique sequel artworks)
    const sequelArtUrls = new Set()
    for (let idx = 0; idx < 9; idx++) {
      const root = getWindowStoryNode(301, 'root', idx)
      expect(root.isRoot).toBe(true)
      expect(root.choices.length).toBe(2)
      expect(root.preloadUrls.length).toBe(2)
      for (const ch of root.choices) {
        const act2 = getWindowStoryNode(301, ch.nextId, idx)
        expect(act2.isRoot).toBe(false)
        expect(act2.artUrl).not.toBe(root.artUrl)
        expect(act2.artUrl).toContain('./art/win_seq_')
        sequelArtUrls.add(act2.artUrl)
        expect(act2.choices.length).toBe(1)
        const act3 = getWindowStoryNode(301, act2.choices[0].nextId, idx)
        expect(act3.endTag).toBeTruthy()
      }
    }
    expect(sequelArtUrls.size).toBe(18)

    const windows = [
      { roomId: 101, r: 0, c: 0, state: WINDOW_STATES.DARK, lit: false },
      { roomId: 202, r: 1, c: 1, state: WINDOW_STATES.LIT, lit: true },
      { roomId: 304, r: 2, c: 3, state: WINDOW_STATES.LIT, lit: true }
    ]
    let opened = 0
    let hinted = 0
    const fakeUi = { floatText: () => { hinted += 1 }, markAmbientDiscovered: () => {} }
    const g = new Game({ scene: { windows, setWindowState: () => {} }, ui: fakeUi, audio: null })
    g.state = 'hub'
    g._hubExclaimRooms = new Set([304])
    g.openWindowVignetteModal = () => { opened += 1 }

    // Dark window -> blocked
    expect(g.isHubWindowInteractive(windows[0])).toBe(false)
    g.tap(windows[0], 100, 100)
    expect(opened).toBe(0)
    expect(hinted).toBe(1)

    // Lit window WITHOUT exclamation mark -> blocked
    g._lastPlainWinHintAt = -5000
    expect(g.isHubWindowInteractive(windows[1])).toBe(false)
    g.tap(windows[1], 120, 120)
    expect(opened).toBe(0)
    expect(hinted).toBe(2)

    // Even if an exclamation room goes DARK, it must not trigger
    windows[2].lit = false
    windows[2].state = WINDOW_STATES.DARK
    expect(g.isHubWindowInteractive(windows[2])).toBe(false)

    // Lit window WITH exclamation mark -> triggers
    windows[2].lit = true
    windows[2].state = WINDOW_STATES.LIT
    expect(g.isHubWindowInteractive(windows[2])).toBe(true)
    g.tap(windows[2], 140, 140)
    expect(opened).toBe(1)

    // Transient `!` expiry & auto-refresh lifecycle: untouched `!` expires, turns window dark, then spawns fresh `!`
    const simWins = [
      { roomId: 101, r: 0, c: 0, state: WINDOW_STATES.DARK, lit: false },
      { roomId: 203, r: 1, c: 2, state: WINDOW_STATES.DARK, lit: false },
      { roomId: 304, r: 2, c: 3, state: WINDOW_STATES.DARK, lit: false }
    ]
    const gSim = new Game({
      scene: {
        windows: simWins,
        setWindowState: (w, st) => {
          w.state = st
          w.lit = st !== WINDOW_STATES.DARK
        }
      },
      ui: fakeUi,
      audio: null
    })
    gSim.state = 'hub'
    const t0 = 10000
    gSim._spawnHubExclaimWindow(t0, 5000, 0)
    const firstId = [...gSim._hubExclaimRooms][0]
    const firstWin = simWins.find(w => w.roomId === firstId)
    expect(firstWin.lit).toBe(true)
    expect(gSim.isHubWindowInteractive(firstWin, t0 + 2000)).toBe(true)

    // Untouched `!` past expiry -> disappears and room stops being interactive
    expect(gSim.isHubWindowInteractive(firstWin, t0 + 5001)).toBe(false)
    gSim._tickHubExclaim(t0 + 5001)
    expect(gSim._hubExclaimRooms.has(firstId)).toBe(false)
    expect(firstWin.state).toBe(WINDOW_STATES.DARK)

    // After natural pause, tick spawns a fresh `!` on another room!
    gSim._tickHubExclaim(t0 + 10000)
    expect(gSim._hubExclaimRooms.size).toBe(1)
    const refreshedId = [...gSim._hubExclaimRooms][0]
    expect(refreshedId).not.toBe(firstId)
    const refreshedWin = simWins.find(w => w.roomId === refreshedId)
    expect(refreshedWin.lit).toBe(true)
    expect(gSim.isHubWindowInteractive(refreshedWin, t0 + 10100)).toBe(true)
  })

  it('applies long cooldowns to viewed windows and cycles all 9 themes without immediate repeats', () => {
    const bigWins = []
    for (let f = 1; f <= 4; f++) {
      for (let c = 1; c <= 6; c++) {
        bigWins.push({ roomId: f * 100 + c, r: f - 1, c: c - 1, state: WINDOW_STATES.DARK, lit: false })
      }
    }
    const g = new Game({
      scene: {
        windows: bigWins,
        setWindowState: (w, st) => {
          w.state = st
          w.lit = st !== WINDOW_STATES.DARK
        }
      },
      ui: { floatText: () => {}, markAmbientDiscovered: () => {} },
      audio: null
    })
    g.state = 'hub'

    // Clicking active `!` windows sequentially 9 times visits all 9 themes without immediate repeats
    let simNow = 50000
    g._spawnHubExclaimWindow(simNow, 15000, 0)
    const seenThemes = []
    const viewedRooms = []
    for (let i = 0; i < 9; i++) {
      simNow += 1000
      const activePool = [...g._hubExclaimRooms]
      const pickRid = activePool.find(id => !g._hubViewedThemes.has(g._hubExclaimTheme.get(id))) || activePool[0]
      expect(pickRid).toBeGreaterThan(0)
      viewedRooms.push(pickRid)
      seenThemes.push(g._hubExclaimTheme.get(pickRid))
      g._consumeHubExclaimRoom(pickRid, { viewed: true, now: simNow })
    }
    expect(new Set(seenThemes).size).toBe(9)

    // Viewed rooms must have a long cooldown (180s) and never reappear after only 60s when unviewed rooms exist
    const viewedSet = new Set(viewedRooms)
    const checkNow = simNow + 60000
    for (const rid of viewedSet) {
      expect((g._hubExclaimCooldowns.get(rid) || 0) - checkNow).toBeGreaterThan(100000)
    }
    for (const activeRid of [...g._hubExclaimRooms]) {
      g._consumeHubExclaimRoom(activeRid, { viewed: true, now: checkNow })
    }
    const nextSpawned = g._spawnHubExclaimWindow(checkNow + 100, 15000, 0)
    expect(nextSpawned).toBeGreaterThan(0)
    expect(viewedSet.has(nextSpawned)).toBe(false)
  })

  it('uses dedicated artwork for main stories and encounters with zero overlap against Hub windows, plus anime watercolor portraits and modal mutex', () => {
    /** @type {Set<string>} */
    const hubUrls = new Set(WINDOW_SCENE_THEMES.map(t => t.artUrl))
    /** @type {Set<string>} */
    const storyUrls = new Set(Object.values(MAIN_STORY_ART_URLS))
    /** @type {Set<string>} */
    const encUrls = new Set(Object.values(ENCOUNTER_ART_URLS))

    expect(storyUrls.size).toBe(6)
    expect(encUrls.size).toBe(5)
    for (const u of storyUrls) {
      expect(u).toContain('./art/story_')
      expect(hubUrls.has(u)).toBe(false)
      expect(encUrls.has(u)).toBe(false)
    }
    for (const u of encUrls) {
      expect(u).toContain('./art/enc_')
      expect(hubUrls.has(u)).toBe(false)
      expect(storyUrls.has(u)).toBe(false)
    }
    expect(getMainStoryArtForRoom(304)).toBe(MAIN_STORY_ART_URLS[304])
    expect(getEncounterArt('chain')).toBe(ENCOUNTER_ART_URLS.resonance)
    expect(getEncounterArt('star')).toBe(ENCOUNTER_ART_URLS.star_birds)
    expect(getEncounterArt('lanterns')).toBe(ENCOUNTER_ART_URLS.lanterns)
    expect(getEncounterArt('cat')).toBe(ENCOUNTER_ART_URLS.rooftop_cat)

    const npcs = Object.values(NPC_CATALOG)
    expect(npcs).toHaveLength(8)
    for (const npc of npcs) {
      expect(npc.avatarUrl).toMatch(/^\.\/art\/portrait_[a-z_]+\.webp/)
      expect(npc.alias).toBeTruthy()
      const imgTag = renderNpcPortraitImg(npc.id)
      expect(imgTag).toContain('<img')
      expect(imgTag).toContain(npc.avatarUrl)
    }

    // Modal mutex: opening a story choice hides any active encounter dock,
    // and encounters triggered while _choiceOpen is true are deferred until choice resolves
    let choiceShown = 0
    let encounterShown = 0
    let encounterHidden = 0
    const mockUi = {
      combo: () => {},
      showChoice: () => { choiceShown += 1 },
      hideChoice: () => {},
      showEncounterDock: () => { encounterShown += 1 },
      hideEncounterDock: () => { encounterHidden += 1 },
      storyResult: () => {},
      setStats: () => {},
      updateCommissions: () => {},
      toast: () => {},
      stampCommission: () => {}
    }
    const gModal = new Game({ scene: { windows: [] }, ui: mockUi, audio: null })
    gModal.state = 'night'
    gModal.night = /** @type {any} */ ({
      index: 0,
      combo: 2,
      warmth: 20,
      litCount: 4,
      maxCombo: 2,
      bestChain: 2,
      resonanceCount: 0,
      storyChoices: 0,
      bondRooms: [],
      litRooms: [102],
      stamped: [],
      endsAt: performance.now() + 60000,
      startedAt: performance.now(),
      data: {
        commissions: [],
        stories: [{
          roomId: 102,
          text: '测试主线',
          choices: [{ id: 'A', label: '选A', outcome: '结果A' }]
        }]
      }
    })

    gModal._openChoice(102)
    expect(choiceShown).toBe(1)
    expect(encounterHidden).toBe(1)
    expect(gModal._choiceOpen).toBe(true)

    // Encounter attempted while choice modal is open must be deferred, not rendered on top
    gModal._presentEncounter({ title: '邻窗共振', eventKey: 'chain', line: 'test' })
    expect(encounterShown).toBe(0)
    expect(gModal._pendingEncounter).toBeTruthy()

    // Resolving choice clears _choiceOpen and schedules deferred encounter
    gModal._resolveChoice(102, gModal.night.data.stories[0], gModal.night.data.stories[0].choices[0])
    expect(gModal._choiceOpen).toBe(false)
    expect(gModal._pendingEncounter).toBeNull()
    clearTimeout(gModal._pendingEncounterTimer)
  })

  it('separates coplanar clocktower/window/snow GLB vertices to prevent z-fighting and builds rooftop parapet railing on grad dorm', () => {
    const fix = Scene.prototype._fixGlbCoplanarGeometry

    // 1. Background lit window & dark frame on the exact same wall plane must separate cleanly
    const mkPlane = () => {
      const geo = new THREE.PlaneGeometry(2, 2)
      return new THREE.Mesh(geo, new THREE.MeshStandardMaterial())
    }
    const glassMesh = mkPlane()
    const lanternMesh = mkPlane()
    const frameMesh = mkPlane()
    fix.call({}, glassMesh, 'Mat_Glass_Dark', true, false)
    fix.call({}, lanternMesh, 'Mat_Lantern_Warm', true, false)
    fix.call({}, frameMesh, 'Mat_Frame_Dark', true, false)

    const zGlass = glassMesh.geometry.attributes.position.getZ(0)
    const zLantern = lanternMesh.geometry.attributes.position.getZ(0)
    const zFrame = frameMesh.geometry.attributes.position.getZ(0)
    expect(zGlass).toBeGreaterThan(0.02)
    expect(zLantern).toBeGreaterThan(zGlass + 0.01)
    expect(zFrame).toBeGreaterThan(zLantern + 0.02)

    // 2. Clocktower snow pyramid vertex expands cleanly outward from spire axis (-19.5, -17.5) & lifts vertically
    const spireGeo = new THREE.BufferGeometry()
    spireGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-18.5, 18.0, -17.5]), 3))
    spireGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0.7, 0.7, 0]), 3))
    const spireMesh = new THREE.Mesh(spireGeo, new THREE.MeshStandardMaterial())
    fix.call({}, spireMesh, 'Mat_Snow_Cap', true, true)
    expect(spireMesh.geometry.attributes.position.getX(0)).toBeGreaterThan(-18.5 + 0.1)
    expect(spireMesh.geometry.attributes.position.getY(0)).toBeGreaterThan(18.0 + 0.05)

    // 3. Rooftop parapet guardrail mounts on flat-roof grad dorm and registers seasonal snow cap
    const fakeScene = {
      dorm: new THREE.Group(),
      _snowNodes: [],
      season: 'winter',
      weather: 'snow'
    }
    Scene.prototype._buildRooftopRailing.call(fakeScene, 'grad')
    const rail = fakeScene.dorm.getObjectByName('Rooftop_Parapet_Railing')
    expect(rail).toBeTruthy()
    expect(fakeScene._snowNodes).toHaveLength(1)
    expect(fakeScene._snowNodes[0].userData.isDormSnow).toBe(true)
    let instCount = 0
    rail.traverse(o => { if (/** @type {any} */ (o).isInstancedMesh) instCount += /** @type {any} */ (o).count })
    expect(instCount).toBeGreaterThan(50)

    // Pitched-roof dorms do not add flat-terrace guardrails
    const fakeUni = { dorm: new THREE.Group(), _snowNodes: [], season: 'winter', weather: 'snow' }
    Scene.prototype._buildRooftopRailing.call(fakeUni, 'university')
    expect(fakeUni.dorm.children).toHaveLength(0)
  })
})
