import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  CAMPUS_CATS,
  CAMPUS_PEDESTRIANS,
  COUPLE_BENCH_INFO,
  CampusCritterSystem,
  renderCatPortraitSvg
} from '../src/campus-critters.js'
import { CAMPUS_TREE_SPECS, DORM_FLANK_TREE_SPECS } from '../src/campus-trees.js'
import { RANDOM_EVENTS } from '../src/random-events.js'
import { loadRecords } from '../src/records.js'
import { renderNationalEmblemSvg } from '../src/music-dial.js'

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
})
