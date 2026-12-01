import * as THREE from 'three'

const BASE_Y = -210

/**
 * Exact world positions of the 14 deciduous campus trees matching campus_grounds.glb
 * (9 foreground/midground hero trees + 5 background grove silhouettes).
 */
export const CAMPUS_TREE_SPECS = [
  // Foreground plaza & boulevard hero trees
  { x: -372, z: 115, scale: 1.04, seed: 11, hero: true },
  { x: 365, z: 122, scale: 1.08, seed: 23, hero: true },
  { x: -595, z: 317, scale: 0.98, seed: 37, hero: true },
  { x: 595, z: 317, scale: 1.02, seed: 47, hero: true },
  // Midground courtyard & pond trees
  { x: -331, z: -211, scale: 1.18, seed: 59, hero: true },
  { x: 341, z: -211, scale: 1.14, seed: 71, hero: true },
  { x: -557, z: -283, scale: 1.08, seed: 83, hero: true },
  { x: 504, z: -297, scale: 1.10, seed: 97, hero: true },
  { x: 619, z: -278, scale: 1.02, seed: 109, hero: true },
  // Background perimeter grove trees
  { x: -979, z: -450, scale: 1.26, seed: 127, hero: false },
  { x: -322, z: -514, scale: 1.15, seed: 139, hero: false },
  { x: -72, z: -447, scale: 1.20, seed: 151, hero: false },
  { x: 178, z: -459, scale: 1.28, seed: 163, hero: false },
  { x: 1007, z: -479, scale: 1.24, seed: 179, hero: false }
]

/**
 * Exact world positions of the tall deciduous flanking trees embedded inside individual dorm_*.glb files.
 * Stripped from the GLBs on mount and replaced here with sculptural multi-branch seasonal trees.
 */
export const DORM_FLANK_TREE_SPECS = {
  grad: [
    { x: -274, z: 38, scale: 1.34, seed: 307, hero: true },
    { x: 274, z: 38, scale: 1.38, seed: 313, hero: true }
  ],
  university: [],
  highschool: [
    { x: -259, z: 36, scale: 1.12, seed: 331, hero: true }
  ],
  staff: [
    { x: 254, z: 29, scale: 1.14, seed: 347, hero: true }
  ]
}

/** Deterministic PRNG so every tree's branching & foliage stays artistically balanced. */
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

/** Procedural vertical ribbed bark texture for fine trunks & forked limbs. */
function createBarkTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const g = c.getContext('2d')
  if (g) {
    g.fillStyle = '#4e3b30'
    g.fillRect(0, 0, 128, 256)
    const rand = mulberry32(90210)
    for (let i = 0; i < 90; i++) {
      const x = rand() * 128
      const w = 1.5 + rand() * 4.5
      const shade = rand() > 0.45 ? 'rgba(34,24,18,0.48)' : 'rgba(116,92,76,0.26)'
      g.fillStyle = shade
      g.fillRect(x, 0, w, 256)
    }
    for (let i = 0; i < 65; i++) {
      g.fillStyle = 'rgba(26,18,14,0.34)'
      g.fillRect(rand() * 128, rand() * 256, 6 + rand() * 14, 1.8)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Hand-painted painterly foliage cluster card (scalloped ginkgo/blossom silhouette). */
function createLeafClusterTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')
  if (g) {
    g.clearRect(0, 0, 256, 256)
    const rand = mulberry32(4242)
    // Paint 22 overlapping painterly leaf blades arranged in an airy organic spray
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (rand() - 0.5) * 0.45
      const dist = 16 + rand() * 68
      const cx = 128 + Math.cos(ang) * dist
      const cy = 128 + Math.sin(ang) * dist
      const rx = 20 + rand() * 18
      const ry = 13 + rand() * 11
      const rot = ang + (rand() - 0.5) * 0.9
      const light = 212 + Math.round(rand() * 43)
      g.save()
      g.translate(cx, cy)
      g.rotate(rot)
      g.fillStyle = `rgb(${light},${light},${light})`
      g.beginPath()
      g.moveTo(-rx * 0.7, 0)
      g.quadraticCurveTo(0, -ry * 1.15, rx, -ry * 0.25)
      g.quadraticCurveTo(rx * 0.65, 0, rx, ry * 0.25)
      g.quadraticCurveTo(0, ry * 1.15, -rx * 0.7, 0)
      g.fill()
      g.restore()
    }
    // Soft center fill so cluster reads plush from a distance without harsh holes
    const rad = g.createRadialGradient(128, 128, 8, 128, 128, 72)
    rad.addColorStop(0, 'rgba(242,242,242,0.96)')
    rad.addColorStop(0.65, 'rgba(222,222,222,0.78)')
    rad.addColorStop(1, 'rgba(210,210,210,0)')
    g.fillStyle = rad
    g.beginPath()
    g.arc(128, 128, 72, 0, Math.PI * 2)
    g.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Single tumbling 3D falling leaf blade texture (fan/maple silhouette). */
function createSingleLeafTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const g = c.getContext('2d')
  if (g) {
    g.clearRect(0, 0, 64, 64)
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.moveTo(32, 56)
    g.quadraticCurveTo(10, 38, 10, 20)
    g.quadraticCurveTo(22, 6, 32, 16)
    g.quadraticCurveTo(42, 6, 54, 20)
    g.quadraticCurveTo(54, 38, 32, 56)
    g.fill()
    g.strokeStyle = 'rgba(180,140,90,0.45)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(32, 56)
    g.lineTo(32, 20)
    g.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Build a crossed 2-plane botanical tuft geometry for rich volumetric foliage from every camera angle. */
function createLeafTuftGeometry() {
  const g1 = new THREE.PlaneGeometry(34, 34)
  const g2 = new THREE.PlaneGeometry(34, 34)
  g2.rotateY(Math.PI * 0.5)
  const g3 = new THREE.PlaneGeometry(32, 32)
  g3.rotateX(Math.PI * 0.42)

  const parts = [g1, g2, g3]
  const pos = []
  const norm = []
  const uv = []
  const idx = []
  let vOff = 0
  for (const g of parts) {
    const p = g.attributes.position
    const n = g.attributes.normal
    const u = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      norm.push(n.getX(i), n.getY(i), n.getZ(i))
      uv.push(u.getX(i), u.getY(i))
    }
    if (g.index) {
      for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + vOff)
    }
    vOff += p.count
    g.dispose()
  }
  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3))
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  merged.setIndex(idx)
  return merged
}

/** Helper to orient a unit-Y cylinder segment from point A to point B with tapered radius. */
function makeBranchMatrix(a, b, radiusBottom, outMatrix) {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = dir.length()
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5)
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  outMatrix.compose(mid, quat, new THREE.Vector3(radiusBottom, len, radiusBottom))
}

const SEASON_PALETTES = {
  spring: {
    main: [0xf7bed2, 0xfcd7e4, 0xf2a4bf, 0xffeef4],
    fall: [0xffcde0, 0xf7a8c4, 0xffe8f0],
    rim: 0xffbfd6,
    density: 1.0,
    fallRate: 0.92,
    groundScatterOpacity: 0.42,
    groundScatterColor: 0xf4b2c8
  },
  summer: {
    main: [0x2e7246, 0x3e8855, 0x4f9b63, 0x245a38],
    fall: [0x6bb878, 0x4b9459, 0x89ce8e],
    rim: 0x9ef0a4,
    density: 1.0,
    fallRate: 0.24,
    groundScatterOpacity: 0.0,
    groundScatterColor: 0x3c7e4e
  },
  autumn: {
    main: [0xe6a13c, 0xd87634, 0xf0be54, 0xc85434],
    fall: [0xf2bc4e, 0xe08434, 0xd25534, 0xf7d070],
    rim: 0xffbc58,
    density: 0.96,
    fallRate: 1.0,
    groundScatterOpacity: 0.85,
    groundScatterColor: 0xd98a38
  },
  winter: {
    // True seasonal bare/withered trees: ~92% shed leaves, revealing sculptural frost-rimmed branches
    main: [0x7e6450, 0x947962, 0x6a5547, 0xa88f76],
    fall: [0xa6896e, 0x8f745c, 0xc2aa90],
    rim: 0xd8ecff,
    density: 0.08,
    fallRate: 0.22,
    groundScatterOpacity: 0.22,
    groundScatterColor: 0x7c6858
  }
}

/**
 * Fine-detailed procedural campus deciduous tree system:
 *  - Multi-forked tapered trunks, primary/secondary limbs & fine twigs (InstancedMesh)
 *  - Snow-frost branch ridges visible on bare winter limbs & snowy weather
 *  - GPU wind-swaying multi-layer foliage cluster cards (true bare winter trees!)
 *  - 220 animated 3D tumbling falling leaves / sakura petals shedding directly from canopies
 */
export class CampusBotanicalSystem {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.scene = scene
    this.root = new THREE.Group()
    this.root.name = 'CampusBotanicalTrees'
    this.scene.add(this.root)

    this.season = 'autumn'
    this.weather = 'snow'
    this._moonBoost = 0.5
    this._windTimeU = { value: 0 }
    this._windStrU = { value: 0.45 }
    this._rimColU = { value: new THREE.Color(0xffbc58) }
    this._moonRimU = { value: 0.22 }

    this._barkTex = createBarkTexture()
    this._leafTex = createLeafClusterTexture()
    this._singleLeafTex = createSingleLeafTexture()

    /** @type {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, baseScale: number, treeIdx: number, colorSlot: number, winterKeep: boolean }>} */
    this._leafSlots = []
    /** @type {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, baseScale: number, treeIdx: number, colorSlot: number, winterKeep: boolean }>} */
    this._dormLeafSlots = []
    /** @type {Array<{ x: number, y: number, z: number, vx: number, vy: number, vz: number, rx: number, ry: number, rz: number, spinX: number, spinY: number, spinZ: number, phase: number, size: number, treeIdx: number, colorSlot: number }>} */
    this._fallingLeaves = []
    /** @type {Array<{ x: number, y: number, z: number, r: number }>} */
    this._canopyAnchors = []
    /** @type {Array<{ x: number, y: number, z: number, r: number }>} */
    this._dormCanopyAnchors = []

    this._dormFlankGroup = new THREE.Group()
    this._dormFlankGroup.name = 'DormFlankBotanicalTrees'
    this.root.add(this._dormFlankGroup)
    this._dormId = 'grad'
    this._dormBranchMesh = null
    this._dormFrostMesh = null
    this._dormLeafMesh = null

    this._dummy = new THREE.Object3D()
    this._tmpColor = new THREE.Color()

    this._buildTrees()
    this._buildFallingLeaves()
    this._buildGroundScatter()
    this.setDormStyle('grad')
    this.setSeason(this.season)
  }

  /**
   * Procedurally generate trunk, forked boughs, fine twigs, frost ridges & foliage cluster slots for a list of trees.
   * @param {Array<{ x: number, z: number, scale: number, seed: number, hero: boolean }>} specs
   */
  _generateTreeGeometryData(specs) {
    /** @type {THREE.Matrix4[]} */
    const branchMatrices = []
    /** @type {THREE.Matrix4[]} */
    const frostMatrices = []
    /** @type {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, baseScale: number, treeIdx: number, colorSlot: number, winterKeep: boolean }>} */
    const leafSlots = []
    /** @type {Array<{ x: number, y: number, z: number, r: number }>} */
    const canopyAnchors = []
    const mat4 = new THREE.Matrix4()
    const up = new THREE.Vector3(0, 1, 0)

    for (let ti = 0; ti < specs.length; ti++) {
      const spec = specs[ti]
      const rand = mulberry32(spec.seed * 7919)
      const s = spec.scale
      const base = new THREE.Vector3(spec.x, BASE_Y - 1, spec.z)
      const trunkH = (58 + rand() * 14) * s
      const leanX = (rand() - 0.5) * 8 * s
      const leanZ = (rand() - 0.5) * 8 * s
      const trunkMid = new THREE.Vector3(base.x + leanX * 0.45, base.y + trunkH * 0.52, base.z + leanZ * 0.45)
      const trunkTop = new THREE.Vector3(base.x + leanX, base.y + trunkH, base.z + leanZ)

      // 1. Flared root buttresses (3 anchors)
      for (let r = 0; r < 3; r++) {
        const ra = (r / 3) * Math.PI * 2 + rand() * 0.6
        const rootEnd = new THREE.Vector3(base.x + Math.cos(ra) * 10 * s, base.y - 1, base.z + Math.sin(ra) * 10 * s)
        const rootTop = new THREE.Vector3(base.x + Math.cos(ra) * 2.5 * s, base.y + 13 * s, base.z + Math.sin(ra) * 2.5 * s)
        makeBranchMatrix(rootEnd, rootTop, 2.7 * s, mat4)
        branchMatrices.push(mat4.clone())
      }

      // 2. Two-segment sculpted slightly curving main trunk
      makeBranchMatrix(base, trunkMid, 5.4 * s, mat4)
      branchMatrices.push(mat4.clone())
      makeBranchMatrix(trunkMid, trunkTop, 4.1 * s, mat4)
      branchMatrices.push(mat4.clone())

      canopyAnchors.push({ x: trunkTop.x, y: trunkTop.y + 34 * s, z: trunkTop.z, r: 46 * s })

      // 3. Primary boughs (4 for hero trees, 3 for background grove)
      const boughCount = spec.hero ? 4 : 3
      const baseAz = rand() * Math.PI * 2
      for (let bi = 0; bi < boughCount; bi++) {
        const az = baseAz + (bi / boughCount) * Math.PI * 2 + (rand() - 0.5) * 0.42
        const startRatio = 0.72 + (bi % 2) * 0.24
        const bStart = new THREE.Vector3().lerpVectors(trunkMid, trunkTop, startRatio)
        const reach = (28 + rand() * 14) * s
        const rise = (24 + rand() * 14) * s
        const bEnd = new THREE.Vector3(
          bStart.x + Math.cos(az) * reach,
          bStart.y + rise,
          bStart.z + Math.sin(az) * reach
        )
        makeBranchMatrix(bStart, bEnd, 2.45 * s, mat4)
        branchMatrices.push(mat4.clone())

        // Snow/rime frost ridge resting along top of each primary bough
        const fA = bStart.clone().addScaledVector(up, 1.8 * s)
        const fB = bEnd.clone().addScaledVector(up, 1.6 * s)
        makeBranchMatrix(fA, fB, 1.55 * s, mat4)
        frostMatrices.push(mat4.clone())

        // 4. Secondary forked limbs + fine outer twigs
        const subCount = spec.hero ? 3 : 2
        for (let si = 0; si < subCount; si++) {
          const sAz = az + (si - (subCount - 1) / 2) * 0.78 + (rand() - 0.5) * 0.25
          const sStart = new THREE.Vector3().lerpVectors(bStart, bEnd, 0.45 + si * 0.24)
          const sReach = (18 + rand() * 11) * s
          const sRise = (13 + rand() * 12) * s
          const sEnd = new THREE.Vector3(
            sStart.x + Math.cos(sAz) * sReach,
            sStart.y + sRise,
            sStart.z + Math.sin(sAz) * sReach
          )
          makeBranchMatrix(sStart, sEnd, 1.28 * s, mat4)
          branchMatrices.push(mat4.clone())

          const sfA = sStart.clone().addScaledVector(up, 1.0 * s)
          const sfB = sEnd.clone().addScaledVector(up, 0.9 * s)
          makeBranchMatrix(sfA, sfB, 0.86 * s, mat4)
          frostMatrices.push(mat4.clone())

          // Fine sculptural twigs for hero trees (looks stunning in Winter bare silhouette!)
          if (spec.hero) {
            for (let tw = 0; tw < 2; tw++) {
              const tAz = sAz + (tw === 0 ? -0.58 : 0.58) + (rand() - 0.5) * 0.22
              const tStart = new THREE.Vector3().lerpVectors(sStart, sEnd, 0.55 + tw * 0.35)
              const tEnd = new THREE.Vector3(
                tStart.x + Math.cos(tAz) * (10 + rand() * 7) * s,
                tStart.y + (6 + rand() * 8) * s,
                tStart.z + Math.sin(tAz) * (10 + rand() * 7) * s
              )
              makeBranchMatrix(tStart, tEnd, 0.58 * s, mat4)
              branchMatrices.push(mat4.clone())
            }
          }

          // Foliage clusters nestled organically around each secondary limb tip
          const clusterCount = spec.hero ? 7 : 4
          for (let ci = 0; ci < clusterCount; ci++) {
            const pFrac = 0.48 + rand() * 0.62
            const cPos = new THREE.Vector3().lerpVectors(sStart, sEnd, Math.min(1.08, pFrac))
            cPos.x += (rand() - 0.5) * 20 * s
            cPos.y += (rand() - 0.35) * 16 * s
            cPos.z += (rand() - 0.5) * 20 * s
            const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(
              (rand() - 0.5) * 0.5,
              rand() * Math.PI * 2,
              (rand() - 0.5) * 0.5
            ))
            leafSlots.push({
              basePos: cPos,
              baseQuat: q,
              baseScale: (0.76 + rand() * 0.54) * s,
              treeIdx: ti,
              colorSlot: Math.floor(rand() * 4),
              winterKeep: rand() < 0.075
            })
          }
        }
      }

      // Crown apex foliage cap so canopies look full & organic from rooftop view too
      const crownN = spec.hero ? 10 : 5
      for (let k = 0; k < crownN; k++) {
        const ca = (k / crownN) * Math.PI * 2 + rand() * 0.5
        const cr = (6 + rand() * 24) * s
        const cPos = new THREE.Vector3(
          trunkTop.x + Math.cos(ca) * cr,
          trunkTop.y + (26 + rand() * 24) * s,
          trunkTop.z + Math.sin(ca) * cr
        )
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(
          (rand() - 0.5) * 0.4,
          rand() * Math.PI * 2,
          (rand() - 0.5) * 0.4
        ))
        leafSlots.push({
          basePos: cPos,
          baseQuat: q,
          baseScale: (0.85 + rand() * 0.55) * s,
          treeIdx: ti,
          colorSlot: Math.floor(rand() * 4),
          winterKeep: rand() < 0.06
        })
      }
    }

    return { branchMatrices, frostMatrices, leafSlots, canopyAnchors }
  }

  _buildTrees() {
    const data = this._generateTreeGeometryData(CAMPUS_TREE_SPECS)
    this._leafSlots = data.leafSlots
    this._canopyAnchors = data.canopyAnchors

    // Shared tapered bark cylinder geometry & material
    this._cylGeo = new THREE.CylinderGeometry(0.68, 1.0, 1.0, 7, 1)
    this._barkMat = new THREE.MeshStandardMaterial({
      color: 0x685042,
      map: this._barkTex,
      roughness: 0.90,
      metalness: 0.02
    })
    this._injectBranchWind(this._barkMat, 0.28)
    this.branchMesh = new THREE.InstancedMesh(this._cylGeo, this._barkMat, data.branchMatrices.length)
    this.branchMesh.castShadow = true
    this.branchMesh.receiveShadow = true
    for (let i = 0; i < data.branchMatrices.length; i++) {
      this.branchMesh.setMatrixAt(i, data.branchMatrices[i])
    }
    this.branchMesh.instanceMatrix.needsUpdate = true
    this.root.add(this.branchMesh)

    // Snow/rime frost ridge geometry & material resting on top of bare limbs
    this._frostGeo = new THREE.CylinderGeometry(0.55, 0.85, 0.96, 5, 1)
    this._frostMat = new THREE.MeshStandardMaterial({
      color: 0xdbe8f8,
      roughness: 0.90,
      metalness: 0.02
    })
    this._injectBranchWind(this._frostMat, 0.28)
    this.frostMesh = new THREE.InstancedMesh(this._frostGeo, this._frostMat, data.frostMatrices.length)
    for (let i = 0; i < data.frostMatrices.length; i++) {
      this.frostMesh.setMatrixAt(i, data.frostMatrices[i])
    }
    this.frostMesh.instanceMatrix.needsUpdate = true
    this.frostMesh.visible = false
    this.root.add(this.frostMesh)

    // Wind-swaying layered foliage clusters InstancedMesh
    this._tuftGeo = createLeafTuftGeometry()
    this.leafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this._leafTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.0
    })
    this._injectFoliageWind(this.leafMat)
    this.leafMesh = new THREE.InstancedMesh(this._tuftGeo, this.leafMat, this._leafSlots.length)
    this.leafMesh.castShadow = true
    this.leafMesh.receiveShadow = true
    this.root.add(this.leafMesh)
  }

  /** Swap fine multi-branch flanking trees matching the active dormitory building. @param {string} dormId */
  setDormStyle(dormId) {
    this._dormId = dormId || 'grad'
    // Clear previous dorm-flank meshes (geometries & materials are shared, so just remove from group)
    while (this._dormFlankGroup.children.length > 0) {
      this._dormFlankGroup.remove(this._dormFlankGroup.children[0])
    }
    this._dormBranchMesh = null
    this._dormFrostMesh = null
    this._dormLeafMesh = null
    this._dormLeafSlots = []
    this._dormCanopyAnchors = []

    const specs = DORM_FLANK_TREE_SPECS[this._dormId] || []
    if (!specs.length) return

    const data = this._generateTreeGeometryData(specs)
    this._dormLeafSlots = data.leafSlots
    this._dormCanopyAnchors = data.canopyAnchors

    this._dormBranchMesh = new THREE.InstancedMesh(this._cylGeo, this._barkMat, data.branchMatrices.length)
    this._dormBranchMesh.castShadow = true
    this._dormBranchMesh.receiveShadow = true
    for (let i = 0; i < data.branchMatrices.length; i++) {
      this._dormBranchMesh.setMatrixAt(i, data.branchMatrices[i])
    }
    this._dormBranchMesh.instanceMatrix.needsUpdate = true
    this._dormFlankGroup.add(this._dormBranchMesh)

    this._dormFrostMesh = new THREE.InstancedMesh(this._frostGeo, this._frostMat, data.frostMatrices.length)
    for (let i = 0; i < data.frostMatrices.length; i++) {
      this._dormFrostMesh.setMatrixAt(i, data.frostMatrices[i])
    }
    this._dormFrostMesh.instanceMatrix.needsUpdate = true
    this._dormFrostMesh.visible = this.season === 'winter' || this.weather === 'snow'
    this._dormFlankGroup.add(this._dormFrostMesh)

    this._dormLeafMesh = new THREE.InstancedMesh(this._tuftGeo, this.leafMat, this._dormLeafSlots.length)
    this._dormLeafMesh.castShadow = true
    this._dormLeafMesh.receiveShadow = true
    this._dormFlankGroup.add(this._dormLeafMesh)

    this._applySeasonToLeafSet(this._dormLeafMesh, this._dormLeafSlots, SEASON_PALETTES[this.season] || SEASON_PALETTES.autumn)
  }

  _injectBranchWind(mat, amp = 0.28) {
    mat.customProgramCacheKey = () => 'botanical_branch_wind_v1_' + amp.toFixed(2)
    mat.onBeforeCompile = shader => {
      shader.uniforms.uWindTime = this._windTimeU
      shader.uniforms.uWindStr = this._windStrU
      shader.vertexShader = 'uniform float uWindTime;\nuniform float uWindStr;\n' + shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        'vec4 wInst = instanceMatrix * vec4(transformed, 1.0);\n' +
        `float bLift = smoothstep(-190.0, -70.0, wInst.y) * ${amp.toFixed(2)};\n` +
        'float bGust = sin(uWindTime * 1.45 + wInst.x * 0.015 + wInst.z * 0.012);\n' +
        'transformed.x += bGust * uWindStr * 0.65 * bLift;\n'
      )
    }
  }

  _injectFoliageWind(mat) {
    mat.customProgramCacheKey = () => 'botanical_foliage_wind_v2'
    mat.onBeforeCompile = shader => {
      shader.uniforms.uWindTime = this._windTimeU
      shader.uniforms.uWindStr = this._windStrU
      shader.uniforms.uRimCol = this._rimColU
      shader.uniforms.uMoonRim = this._moonRimU
      shader.vertexShader =
        'uniform float uWindTime;\nuniform float uWindStr;\nvarying vec3 vBotWorldPos;\n' +
        shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        'vec4 bWorld = instanceMatrix * vec4(transformed, 1.0);\n' +
        'vBotWorldPos = bWorld.xyz;\n' +
        'float canopyH = clamp((bWorld.y + 185.0) / 115.0, 0.15, 1.6);\n' +
        'float macroWave = sin(uWindTime * 1.65 + bWorld.x * 0.014 + bWorld.z * 0.011);\n' +
        'float leafFlutter = sin(uWindTime * 5.2 + bWorld.x * 0.19 + bWorld.y * 0.23 + bWorld.z * 0.17);\n' +
        'float gust = 0.55 + 0.45 * sin(uWindTime * 0.72 + bWorld.x * 0.008);\n' +
        'float swayAmp = (0.45 + uWindStr * 1.65) * canopyH * gust;\n' +
        'transformed.x += macroWave * 2.4 * swayAmp + leafFlutter * 0.85 * (0.35 + uWindStr * 0.9);\n' +
        'transformed.y += cos(uWindTime * 3.8 + bWorld.x * 0.14) * 0.65 * (0.3 + uWindStr * 0.7);\n' +
        'transformed.z += cos(uWindTime * 1.35 + bWorld.z * 0.016) * 1.45 * swayAmp;\n'
      )
      shader.fragmentShader =
        'uniform vec3 uRimCol;\nuniform float uMoonRim;\nvarying vec3 vBotWorldPos;\n' +
        shader.fragmentShader
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\n' +
        'float botRim = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.1);\n' +
        'float topLift = smoothstep(-165.0, -55.0, vBotWorldPos.y);\n' +
        'gl_FragColor.rgb += uRimCol * botRim * (0.12 + uMoonRim * 0.32 + 0.14 * topLift);\n'
      )
    }
  }

  _buildFallingLeaves() {
    const COUNT = 220
    const geo = new THREE.PlaneGeometry(5.6, 5.6)
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this._singleLeafTex,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.78,
      metalness: 0.0
    })
    this.fallMesh = new THREE.InstancedMesh(geo, mat, COUNT)
    this.fallMesh.frustumCulled = false
    const rand = mulberry32(2026)
    const heroCount = 9
    for (let i = 0; i < COUNT; i++) {
      const treeIdx = i % heroCount
      const anc = this._canopyAnchors[treeIdx] || { x: -372, y: -110, z: 115, r: 44 }
      const ang = rand() * Math.PI * 2
      const rad = rand() * anc.r
      this._fallingLeaves.push({
        x: anc.x + Math.cos(ang) * rad,
        y: BASE_Y + 8 + rand() * 145,
        z: anc.z + Math.sin(ang) * rad,
        vx: (rand() - 0.5) * 10,
        vy: -(11 + rand() * 13),
        vz: (rand() - 0.5) * 8,
        rx: rand() * Math.PI * 2,
        ry: rand() * Math.PI * 2,
        rz: rand() * Math.PI * 2,
        spinX: (rand() - 0.5) * 3.4,
        spinY: (rand() - 0.5) * 4.2,
        spinZ: (rand() - 0.5) * 2.8,
        phase: rand() * Math.PI * 2,
        size: 0.72 + rand() * 0.62,
        treeIdx,
        colorSlot: Math.floor(rand() * 3)
      })
    }
    this.root.add(this.fallMesh)
  }

  /** Subtle fallen-leaf rings resting on the grass/sidewalk beneath hero trees in Autumn & Spring. */
  _buildGroundScatter() {
    const heroCount = 9
    const perTree = 22
    const total = heroCount * perTree
    const geo = new THREE.PlaneGeometry(5.2, 5.2)
    geo.rotateX(-Math.PI / 2)
    this.scatterMat = new THREE.MeshStandardMaterial({
      color: 0xd98a38,
      map: this._singleLeafTex,
      alphaTest: 0.35,
      transparent: true,
      opacity: 0.85,
      roughness: 0.90,
      depthWrite: false
    })
    this.scatterMesh = new THREE.InstancedMesh(geo, this.scatterMat, total)
    const rand = mulberry32(7731)
    let idx = 0
    for (let ti = 0; ti < heroCount; ti++) {
      const spec = CAMPUS_TREE_SPECS[ti]
      for (let k = 0; k < perTree; k++) {
        const a = rand() * Math.PI * 2
        const r = 12 + rand() * 48 * spec.scale
        this._dummy.position.set(spec.x + Math.cos(a) * r, BASE_Y + 1.8 + (k % 3) * 0.15, spec.z + Math.sin(a) * r)
        this._dummy.rotation.set(0, rand() * Math.PI * 2, 0)
        this._dummy.scale.setScalar(0.75 + rand() * 0.85)
        this._dummy.updateMatrix()
        this.scatterMesh.setMatrixAt(idx++, this._dummy.matrix)
      }
    }
    this.scatterMesh.instanceMatrix.needsUpdate = true
    this.root.add(this.scatterMesh)
  }

  /**
   * Apply seasonal leaf scale (true bare winter trees!) and per-cluster color palette to a foliage InstancedMesh.
   * @param {THREE.InstancedMesh | null} mesh
   * @param {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, baseScale: number, treeIdx: number, colorSlot: number, winterKeep: boolean }>} slots
   * @param {typeof SEASON_PALETTES.autumn} pal
   */
  _applySeasonToLeafSet(mesh, slots, pal) {
    if (!mesh || !slots.length) return
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]
      let sc = slot.baseScale
      if (this.season === 'winter') {
        sc = slot.winterKeep ? slot.baseScale * 0.42 : 0.0001
      } else if (this.season === 'autumn') {
        sc = slot.baseScale * 0.96
      }
      this._dummy.position.copy(slot.basePos)
      this._dummy.quaternion.copy(slot.baseQuat)
      this._dummy.scale.setScalar(sc)
      this._dummy.updateMatrix()
      mesh.setMatrixAt(i, this._dummy.matrix)

      const hex = pal.main[slot.colorSlot % pal.main.length]
      this._tmpColor.setHex(hex)
      mesh.setColorAt(i, this._tmpColor)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }

  /** @param {string} seasonId */
  setSeason(seasonId) {
    this.season = SEASON_PALETTES[seasonId] ? seasonId : 'autumn'
    const pal = SEASON_PALETTES[this.season]
    this._rimColU.value.setHex(pal.rim)

    this._applySeasonToLeafSet(this.leafMesh, this._leafSlots, pal)
    this._applySeasonToLeafSet(this._dormLeafMesh, this._dormLeafSlots, pal)

    // Color falling leaves for current season
    for (let i = 0; i < this._fallingLeaves.length; i++) {
      const fl = this._fallingLeaves[i]
      this._tmpColor.setHex(pal.fall[fl.colorSlot % pal.fall.length])
      this.fallMesh.setColorAt(i, this._tmpColor)
    }
    if (this.fallMesh.instanceColor) this.fallMesh.instanceColor.needsUpdate = true

    // Ground scatter
    this.scatterMat.color.setHex(pal.groundScatterColor)
    this.scatterMat.opacity = pal.groundScatterOpacity
    this.scatterMesh.visible = pal.groundScatterOpacity > 0.05

    this._syncFrost()
  }

  /** @param {string} weatherId */
  setWeather(weatherId) {
    this.weather = weatherId || 'clear'
    this._syncFrost()
  }

  /** @param {number} level 0..1 */
  setMoonlight(level) {
    this._moonBoost = Math.max(0, Math.min(1, Number(level) || 0))
    this._moonRimU.value = 0.08 + this._moonBoost * 0.42
  }

  _syncFrost() {
    const showFrost = this.season === 'winter' || this.weather === 'snow'
    if (this.frostMesh) this.frostMesh.visible = showFrost
    if (this._dormFrostMesh) this._dormFrostMesh.visible = showFrost
  }

  /** @param {number} t @param {number} dt @param {number} windStrength */
  update(t, dt, windStrength = 0.4) {
    this._windTimeU.value = t
    this._windStrU.value = windStrength

    const pal = SEASON_PALETTES[this.season] || SEASON_PALETTES.autumn
    const windBoost = this.weather === 'wind' ? 1.0 : 0.0
    const activeRatio = Math.min(1, pal.fallRate + windBoost * 0.55)
    const activeCount = Math.round(this._fallingLeaves.length * activeRatio)
    const flankAnchors = this._dormCanopyAnchors

    for (let i = 0; i < this._fallingLeaves.length; i++) {
      const fl = this._fallingLeaves[i]
      if (i >= activeCount) {
        this._dummy.position.set(0, -9999, 0)
        this._dummy.scale.setScalar(0.0001)
        this._dummy.updateMatrix()
        this.fallMesh.setMatrixAt(i, this._dummy.matrix)
        continue
      }

      const gustX = (14 + windStrength * 26) + Math.sin(t * 1.4 + fl.phase) * (12 + windStrength * 14)
      const gustZ = Math.cos(t * 1.1 + fl.phase * 1.3) * (8 + windStrength * 8)
      fl.x += (fl.vx * 0.25 + gustX) * dt
      fl.y += fl.vy * (0.85 + windStrength * 0.16) * dt
      fl.z += (fl.vz * 0.25 + gustZ) * dt
      fl.rx += fl.spinX * (1 + windStrength * 0.6) * dt
      fl.ry += fl.spinY * (1 + windStrength * 0.6) * dt
      fl.rz += fl.spinZ * dt

      if (fl.y < BASE_Y + 2) {
        const useFlank = flankAnchors.length > 0 && (i % 3 === 0)
        const anc = useFlank
          ? flankAnchors[i % flankAnchors.length]
          : (this._canopyAnchors[fl.treeIdx] || { x: -372, y: -100, z: 115, r: 44 })
        const a = (t * 2.1 + i * 1.37) % (Math.PI * 2)
        const rr = ((i * 37) % 100) / 100 * anc.r
        fl.x = anc.x + Math.cos(a) * rr
        fl.y = anc.y + (((i * 53) % 42) - 18)
        fl.z = anc.z + Math.sin(a) * rr
      }

      this._dummy.position.set(fl.x, fl.y, fl.z)
      this._dummy.rotation.set(fl.rx, fl.ry, fl.rz)
      this._dummy.scale.setScalar(fl.size)
      this._dummy.updateMatrix()
      this.fallMesh.setMatrixAt(i, this._dummy.matrix)
    }
    this.fallMesh.instanceMatrix.needsUpdate = true
  }

  dispose() {
    if (this._cylGeo) this._cylGeo.dispose()
    if (this._barkMat) this._barkMat.dispose()
    if (this._frostGeo) this._frostGeo.dispose()
    if (this._frostMat) this._frostMat.dispose()
    if (this._tuftGeo) this._tuftGeo.dispose()
    if (this.leafMat) this.leafMat.dispose()
    if (this.fallMesh) { this.fallMesh.geometry.dispose(); /** @type {any} */ (this.fallMesh.material).dispose() }
    if (this.scatterMesh) { this.scatterMesh.geometry.dispose(); this.scatterMat.dispose() }
    if (this._barkTex) this._barkTex.dispose()
    if (this._leafTex) this._leafTex.dispose()
    if (this._singleLeafTex) this._singleLeafTex.dispose()
    if (this.root.parent) this.root.parent.remove(this.root)
  }
}
