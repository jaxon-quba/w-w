/**
 * The world, drawn: a white studio floor painted as an airfield, a flock of
 * paper darts above it, their shadows, and a lens with shallow focus.
 *
 * `createWorld` is given a canvas and returns a few functions. It runs the
 * same in a worker (app/world/worker.ts, the normal case), on the page, and
 * in the script that renders the still frames (scripts/stills.mjs).
 *
 * How a frame is made:
 *   1. the flock moves (flock.ts),
 *   2. every dart is drawn flat on the floor along the light, small and soft: the shadows,
 *   3. the floor, the darts and the few solid objects are drawn,
 *   4. focus: what is nearer or farther than the formation is blurred.
 */
import {
  BufferAttribute, BufferGeometry, ColorManagement, CustomBlending, DepthTexture, DoubleSide, DynamicDrawUsage,
  InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearSRGBColorSpace,
  Mesh, NearestFilter, NoBlending, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry,
  Scene, ShaderMaterial, Texture, TorusGeometry, UnsignedIntType, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { COLORS, DART_COUNT, FRAMING, STATION_SPACING, STATIONS, stationIndex, type Format, type Tier } from './config'
import { DART_STRIDE, Flock } from './flock'
import { RING_LOOP, RING_RADIUS, SCREEN } from './formations'
import {
  blurFragment, dartFragment, dartShadowVertex, dartVertex, floorFragment, floorVertex, focusFragment,
  objectShadowVertex, objectVertex, pictureFragment, screenVertex, shadowFragment, solidFragment,
} from './shaders'
import { lightAt, type Light } from './sun'

export interface WorldOptions {
  canvas: HTMLCanvasElement | OffscreenCanvas
  width: number
  height: number
  /** The screen's pixel ratio. The world draws at this or lower, depending on the tier. */
  pixelRatio: number
  format: Format
  tier: Tier
  /** Local time of day in hours, which decides the light. */
  hour: number
  /** Still frames are drawn once, at the best quality, whatever it costs. */
  still?: boolean
  /** The browser draws with the processor, not a graphics card: draw as little as will do. */
  software?: boolean
}

/** What the page tells the world. Everything is eased on the way, so the page can jump. */
export interface WorldState {
  /** Where along the runway: a station's index plus the fraction travelled to the next. */
  station: number
  /** How firmly the flock holds its formation: 0 scattered, 1 locked. */
  lock: number
  /** Progress inside the formation. */
  phase: number
  /** Which variant of the formation. */
  variant: number
  /** How much the screen's darts show the picture, and how much of the real picture shows. */
  mosaic: number
  picture: number
  /** The pointer, in screen coordinates from -1 to 1 (y up), or null when there is none. */
  pointer: [number, number] | null
}

export interface World {
  setState(state: Partial<WorldState>): void
  resize(width: number, height: number, pixelRatio: number, format: Format): void
  setTier(tier: Tier): void
  setHour(hour: number): void
  /** `numerals`: the numbers painted on the floor. `picture`: the product screen. */
  setTexture(name: 'numerals' | 'picture', image: ImageBitmap | HTMLCanvasElement | OffscreenCanvas): void
  setSignature(points: [number, number][] | null): void
  setOpenRoles(count: number): void
  setOwnDart(present: boolean): void
  /** Sends the visitor's dart off from a point on the screen (-1 to 1, y up). */
  launch(x: number, y: number): void
  /** For a few seconds the flock forms an arrow pointing at this point of the screen (-1 to 1, y up). */
  pointAt(x: number, y: number, seconds?: number): void
  /** Moves the world on by `dt` seconds and draws it. */
  frame(time: number, dt: number): void
  /** Jumps straight to the state it is heading for, without the easing. For still frames. */
  settle(seconds?: number): void
  readonly darts: number
  readonly light: Light
  dispose(): void
}

interface Quality {
  /** The most pixels per screen pixel. */
  ratio: number
  /** The most pixels in all, in millions: a very large window is drawn a little coarser rather than slower. */
  pixels: number
  /** Samples per pixel for smooth edges. */
  samples: number
  /** How many samples the focus blur takes; 0 turns focus off. */
  focusTaps: number
  /** Size of the shadow picture relative to the screen, and how far it is blurred. */
  shadowScale: number
  shadowBlur: number
}

const QUALITY: Record<1 | 2 | 3, Quality> = {
  1: { ratio: 1.25, pixels: 2, samples: 2, focusTaps: 0, shadowScale: 0.4, shadowBlur: 1.5 },
  2: { ratio: 1.5, pixels: 3, samples: 4, focusTaps: 16, shadowScale: 0.5, shadowBlur: 2.1 },
  3: { ratio: 2, pixels: 4.4, samples: 4, focusTaps: 30, shadowScale: 0.5, shadowBlur: 2.5 },
}
const STILL_QUALITY: Quality = { ratio: 2, pixels: 64, samples: 4, focusTaps: 72, shadowScale: 0.75, shadowBlur: 3.4 }
const SOFTWARE_QUALITY: Quality = { ratio: 0.8, pixels: 1, samples: 0, focusTaps: 0, shadowScale: 0.4, shadowBlur: 1.3 }

/** The length of a dart, nose to tail, in world units. */
const DART_SIZE = 0.215

/** A folded paper dart: two wings and the keel between them. Its nose points along +Z. */
function dartGeometry(): BufferGeometry {
  const nose = [0, 0, 0.5]
  const rootL = [-0.035, 0, -0.5]
  const rootR = [0.035, 0, -0.5]
  const tipL = [-0.36, 0.075, -0.5]
  const tipR = [0.36, 0.075, -0.5]
  const keel = [0, -0.17, -0.44]
  const triangles = [
    [nose, tipL, rootL],
    [nose, rootR, tipR],
    [nose, rootL, keel],
    [nose, keel, rootR],
  ]
  const position: number[] = []
  const normal: number[] = []
  const bary: number[] = []
  for (const [a, b, c] of triangles) {
    const u = [b![0]! - a![0]!, b![1]! - a![1]!, b![2]! - a![2]!]
    const v = [c![0]! - a![0]!, c![1]! - a![1]!, c![2]! - a![2]!]
    const n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!]
    const length = Math.hypot(n[0]!, n[1]!, n[2]!)
    for (const [index, vertex] of [a, b, c].entries()) {
      position.push(...vertex!)
      normal.push(n[0]! / length, n[1]! / length, n[2]! / length)
      bary.push(index === 0 ? 1 : 0, index === 1 ? 1 : 0, index === 2 ? 1 : 0)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
  geometry.setAttribute('bary', new BufferAttribute(new Float32Array(bary), 3))
  return geometry
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function createWorld(options: WorldOptions): World {
  // Colours are written as they should look; nothing is converted on the way out.
  ColorManagement.enabled = false

  const renderer = new WebGLRenderer({
    canvas: options.canvas as HTMLCanvasElement,
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  })
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.autoClear = true
  renderer.setClearColor((Math.round(COLORS.paper[0] * 255) << 16) | (Math.round(COLORS.paper[1] * 255) << 8) | Math.round(COLORS.paper[2] * 255), 1)

  let format = options.format
  let tier = options.tier
  let width = options.width
  let height = options.height
  let pixelRatio = options.pixelRatio
  let quality: Quality = options.still ? STILL_QUALITY : options.software ? SOFTWARE_QUALITY : QUALITY[(tier || 1) as 1 | 2 | 3]
  let light = lightAt(options.hour)

  const state: WorldState = { station: 0, lock: 0, phase: 0, variant: 0, mosaic: 0, picture: 0, pointer: null }
  /** The eased values the frame is drawn from. */
  const now = { station: 0, phase: 0, mosaic: 0, picture: 0, whiteout: 0, pointerX: 0, pointerY: 0, pointerOn: 0 }
  let jumping: 'no' | 'out' | 'in' = 'no'
  let first = true
  /** The arrow: where on screen it points, how long it has left, and how formed it is. */
  const signal = { x: 0, y: 0, left: 0, amount: 0, angle: 0 }

  /* Shared values the shaders read -------------------------------------------- */

  const shared = {
    uLight: { value: new Vector3() },
    uKey: { value: new Vector3() },
    uSky: { value: new Vector3() },
    uBounce: { value: new Vector3() },
    uPaper: { value: new Vector3(...COLORS.paper) },
    uInk: { value: new Vector3(...COLORS.ink) },
    uFogNear: { value: 34 },
    uFogFar: { value: 120 },
    uWhiteout: { value: 0 },
  }

  function applyLight() {
    shared.uLight.value.set(...light.direction)
    shared.uKey.value.set(...light.key)
    shared.uSky.value.set(...light.sky)
    shared.uBounce.value.set(...light.bounce)
    floorMaterial.uniforms.uShadow!.value.set(...light.shadow)
    floorMaterial.uniforms.uShadowStrength!.value = light.shadowStrength
  }

  /* The camera ---------------------------------------------------------------- */

  const camera = new PerspectiveCamera(FRAMING[format].fov, width / height, 0.6, 420)
  const lookAt = new Vector3()

  /* The floor ----------------------------------------------------------------- */

  const scene = new Scene()
  const runwayLength = STATIONS.length * STATION_SPACING + 260
  const floorMaterial = new ShaderMaterial({
    vertexShader: floorVertex,
    fragmentShader: floorFragment,
    uniforms: {
      ...shared,
      tShadow: { value: null },
      tNumerals: { value: null },
      uHasNumerals: { value: 0 },
      uResolution: { value: new Vector2(1, 1) },
      uRunwayX: { value: FRAMING[format].center[0] },
      uNumeral: { value: new Vector3() },
      uAccent: { value: 0 },
      uSpacing: { value: STATION_SPACING },
      uStations: { value: STATIONS.length },
      uPaint: { value: new Vector3(...COLORS.paint) },
      uOrange: { value: new Vector3(...COLORS.orange) },
      uShadow: { value: new Vector3(0.5, 0.5, 0.55) },
      uShadowStrength: { value: 0.7 },
      uMarkings: { value: 1 },
    },
  })
  const floor = new Mesh(new PlaneGeometry(600, runwayLength), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.z = 120 - runwayLength / 2
  floor.frustumCulled = false
  floor.renderOrder = 0
  scene.add(floor)

  /* The darts, and their shadows ------------------------------------------------ */

  const shadowScene = new Scene()
  const dartBase = dartGeometry()
  const dartMaterial = new ShaderMaterial({
    vertexShader: dartVertex,
    fragmentShader: dartFragment,
    uniforms: { ...shared, uSize: { value: DART_SIZE } },
    side: DoubleSide,
  })
  const shadowUniforms = { uLight: shared.uLight, uStrength: { value: 0.5 }, uFalloff: { value: 0.16 } }
  const dartShadowMaterial = new ShaderMaterial({
    vertexShader: dartShadowVertex,
    fragmentShader: shadowFragment,
    uniforms: { ...shadowUniforms, uSize: { value: DART_SIZE } },
    side: DoubleSide,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  })

  let flock!: Flock
  let dartGeometryInstanced: InstancedBufferGeometry | null = null
  let dartBuffer!: InstancedInterleavedBuffer
  let darts: Mesh | null = null
  let dartShadows: Mesh | null = null
  let openRoles = 0
  let signature: [number, number][] | null = null
  let ownDart = false
  let pictureSource: ImageBitmap | HTMLCanvasElement | OffscreenCanvas | null = null

  function buildFlock() {
    if (darts) {
      scene.remove(darts)
      shadowScene.remove(dartShadows!)
      dartGeometryInstanced!.dispose()
    }
    const count = options.still ? 4600 : DART_COUNT[tier]
    flock = new Flock(Math.max(1, count), format)
    flock.setOptions({ openRoles, signature })
    flock.ownDart = ownDart ? flock.count - 1 : -1
    const geometry = new InstancedBufferGeometry()
    geometry.setAttribute('position', dartBase.getAttribute('position'))
    geometry.setAttribute('normal', dartBase.getAttribute('normal'))
    geometry.setAttribute('bary', dartBase.getAttribute('bary'))
    dartBuffer = new InstancedInterleavedBuffer(flock.data, DART_STRIDE, 1)
    dartBuffer.setUsage(DynamicDrawUsage)
    geometry.setAttribute('iPos', new InterleavedBufferAttribute(dartBuffer, 3, 0))
    geometry.setAttribute('iDir', new InterleavedBufferAttribute(dartBuffer, 3, 3))
    geometry.setAttribute('iUp', new InterleavedBufferAttribute(dartBuffer, 3, 6))
    geometry.setAttribute('iCol', new InterleavedBufferAttribute(dartBuffer, 3, 9))
    geometry.setAttribute('iSize', new InterleavedBufferAttribute(dartBuffer, 1, 12))
    geometry.instanceCount = flock.count
    dartGeometryInstanced = geometry
    darts = new Mesh(geometry, dartMaterial)
    darts.frustumCulled = false
    darts.renderOrder = 1
    scene.add(darts)
    dartShadows = new Mesh(geometry, dartShadowMaterial)
    dartShadows.frustumCulled = false
    shadowScene.add(dartShadows)
    if (pictureSource) samplePicture()
    first = true
  }

  /* The ring the flock threads --------------------------------------------------- */

  const ringMaterial = new ShaderMaterial({
    vertexShader: objectVertex,
    fragmentShader: solidFragment,
    uniforms: { ...shared, uColour: { value: new Vector3(...COLORS.orange) }, uOpacity: { value: 1 } },
  })
  const ring = new Mesh(new TorusGeometry(RING_RADIUS, 0.06, 12, 96), ringMaterial)
  const ringShadowMaterial = new ShaderMaterial({
    vertexShader: objectShadowVertex,
    fragmentShader: shadowFragment,
    uniforms: { ...shadowUniforms, uStrength: { value: 0.75 } },
    side: DoubleSide,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  })
  const ringShadow = new Mesh(ring.geometry, ringShadowMaterial)
  {
    // The ring faces along the loop where the loop passes through it.
    const before = RING_LOOP[RING_LOOP.length - 1]!
    const after = RING_LOOP[1]!
    const through = new Vector3(after[0] - before[0], after[1] - before[1], after[2] - before[2]).normalize()
    ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), through)
    ring.renderOrder = 2
    scene.add(ring)
    ringShadow.matrixAutoUpdate = false
    shadowScene.add(ringShadow)
  }

  /* The product's real screen ---------------------------------------------------- */

  const pictureTexture = new Texture()
  // Pictures are uploaded as they are, top row first, whether they come as a canvas or a bitmap.
  pictureTexture.flipY = false
  pictureTexture.minFilter = LinearFilter
  pictureTexture.magFilter = LinearFilter
  pictureTexture.generateMipmaps = false
  const pictureMaterial = new ShaderMaterial({
    vertexShader: objectVertex,
    fragmentShader: pictureFragment,
    uniforms: {
      tPicture: { value: pictureTexture },
      uInk: shared.uInk,
      uPaper: shared.uPaper,
      uWhiteout: shared.uWhiteout,
      uOpacity: { value: 0 },
      uSizePx: { value: new Vector2(SCREEN.width, SCREEN.height) },
    },
    transparent: true,
    depthWrite: false,
  })
  const picture = new Mesh(new PlaneGeometry(SCREEN.width, SCREEN.height), pictureMaterial)
  picture.rotation.x = -SCREEN.lean
  picture.renderOrder = 3
  picture.visible = false
  scene.add(picture)

  function samplePicture() {
    // The darts of the screen formation each take the colour of their own point of the picture.
    const [columns, rows] = flock.screenGrid()
    const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(columns, rows) : Object.assign(document.createElement('canvas'), { width: columns, height: rows })
    const context = canvas.getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null
    if (!context || !pictureSource) return
    context.imageSmoothingQuality = 'high'
    context.drawImage(pictureSource as CanvasImageSource, 0, 0, columns, rows)
    const pixels = context.getImageData(0, 0, columns, rows).data
    const rgb = new Float32Array(columns * rows * 3)
    for (let i = 0; i < columns * rows; i++) {
      rgb[i * 3] = pixels[i * 4]! / 255
      rgb[i * 3 + 1] = pixels[i * 4 + 1]! / 255
      rgb[i * 3 + 2] = pixels[i * 4 + 2]! / 255
    }
    flock.setPicture(rgb, columns, rows)
  }

  /* Off-screen pictures: the scene, the shadows ------------------------------------ */

  let sceneTarget!: WebGLRenderTarget
  let shadowTarget!: WebGLRenderTarget
  let shadowBlurTarget!: WebGLRenderTarget
  const screenCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const screenQuad = new Mesh(new PlaneGeometry(2, 2))
  screenQuad.frustumCulled = false
  const screenScene = new Scene()
  screenScene.add(screenQuad)

  const blurMaterial = new ShaderMaterial({
    vertexShader: screenVertex,
    fragmentShader: blurFragment,
    uniforms: { tSource: { value: null }, uStep: { value: new Vector2() } },
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  })
  let focusMaterial!: ShaderMaterial

  function buildFocus() {
    focusMaterial?.dispose()
    focusMaterial = new ShaderMaterial({
      vertexShader: screenVertex,
      fragmentShader: focusFragment(quality.focusTaps),
      uniforms: {
        tColour: { value: null },
        tDepth: { value: null },
        uTexel: { value: new Vector2() },
        uNear: { value: camera.near },
        uFar: { value: camera.far },
        uFocus: { value: 17 },
        uRange: { value: 0.07 },
        uMaxBlur: { value: 9 },
        uGrain: { value: 0.022 },
        uTime: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
    })
  }

  function buildTargets() {
    sceneTarget?.dispose()
    shadowTarget?.dispose()
    shadowBlurTarget?.dispose()
    const ratio = Math.min(pixelRatio, quality.ratio, Math.sqrt(quality.pixels * 1e6 / Math.max(1, width * height)))
    const w = Math.max(2, Math.round(width * ratio))
    const h = Math.max(2, Math.round(height * ratio))
    renderer.setPixelRatio(1)
    renderer.setSize(w, h, false)
    const depthTexture = new DepthTexture(w, h, UnsignedIntType)
    depthTexture.minFilter = NearestFilter
    depthTexture.magFilter = NearestFilter
    sceneTarget = new WebGLRenderTarget(w, h, { samples: quality.samples, depthTexture, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false })
    const sw = Math.max(2, Math.round(w * quality.shadowScale))
    const sh = Math.max(2, Math.round(h * quality.shadowScale))
    shadowTarget = new WebGLRenderTarget(sw, sh, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false })
    shadowBlurTarget = new WebGLRenderTarget(sw, sh, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false })
    floorMaterial.uniforms.uResolution!.value.set(w, h)
    camera.aspect = width / height
    camera.fov = FRAMING[format].fov
    camera.updateProjectionMatrix()
  }

  buildFocus()
  buildTargets()
  buildFlock()
  applyLight()

  /* Placing things for the format --------------------------------------------------- */

  const ringStation = stationIndex('flavorai-api')
  const pictureStation = stationIndex('flavorgpt')

  function placeObjects() {
    const framing = FRAMING[format]
    floorMaterial.uniforms.uRunwayX!.value = framing.center[0]
    floorMaterial.uniforms.uNumeral!.value.set(...(framing.numeral ?? [0, 0, 0]))
    floorMaterial.uniforms.uAccent!.value = framing.numeral ? 1 : 0
    ring.position.set(framing.center[0], framing.center[1], -ringStation * STATION_SPACING + framing.center[2])
    ring.scale.setScalar(framing.scale)
    const lean = SCREEN.lean
    picture.position.set(
      framing.center[0],
      framing.center[1] + Math.sin(lean) * 0.06 * framing.scale,
      -pictureStation * STATION_SPACING + framing.center[2] + Math.cos(lean) * 0.06 * framing.scale,
    )
    picture.scale.setScalar(framing.scale)
  }
  placeObjects()

  /* One frame ------------------------------------------------------------------------ */

  const pointerWorld: [number, number, number] = [0, 0, 0]
  const ray = new Vector3()
  const clearBlack = 0x000000

  function pointAt(x: number, y: number, planeZ: number, out: [number, number, number]) {
    // Where the line from the eye through this point of the screen meets a wall across the runway.
    ray.set(x, y, 0.5).unproject(camera).sub(camera.position)
    const t = (planeZ - camera.position.z) / ray.z
    out[0] = camera.position.x + ray.x * t
    out[1] = camera.position.y + ray.y * t
    out[2] = planeZ
  }

  function advance(time: number, dt: number) {
    const framing = FRAMING[format]

    /* Travel along the runway. A long way is not flown: the studio goes white, and comes back there. */
    const distance = state.station - now.station
    if (first) {
      now.station = state.station
      now.phase = state.phase
      now.mosaic = state.mosaic
      now.picture = state.picture
    }
    else if (jumping === 'no' && Math.abs(distance) > 2.2) {
      jumping = 'out'
    }
    if (jumping === 'out') {
      now.whiteout = Math.min(1, now.whiteout + dt / 0.26)
      if (now.whiteout >= 1) {
        now.station = state.station
        jumping = 'in'
      }
    }
    else {
      if (jumping === 'in') {
        now.whiteout = Math.max(0, now.whiteout - dt / 0.6)
        if (now.whiteout <= 0) jumping = 'no'
      }
      now.station += (state.station - now.station) * (1 - Math.exp(-dt * 5.5))
    }
    const follow = 1 - Math.exp(-dt * 4)
    now.phase += (state.phase - now.phase) * follow
    now.mosaic += (state.mosaic - now.mosaic) * follow
    now.picture += (state.picture - now.picture) * follow
    shared.uWhiteout.value = now.whiteout * now.whiteout * (3 - 2 * now.whiteout)

    /* The camera, with a little give towards the pointer. */
    const pointer = state.pointer
    now.pointerOn += ((pointer ? 1 : 0) - now.pointerOn) * (1 - Math.exp(-dt * 3))
    if (pointer) {
      now.pointerX += (pointer[0] - now.pointerX) * (1 - Math.exp(-dt * 6))
      now.pointerY += (pointer[1] - now.pointerY) * (1 - Math.exp(-dt * 6))
    }
    const z = -now.station * STATION_SPACING
    const sway = now.pointerOn * 0.35
    camera.position.set(framing.eye[0] + now.pointerX * sway, framing.eye[1] + now.pointerY * sway * 0.4, z + framing.eye[2])
    lookAt.set(framing.look[0], framing.look[1], z + framing.look[2])
    camera.lookAt(lookAt)
    camera.updateMatrixWorld()

    /* The flock. */
    let pointerPoint: [number, number, number] | null = null
    if (pointer && now.pointerOn > 0.02) {
      pointAt(now.pointerX, now.pointerY, z + framing.center[2], pointerWorld)
      pointerPoint = pointerWorld
    }
    // The arrow points from where the formation hangs towards the place it was asked to show.
    signal.left = Math.max(0, signal.left - dt)
    signal.amount += ((signal.left > 0 ? 1 : 0) - signal.amount) * (1 - Math.exp(-dt * 5))
    if (signal.left > 0) {
      ray.set(framing.center[0], framing.center[1], z + framing.center[2]).project(camera)
      signal.angle = Math.atan2((signal.y - ray.y) * height, (signal.x - ray.x) * width)
    }
    flock.update({
      time,
      dt: first ? 1 / 60 : dt,
      station: now.station,
      lock: state.lock,
      phase: now.phase,
      variant: state.variant,
      mosaic: now.mosaic,
      pointer: pointerPoint,
      signal: signal.amount,
      signalAngle: signal.angle,
    })
    dartBuffer.needsUpdate = true
    first = false

    /* The ring and the screen are only there at their own stations. */
    const nearRing = 1 - smoothstep(0.35, 0.8, Math.abs(now.station - ringStation))
    ring.visible = nearRing > 0.01
    ring.scale.setScalar(framing.scale * (0.6 + 0.4 * nearRing))
    ringMaterial.uniforms.uOpacity!.value = nearRing
    ringMaterial.transparent = nearRing < 0.999
    ringShadow.visible = ring.visible
    ringShadowMaterial.uniforms.uStrength!.value = 0.75 * nearRing
    ring.updateMatrixWorld()
    ringShadow.matrix.copy(ring.matrixWorld)
    ringShadow.matrixWorld.copy(ring.matrixWorld)

    const nearPicture = 1 - smoothstep(0.3, 0.6, Math.abs(now.station - pictureStation))
    const shown = now.picture * nearPicture * (pictureSource ? 1 : 0)
    picture.visible = shown > 0.01
    pictureMaterial.uniforms.uOpacity!.value = shown
  }

  function draw(time: number) {
    const framing = FRAMING[format]

    // 1. Shadows: every dart laid on the floor, into a small picture, then softened.
    renderer.setRenderTarget(shadowTarget)
    renderer.setClearColor(clearBlack, 0)
    renderer.clear()
    renderer.render(shadowScene, camera)
    const stepX = quality.shadowBlur / shadowTarget.width
    const stepY = quality.shadowBlur / shadowTarget.height
    screenQuad.material = blurMaterial
    blurMaterial.uniforms.tSource!.value = shadowTarget.texture
    blurMaterial.uniforms.uStep!.value.set(stepX, 0)
    renderer.setRenderTarget(shadowBlurTarget)
    renderer.render(screenScene, screenCamera)
    blurMaterial.uniforms.tSource!.value = shadowBlurTarget.texture
    blurMaterial.uniforms.uStep!.value.set(0, stepY)
    renderer.setRenderTarget(shadowTarget)
    renderer.render(screenScene, screenCamera)

    // 2. The scene.
    floorMaterial.uniforms.tShadow!.value = shadowTarget.texture
    renderer.setRenderTarget(sceneTarget)
    renderer.setClearColor((Math.round(COLORS.paper[0] * 255) << 16) | (Math.round(COLORS.paper[1] * 255) << 8) | Math.round(COLORS.paper[2] * 255), 1)
    renderer.clear()
    renderer.render(scene, camera)

    // 3. Focus, on the formation.
    screenQuad.material = focusMaterial
    const uniforms = focusMaterial.uniforms
    uniforms.tColour!.value = sceneTarget.texture
    uniforms.tDepth!.value = sceneTarget.depthTexture
    uniforms.uTexel!.value.set(1 / sceneTarget.width, 1 / sceneTarget.height)
    uniforms.uNear!.value = camera.near
    uniforms.uFar!.value = camera.far
    uniforms.uFocus!.value = Math.hypot(framing.eye[0] - framing.center[0], framing.eye[1] - framing.center[1], framing.eye[2] - framing.center[2])
    uniforms.uMaxBlur!.value = (options.still ? 12 : 8.5) * (sceneTarget.height / 900)
    uniforms.uTime!.value = options.still ? 0 : time % 10
    renderer.setRenderTarget(null)
    renderer.render(screenScene, screenCamera)
  }

  return {
    setState(next) {
      Object.assign(state, next)
    },
    resize(nextWidth, nextHeight, nextRatio, nextFormat) {
      const formatChanged = nextFormat !== format
      width = nextWidth
      height = nextHeight
      pixelRatio = nextRatio
      format = nextFormat
      buildTargets()
      if (formatChanged) {
        flock.setFormat(format)
        placeObjects()
      }
    },
    setTier(next) {
      if (next === tier || options.still) return
      const countChanged = DART_COUNT[next] !== DART_COUNT[tier]
      tier = next
      if (tier === 0) return
      quality = options.software ? SOFTWARE_QUALITY : QUALITY[tier as 1 | 2 | 3]
      buildFocus()
      buildTargets()
      if (countChanged) buildFlock()
    },
    setHour(hour) {
      light = lightAt(hour)
      applyLight()
    },
    setTexture(name, image) {
      if (name === 'numerals') {
        const texture = new Texture(image as HTMLCanvasElement)
        texture.flipY = false
        texture.minFilter = LinearFilter
        texture.magFilter = LinearFilter
        texture.generateMipmaps = false
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
        texture.needsUpdate = true
        floorMaterial.uniforms.tNumerals!.value = texture
        floorMaterial.uniforms.uHasNumerals!.value = 1
      }
      else {
        pictureSource = image
        pictureTexture.image = image
        pictureTexture.needsUpdate = true
        samplePicture()
      }
    },
    setSignature(points) {
      signature = points
      flock.setOptions({ signature })
    },
    setOpenRoles(count) {
      openRoles = count
      flock.setOptions({ openRoles })
    },
    setOwnDart(present) {
      ownDart = present
      flock.ownDart = present ? flock.count - 1 : -1
    },
    launch(x, y) {
      if (!ownDart) {
        ownDart = true
        flock.ownDart = flock.count - 1
      }
      const point: [number, number, number] = [0, 0, 0]
      pointAt(x, y, camera.position.z - 7, point)
      flock.launchFrom(point)
    },
    pointAt(x, y, seconds = 2.8) {
      signal.x = x
      signal.y = y
      signal.left = seconds
    },
    frame(time, dt) {
      if (tier === 0 && !options.still) return
      advance(time, dt)
      draw(time)
    },
    settle(seconds = 4) {
      // Run the clock forward without drawing, so the flock is where it would be.
      first = true
      const steps = Math.round(seconds * 30)
      for (let step = 0; step < steps; step++) advance(step / 30, 1 / 30)
    },
    get darts() {
      return flock.count
    },
    get light() {
      return light
    },
    dispose() {
      sceneTarget.dispose()
      shadowTarget.dispose()
      shadowBlurTarget.dispose()
      dartGeometryInstanced?.dispose()
      dartBase.dispose()
      renderer.dispose()
    },
  }
}
