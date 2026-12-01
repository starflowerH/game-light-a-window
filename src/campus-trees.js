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
 * Stripped from the GLBs on mount and replaced here with poster-matched soft painterly cloud-canopy trees.
 */
export const DORM_FLANK_TREE_SPECS = {
  grad: [
    { x: -274, z: 38, scale: 1.26, seed: 307, hero: true },
    { x: 274, z: 38, scale: 1.30, seed: 313, hero: true }
  ],
  university: [],
  highschool: [
    { x: -259, z: 36, scale: 1.10, seed: 331, hero: true }
  ],
  staff: [
    { x: 254, z: 29, scale: 1.12, seed: 347, hero: true }
  ]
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

/** Smooth watercolor-ink bark texture matching the soft anime poster linework. */
function createBarkTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const g = c.getContext('2d')
  if (g) {
    g.fillStyle = '#4f4448'
    g.fillRect(0, 0, 128, 256)
    const rand = mulberry32(90210)
    for (let i = 0; i < 64; i++) {
      const x = rand() * 128
      const w = 2 + rand() * 5
      g.fillStyle = rand() > 0.45 ? 'rgba(34,29,36,0.34)' : 'rgba(116,104,112,0.22)'
      g.fillRect(x, 0, w, 256)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Soft gouache mottled brushstroke texture for sculpted canopy billows (zero jagged alpha edges!). */
function createCanopyGouacheTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')
  if (g) {
    g.fillStyle = '#e6e6e8'
    g.fillRect(0, 0, 256, 256)
    const rand = mulberry32(5150)
    for (let i = 0; i < 160; i++) {
      const x = rand() * 256
      const y = rand() * 256
      const r = 10 + rand() * 26
      const v = 198 + Math.round(rand() * 55)
      const grad = g.createRadialGradient(x, y, 2, x, y, r)
      grad.addColorStop(0, `rgba(${v},${v},${v},0.34)`)
      grad.addColorStop(1, `rgba(${v},${v},${v},0)`)
      g.fillStyle = grad
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.fill()
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Single tumbling 3D falling leaf / sakura petal blade texture. */
function createSingleLeafTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const g = c.getContext('2d')
  if (g) {
    g.clearRect(0, 0, 64, 64)
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.moveTo(32, 54)
    g.quadraticCurveTo(12, 36, 12, 20)
    g.quadraticCurveTo(22, 8, 32, 16)
    g.quadraticCurveTo(42, 8, 52, 20)
    g.quadraticCurveTo(52, 36, 32, 54)
    g.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Build a soft, organic sculpted canopy billow mesh (like hand-painted Ghibli / anime poster cloud-foliage).
 * Gently undulating organic lobes with smooth vertex normals — ZERO jagged edges and ZERO faceted poly look!
 */
function createPainterlyBillowGeometry() {
  const geo = new THREE.IcosahedronGeometry(1.0, 3)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const nx = v.x, ny = v.y, nz = v.z
    // Soft multi-lobe organic puff deformation (slightly fuller & gently flattened underneath like storybook tree crowns)
    const lobe1 = Math.sin(nx * 2.8 + ny * 1.9) * Math.cos(nz * 2.6 - ny * 1.4) * 0.13
    const lobe2 = Math.sin(nx * 5.2 - nz * 4.4) * Math.cos(ny * 4.8) * 0.055
    const r = 1.0 + lobe1 + lobe2
    const yScale = ny < 0 ? 0.72 : 0.88
    pos.setXYZ(i, nx * r, ny * r * yScale, nz * r)
  }
  geo.computeVertexNormals()
  return geo
}

function makeBranchMatrix(a, b, radiusBottom, outMatrix) {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = dir.length()
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5)
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  outMatrix.compose(mid, quat, new THREE.Vector3(radiusBottom, len, radiusBottom))
}

const SEASON_PALETTES = {
  spring: {
    main: [0xe6a8be, 0xf2c2d4, 0xd894ae, 0xf5d4e2],
    shadow: 0x5c3e5a,
    topTint: 0xffeef6,
    topMix: 0.24,
    rim: 0xffcce0,
    fall: [0xffcde0, 0xf7a8c4, 0xffe8f0],
    fallRate: 0.88,
    groundScatterOpacity: 0.36,
    groundScatterColor: 0xf4b2c8
  },
  summer: {
    main: [0x396c52, 0x477d60, 0x2f5c46, 0x568d6c],
    shadow: 0x1a3034,
    topTint: 0x86ba98,
    topMix: 0.20,
    rim: 0x9edcb0,
    fall: [0x6bb878, 0x4b9459, 0x89ce8e],
    fallRate: 0.18,
    groundScatterOpacity: 0.0,
    groundScatterColor: 0x3c7e4e
  },
  autumn: {
    main: [0xd98f46, 0xc8703b, 0xe8ab5c, 0xb85838],
    shadow: 0x4e2d34,
    topTint: 0xf6cf86,
    topMix: 0.22,
    rim: 0xffc66e,
    fall: [0xf2bc4e, 0xe08434, 0xd25534, 0xf7d070],
    fallRate: 0.92,
    groundScatterOpacity: 0.72,
    groundScatterColor: 0xd98a38
  },
  winter: {
    // Poster-matched muted dusty slate-blue foliage billows softly draped with pale winter snow caps!
    main: [0x58627a, 0x67728c, 0x4d566d, 0x747e98],
    shadow: 0x2b3145,
    topTint: 0xd0d6e4,
    topMix: 0.74,
    rim: 0xd6e4f8,
    fall: [0xd8e0ee, 0xc8d2e4, 0xe4eaf6],
    fallRate: 0.14,
    groundScatterOpacity: 0.18,
    groundScatterColor: 0xc2cce0
  }
}

/**
 * Poster-matched soft painterly campus tree system:
 *  - Gently tapered sculptural trunks & visible lower forks
 *  - Soft multi-lobed watercolor cloud canopies with smooth top-snow blanket & moonlight rim
 *  - Gentle GPU breeze sway + drifting seasonal falling leaves/petals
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
    this._rimColU = { value: new THREE.Color(0xffc66e) }
    this._shadowColU = { value: new THREE.Color(0x4e2d34) }
    this._topTintU = { value: new THREE.Color(0xf6cf86) }
    this._topMixU = { value: 0.22 }
    this._snowCapU = { value: 0.45 }
    this._moonRimU = { value: 0.22 }

    this._barkTex = createBarkTexture()
    this._gouacheTex = createCanopyGouacheTexture()
    this._singleLeafTex = createSingleLeafTexture()

    /** @type {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, scaleVec: THREE.Vector3, treeIdx: number, colorSlot: number }>} */
    this._leafSlots = []
    /** @type {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, scaleVec: THREE.Vector3, treeIdx: number, colorSlot: number }>} */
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
   * Generate sculpted trunks, visible lower forks & soft overlapping painterly cloud-canopy billows for a list of trees.
   * @param {Array<{ x: number, z: number, scale: number, seed: number, hero: boolean }>} specs
   */
  _generateTreeGeometryData(specs) {
    /** @type {THREE.Matrix4[]} */
    const branchMatrices = []
    /** @type {THREE.Matrix4[]} */
    const frostMatrices = []
    /** @type {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, scaleVec: THREE.Vector3, treeIdx: number, colorSlot: number }>} */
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
      const trunkH = (56 + rand() * 14) * s
      const leanX = (rand() - 0.5) * 7 * s
      const leanZ = (rand() - 0.5) * 7 * s
      const trunkMid = new THREE.Vector3(base.x + leanX * 0.45, base.y + trunkH * 0.52, base.z + leanZ * 0.45)
      const trunkTop = new THREE.Vector3(base.x + leanX, base.y + trunkH, base.z + leanZ)

      // 1. Subtle flared roots
      for (let r = 0; r < 3; r++) {
        const ra = (r / 3) * Math.PI * 2 + rand() * 0.5
        const rootEnd = new THREE.Vector3(base.x + Math.cos(ra) * 9 * s, base.y - 1, base.z + Math.sin(ra) * 9 * s)
        const rootTop = new THREE.Vector3(base.x + Math.cos(ra) * 2.2 * s, base.y + 12 * s, base.z + Math.sin(ra) * 2.2 * s)
        makeBranchMatrix(rootEnd, rootTop, 2.5 * s, mat4)
        branchMatrices.push(mat4.clone())
      }

      // 2. Sculpted gently leaning main trunk
      makeBranchMatrix(base, trunkMid, 5.2 * s, mat4)
      branchMatrices.push(mat4.clone())
      makeBranchMatrix(trunkMid, trunkTop, 3.8 * s, mat4)
      branchMatrices.push(mat4.clone())

      canopyAnchors.push({ x: trunkTop.x, y: trunkTop.y + 34 * s, z: trunkTop.z, r: 44 * s })

      // 3. Three or four clean supporting forks peeking beneath the cloud canopy (just like the poster!)
      const boughCount = spec.hero ? 4 : 3
      const baseAz = rand() * Math.PI * 2
      for (let bi = 0; bi < boughCount; bi++) {
        const az = baseAz + (bi / boughCount) * Math.PI * 2 + (rand() - 0.5) * 0.45
        const bStart = new THREE.Vector3().lerpVectors(trunkMid, trunkTop, 0.70 + (bi % 2) * 0.24)
        const reach = (20 + rand() * 10) * s
        const rise = (18 + rand() * 10) * s
        const bEnd = new THREE.Vector3(
          bStart.x + Math.cos(az) * reach,
          bStart.y + rise,
          bStart.z + Math.sin(az) * reach
        )
        makeBranchMatrix(bStart, bEnd, 2.1 * s, mat4)
        branchMatrices.push(mat4.clone())

        // Soft frost highlight along the supporting boughs
        const fA = bStart.clone().addScaledVector(up, 1.4 * s)
        const fB = bEnd.clone().addScaledVector(up, 1.2 * s)
        makeBranchMatrix(fA, fB, 1.15 * s, mat4)
        frostMatrices.push(mat4.clone())

        // Lower & outer canopy billows cradling each bough tip (painterly overlapping rounded puffs)
        const lobeCount = spec.hero ? 2 : 1
        for (let li = 0; li < lobeCount; li++) {
          const distK = li === 0 ? 1.05 : 0.72
          const cPos = new THREE.Vector3(
            bStart.x + Math.cos(az + (li ? 0.38 : 0)) * reach * distK + (rand() - 0.5) * 8 * s,
            bEnd.y + (li === 0 ? 10 : 22) * s + (rand() - 0.5) * 6 * s,
            bStart.z + Math.sin(az + (li ? 0.38 : 0)) * reach * distK + (rand() - 0.5) * 8 * s
          )
          const rx = (22 + rand() * 11) * s
          const ry = (18 + rand() * 9) * s
          const rz = (22 + rand() * 11) * s
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(
            (rand() - 0.5) * 0.25,
            rand() * Math.PI * 2,
            (rand() - 0.5) * 0.25
          ))
          leafSlots.push({
            basePos: cPos,
            baseQuat: q,
            scaleVec: new THREE.Vector3(rx, ry, rz),
            treeIdx: ti,
            colorSlot: Math.floor(rand() * 4)
          })
        }
      }

      // 4. Layered central & upper crown billows forming the iconic tapered storybook/poster tree silhouette!
      const midBillows = spec.hero ? 4 : 2
      for (let m = 0; m < midBillows; m++) {
        const ma = (m / midBillows) * Math.PI * 2 + rand() * 0.7
        const mr = (10 + rand() * 14) * s
        const cPos = new THREE.Vector3(
          trunkTop.x + Math.cos(ma) * mr,
          trunkTop.y + (30 + rand() * 18) * s,
          trunkTop.z + Math.sin(ma) * mr
        )
        const rx = (23 + rand() * 10) * s
        const ry = (20 + rand() * 8) * s
        const rz = (23 + rand() * 10) * s
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand() * Math.PI * 2, 0))
        leafSlots.push({
          basePos: cPos,
          baseQuat: q,
          scaleVec: new THREE.Vector3(rx, ry, rz),
          treeIdx: ti,
          colorSlot: Math.floor(rand() * 4)
        })
      }

      // Soft apex dome crowning the top of each tree
      leafSlots.push({
        basePos: new THREE.Vector3(trunkTop.x + (rand() - 0.5) * 6 * s, trunkTop.y + (50 + rand() * 8) * s, trunkTop.z + (rand() - 0.5) * 6 * s),
        baseQuat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand() * Math.PI * 2, 0)),
        scaleVec: new THREE.Vector3((20 + rand() * 6) * s, (18 + rand() * 6) * s, (20 + rand() * 6) * s),
        treeIdx: ti,
        colorSlot: 1
      })
    }

    return { branchMatrices, frostMatrices, leafSlots, canopyAnchors }
  }

  _buildTrees() {
    const data = this._generateTreeGeometryData(CAMPUS_TREE_SPECS)
    this._leafSlots = data.leafSlots
    this._canopyAnchors = data.canopyAnchors

    this._cylGeo = new THREE.CylinderGeometry(0.68, 1.0, 1.0, 8, 1)
    this._barkMat = new THREE.MeshStandardMaterial({
      color: 0x5c4c4a,
      map: this._barkTex,
      roughness: 0.92,
      metalness: 0.02
    })
    this._injectBranchWind(this._barkMat, 0.22)
    this.branchMesh = new THREE.InstancedMesh(this._cylGeo, this._barkMat, data.branchMatrices.length)
    this.branchMesh.castShadow = true
    this.branchMesh.receiveShadow = true
    for (let i = 0; i < data.branchMatrices.length; i++) {
      this.branchMesh.setMatrixAt(i, data.branchMatrices[i])
    }
    this.branchMesh.instanceMatrix.needsUpdate = true
    this.root.add(this.branchMesh)

    this._frostGeo = new THREE.CylinderGeometry(0.55, 0.85, 0.96, 6, 1)
    this._frostMat = new THREE.MeshStandardMaterial({
      color: 0xd0d8e8,
      roughness: 0.94,
      metalness: 0.0
    })
    this._injectBranchWind(this._frostMat, 0.22)
    this.frostMesh = new THREE.InstancedMesh(this._frostGeo, this._frostMat, data.frostMatrices.length)
    for (let i = 0; i < data.frostMatrices.length; i++) {
      this.frostMesh.setMatrixAt(i, data.frostMatrices[i])
    }
    this.frostMesh.instanceMatrix.needsUpdate = true
    this.frostMesh.visible = false
    this.root.add(this.frostMesh)

    // Soft sculpted painterly cloud-canopy billows (poster aesthetic!)
    this._tuftGeo = createPainterlyBillowGeometry()
    this.leafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this._gouacheTex,
      roughness: 0.91,
      metalness: 0.0
    })
    this._injectPosterCanopyShader(this.leafMat)
    this.leafMesh = new THREE.InstancedMesh(this._tuftGeo, this.leafMat, this._leafSlots.length)
    this.leafMesh.castShadow = true
    this.leafMesh.receiveShadow = true
    this.root.add(this.leafMesh)
  }

  /** Swap soft painterly flanking trees matching the active dormitory building. @param {string} dormId */
  setDormStyle(dormId) {
    this._dormId = dormId || 'grad'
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

  _injectBranchWind(mat, amp = 0.22) {
    mat.customProgramCacheKey = () => 'botanical_branch_wind_v2_' + amp.toFixed(2)
    mat.onBeforeCompile = shader => {
      shader.uniforms.uWindTime = this._windTimeU
      shader.uniforms.uWindStr = this._windStrU
      shader.vertexShader = 'uniform float uWindTime;\nuniform float uWindStr;\n' + shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        'vec4 wInst = instanceMatrix * vec4(transformed, 1.0);\n' +
        `float bLift = smoothstep(-190.0, -70.0, wInst.y) * ${amp.toFixed(2)};\n` +
        'float bGust = sin(uWindTime * 1.25 + wInst.x * 0.015 + wInst.z * 0.012);\n' +
        'transformed.x += bGust * uWindStr * 0.55 * bLift;\n'
      )
    }
  }

  /**
   * Poster-style soft gouache canopy shader:
   *  - Gentle organic breeze sway across cloud billows
   *  - Deep atmospheric underside shadow tinting for volumetric anime depth
   *  - Soft snow/blossom top-blanket blending smoothly along upward-facing slopes
   *  - Subtle silver-moon / warm-season Fresnel rim highlight
   */
  _injectPosterCanopyShader(mat) {
    mat.customProgramCacheKey = () => 'botanical_poster_canopy_v3'
    mat.onBeforeCompile = shader => {
      shader.uniforms.uWindTime = this._windTimeU
      shader.uniforms.uWindStr = this._windStrU
      shader.uniforms.uRimCol = this._rimColU
      shader.uniforms.uShadowCol = this._shadowColU
      shader.uniforms.uTopTint = this._topTintU
      shader.uniforms.uTopMix = this._topMixU
      shader.uniforms.uSnowCap = this._snowCapU
      shader.uniforms.uMoonRim = this._moonRimU

      shader.vertexShader =
        'uniform float uWindTime;\nuniform float uWindStr;\n' +
        'varying vec3 vBotWorldPos;\nvarying vec3 vBotWorldNorm;\n' +
        shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        'vec4 bWorld = instanceMatrix * vec4(transformed, 1.0);\n' +
        'vBotWorldPos = bWorld.xyz;\n' +
        'vBotWorldNorm = normalize(mat3(instanceMatrix) * objectNormal);\n' +
        'float canopyH = clamp((bWorld.y + 185.0) / 130.0, 0.12, 1.45);\n' +
        'float macroWave = sin(uWindTime * 1.35 + bWorld.x * 0.014 + bWorld.z * 0.012);\n' +
        'float microBreath = sin(uWindTime * 2.8 + bWorld.x * 0.08 + bWorld.y * 0.09);\n' +
        'float swayAmp = (0.35 + uWindStr * 1.25) * canopyH;\n' +
        'transformed.x += (macroWave * 0.045 + microBreath * 0.014) * swayAmp;\n' +
        'transformed.z += cos(uWindTime * 1.1 + bWorld.z * 0.015) * 0.030 * swayAmp;\n'
      )

      shader.fragmentShader =
        'uniform vec3 uRimCol;\nuniform vec3 uShadowCol;\nuniform vec3 uTopTint;\n' +
        'uniform float uTopMix;\nuniform float uSnowCap;\nuniform float uMoonRim;\n' +
        'varying vec3 vBotWorldPos;\nvarying vec3 vBotWorldNorm;\n' +
        shader.fragmentShader
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\n' +
        'vec3 wNorm = normalize(vBotWorldNorm);\n' +
        'float upFace = clamp(wNorm.y, -1.0, 1.0);\n' +
        'float underShade = smoothstep(0.15, -0.78, upFace);\n' +
        'float topDrift = smoothstep(0.24, 0.76, upFace + 0.10 * sin(vBotWorldPos.x * 0.09 + vBotWorldPos.z * 0.08));\n' +
        'float snowMask = smoothstep(0.32, 0.72, upFace + 0.08 * sin(vBotWorldPos.x * 0.11 - vBotWorldPos.z * 0.10)) * uSnowCap;\n' +
        'vec3 col = mix(gl_FragColor.rgb, uShadowCol * 0.85, underShade * 0.44);\n' +
        'col = mix(col, uTopTint * 0.88, topDrift * uTopMix);\n' +
        'col = mix(col, vec3(0.68, 0.72, 0.82), snowMask * 0.72);\n' +
        'float botRim = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.4);\n' +
        'float crownLift = smoothstep(-155.0, -35.0, vBotWorldPos.y);\n' +
        'col += uRimCol * botRim * (0.09 + uMoonRim * 0.24 + 0.10 * crownLift);\n' +
        'gl_FragColor.rgb = col;\n'
      )
    }
  }

  _buildFallingLeaves() {
    const COUNT = 180
    const geo = new THREE.PlaneGeometry(5.2, 5.2)
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this._singleLeafTex,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.80,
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
        vy: -(11 + rand() * 12),
        vz: (rand() - 0.5) * 8,
        rx: rand() * Math.PI * 2,
        ry: rand() * Math.PI * 2,
        rz: rand() * Math.PI * 2,
        spinX: (rand() - 0.5) * 3.2,
        spinY: (rand() - 0.5) * 4.0,
        spinZ: (rand() - 0.5) * 2.6,
        phase: rand() * Math.PI * 2,
        size: 0.72 + rand() * 0.58,
        treeIdx,
        colorSlot: Math.floor(rand() * 3)
      })
    }
    this.root.add(this.fallMesh)
  }

  _buildGroundScatter() {
    const heroCount = 9
    const perTree = 20
    const total = heroCount * perTree
    const geo = new THREE.PlaneGeometry(5.0, 5.0)
    geo.rotateX(-Math.PI / 2)
    this.scatterMat = new THREE.MeshStandardMaterial({
      color: 0xd98a38,
      map: this._singleLeafTex,
      alphaTest: 0.35,
      transparent: true,
      opacity: 0.72,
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
        this._dummy.scale.setScalar(0.72 + rand() * 0.80)
        this._dummy.updateMatrix()
        this.scatterMesh.setMatrixAt(idx++, this._dummy.matrix)
      }
    }
    this.scatterMesh.instanceMatrix.needsUpdate = true
    this.root.add(this.scatterMesh)
  }

  /**
   * Apply seasonal canopy color palette & fullness to a sculpted billow InstancedMesh.
   * @param {THREE.InstancedMesh | null} mesh
   * @param {Array<{ basePos: THREE.Vector3, baseQuat: THREE.Quaternion, scaleVec: THREE.Vector3, treeIdx: number, colorSlot: number }>} slots
   * @param {typeof SEASON_PALETTES.autumn} pal
   */
  _applySeasonToLeafSet(mesh, slots, pal) {
    if (!mesh || !slots.length) return
    const sizeMod = this.season === 'winter' ? 0.94 : this.season === 'spring' ? 1.04 : 1.0
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]
      this._dummy.position.copy(slot.basePos)
      this._dummy.quaternion.copy(slot.baseQuat)
      this._dummy.scale.copy(slot.scaleVec).multiplyScalar(sizeMod)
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
    this._shadowColU.value.setHex(pal.shadow)
    this._topTintU.value.setHex(pal.topTint)
    this._topMixU.value = pal.topMix

    this._applySeasonToLeafSet(this.leafMesh, this._leafSlots, pal)
    this._applySeasonToLeafSet(this._dormLeafMesh, this._dormLeafSlots, pal)

    for (let i = 0; i < this._fallingLeaves.length; i++) {
      const fl = this._fallingLeaves[i]
      this._tmpColor.setHex(pal.fall[fl.colorSlot % pal.fall.length])
      this.fallMesh.setColorAt(i, this._tmpColor)
    }
    if (this.fallMesh.instanceColor) this.fallMesh.instanceColor.needsUpdate = true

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
    this._moonRimU.value = 0.08 + this._moonBoost * 0.34
  }

  _syncFrost() {
    const isWinter = this.season === 'winter'
    const isSnow = this.weather === 'snow'
    this._snowCapU.value = isWinter ? (isSnow ? 0.92 : 0.74) : (isSnow ? 0.56 : 0.0)
    const showFrost = isWinter || isSnow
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

      const gustX = (12 + windStrength * 24) + Math.sin(t * 1.4 + fl.phase) * (10 + windStrength * 12)
      const gustZ = Math.cos(t * 1.1 + fl.phase * 1.3) * (7 + windStrength * 7)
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
    if (this._gouacheTex) this._gouacheTex.dispose()
    if (this._singleLeafTex) this._singleLeafTex.dispose()
    if (this.root.parent) this.root.parent.remove(this.root)
  }
}
