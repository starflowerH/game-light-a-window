import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  CAMPUS_CATS,
  CAMPUS_PEDESTRIANS,
  COUPLE_BENCH_INFO,
  CampusCritterSystem,
  renderCatPortraitSvg
} from '../src/campus-critters.js'
import { WINDOW_SCENE_THEMES, WINDOW_VIGNETTE_POOL, getWindowEventVignette } from '../src/campus-vignettes.js'
import { CAMPUS_TREE_SPECS, DORM_FLANK_TREE_SPECS } from '../src/campus-trees.js'
import { RANDOM_EVENTS } from '../src/random-events.js'
import { loadRecords } from '../src/records.js'
import { renderNationalEmblemSvg } from '../src/music-dial.js'
import { Game } from '../src/game.js'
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
    expect(WINDOW_SCENE_THEMES).toHaveLength(6)
    const urls = new Set(WINDOW_SCENE_THEMES.map(t => t.artUrl))
    expect(urls.size).toBe(6)
    for (const u of urls) expect(u).toContain('./art/win_dorm_')
    const poolText = JSON.stringify(WINDOW_VIGNETTE_POOL)
    expect(poolText).not.toMatch(/望远镜|红枣茶|绿豆汤|送汤/)
    expect(getWindowEventVignette(304, 0, 1).artUrl).toContain('win_dorm_408_math')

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
})
