import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

import type { WallTile } from '../app/lib/textures'

/**
 * A tunnel of media panels, set in a lotus pond at dusk: deep jade water, lily
 * pads and glowing pink blooms drifting below, gold sparkles and light shafts
 * in the water, and a far lotus at the vanishing point. Scrolling moves the
 * camera down the z axis, the rings recycle behind it, and the speed of the
 * camera drives the warp: panels smear into streaks, the lens widens, the bloom
 * lifts and the dust becomes lines. Everything eases back to calm when the
 * scroll stops.
 */

export type TunnelTheme = 'dark' | 'light'

export interface TunnelHandle {
  setProgress(progress: number): void
  setStation(weight: number): void
  setReduced(reduced: boolean): void
  setTheme(theme: TunnelTheme): void
  pulse(): void
  resize(): void
  destroy(): void
}

export interface TunnelOptions {
  mobile: boolean
  tiles: WallTile[]
  theme: TunnelTheme
  onHover(label: string | null): void
  onPick(tile: string): void
}

// night pond, then a pale daylight pond for the light theme
const POND = 0x03110f
const DAY = 0xe9e1cd
const GOLD_DARK = new THREE.Color('#ffd98a')
const AMBER_DARK = new THREE.Color('#ffb066')
const JADE_DARK = new THREE.Color('#6fe2c4')
const PINK_DARK = new THREE.Color('#ff9dbb')
const GOLD_DAY = new THREE.Color('#b98515')
const AMBER_DAY = new THREE.Color('#c07a2a')
const JADE_DAY = new THREE.Color('#1f8a78')
const PINK_DAY = new THREE.Color('#d1607f')

export function createTunnel(canvas: HTMLCanvasElement, options: TunnelOptions): TunnelHandle {
  const { mobile, tiles, onHover, onPick } = options

  const pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' })
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  renderer.setClearColor(POND, 1)

  const scene = new THREE.Scene()
  const fog = new THREE.FogExp2(POND, 0.0115)
  scene.fog = fog

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.5, 400)
  camera.position.set(0, 0, 0)

  const rings = mobile ? 24 : 40
  const panelsPerRing = 8
  const radius = mobile ? 9.6 : 12.4
  const ringGap = mobile ? 9.4 : 10.8
  const totalDepth = rings * ringGap
  const panelWidth = mobile ? 5.4 : 6.4
  const panelHeight = panelWidth * 0.62

  /* --------------------------------------------------------------- walls */

  const textures = tiles.map((tile) => {
    const texture = new THREE.CanvasTexture(tile.canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    texture.needsUpdate = true
    return texture
  })

  const vertexShader = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = /* glsl */ `
    uniform sampler2D uMap;
    uniform float uOpacity;
    uniform float uGlow;
    uniform float uStretch;
    varying vec2 vUv;
    void main() {
      // at speed the picture smears along its own vertical axis
      vec2 uv = vUv;
      uv.y = 0.5 + (vUv.y - 0.5) / (1.0 + uStretch * 0.42);
      vec4 tex = texture2D(uMap, uv);
      vec2 edge = min(vUv, 1.0 - vUv);
      float rim = 1.0 - smoothstep(0.0, 0.008, min(edge.x, edge.y));
      vec3 col = tex.rgb * (1.2 + uGlow * 0.5);
      // lotus-pink to gold rim light on every panel edge
      col += mix(vec3(1.0, 0.72, 0.62), vec3(1.0, 0.84, 0.52), vUv.y) * rim * (0.28 + uGlow * 1.1);
      gl_FragColor = vec4(col, tex.a * uOpacity);
    }
  `

  const materials = textures.map((texture) => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uStretch: { value: 0 },
        uOpacity: { value: 1 },
        uGlow: { value: 0 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
    })
  })

  const geometry = new THREE.PlaneGeometry(panelWidth, panelHeight, 1, 8)
  const panels: THREE.Mesh[] = []
  const panelTile: string[] = []
  const panelZ: number[] = []
  const baseQuaternion: THREE.Quaternion[] = []

  for (let r = 0; r < rings; r += 1) {
    for (let p = 0; p < panelsPerRing; p += 1) {
      const angle = Math.PI / panelsPerRing + (p / panelsPerRing) * Math.PI * 2
      const index = (r * panelsPerRing + p) % Math.max(materials.length, 1)
      const mesh = new THREE.Mesh(geometry, materials[index])
      const z = -r * ringGap - 9
      mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z)
      // each panel faces the camera, turned a little toward the tunnel axis
      mesh.rotation.set(Math.sin(angle) * 0.14, -Math.cos(angle) * 0.14, 0)
      baseQuaternion.push(mesh.quaternion.clone())
      panelTile.push(tiles[index]?.name ?? '')
      panelZ.push(z)
      panels.push(mesh)
      scene.add(mesh)
    }
  }

  /* ---------------------------------------------------- far lotus + halo */

  const lotusTexture = makeLotusTexture()
  const haloTexture = makeGlowTexture()

  const farHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTexture,
      color: new THREE.Color('#ffcf7a'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      opacity: 0.4,
      fog: false,
    }),
  )
  farHalo.scale.setScalar(mobile ? 24 : 30)
  scene.add(farHalo)

  const farBloom = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: lotusTexture,
      color: new THREE.Color('#ffffff'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      opacity: 0.95,
      fog: false,
    }),
  )
  farBloom.scale.setScalar(mobile ? 18 : 22)
  scene.add(farBloom)

  /* ----------------------------------------------------------- the water */

  const waterTexture = makeWaterTexture()
  waterTexture.wrapS = THREE.RepeatWrapping
  waterTexture.wrapT = THREE.RepeatWrapping
  waterTexture.repeat.set(3, 10)
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 620),
    new THREE.MeshBasicMaterial({
      map: waterTexture,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.y = -radius * 0.82
  scene.add(water)

  /* ------------------------------------------ lily pads and lotus blooms */

  const padTexture = makePadTexture()
  const lilyTexture = makeLilyTexture()
  const waterY = -radius * 0.82 + 0.12
  const PADS = mobile ? 10 : 18
  const padGeo = new THREE.PlaneGeometry(1, 1)
  const padMat = new THREE.MeshBasicMaterial({
    map: padTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.94,
    side: THREE.DoubleSide,
  })
  const lilyMat = new THREE.SpriteMaterial({
    map: lilyTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.95,
    fog: false,
  })
  const pads = Array.from({ length: PADS }, (_, i) => {
    const mesh = new THREE.Mesh(padGeo, padMat)
    const size = 3 + Math.random() * 3.4
    mesh.scale.setScalar(size)
    mesh.rotation.x = -Math.PI / 2
    mesh.rotation.z = Math.random() * Math.PI * 2
    mesh.position.set((Math.random() - 0.5) * 17, waterY - Math.random() * 1.5, -8 - (i / PADS) * totalDepth)
    scene.add(mesh)
    const bloom = i % 3 !== 1 ? new THREE.Sprite(lilyMat) : null
    if (bloom) {
      const bloomSize = 1.5 + Math.random() * 1.1
      bloom.scale.setScalar(bloomSize)
      bloom.position.set(mesh.position.x + (Math.random() - 0.5) * size * 0.25, mesh.position.y + 1.05, mesh.position.z)
      scene.add(bloom)
    }
    return { mesh, bloom, size, phase: Math.random() * Math.PI * 2, speed: 0.5 + Math.random() * 1.1, x: mesh.position.x }
  })

  /* ---------------------------------------------------------- light shafts */

  const shaftTexture = makeShaftTexture()
  const SHAFTS = mobile ? 3 : 5
  const shafts = Array.from({ length: SHAFTS }, (_, i) => {
    const width = 4 + Math.random() * 4
    const height = 38 + Math.random() * 16
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        map: shaftTexture,
        color: i % 3 === 0 ? new THREE.Color('#ffb066') : i % 3 === 1 ? new THREE.Color('#ffe7ae') : new THREE.Color('#9fe9cf'),
        transparent: true,
        opacity: 0.2 + Math.random() * 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    )
    // set down the open middle corridor, so a shaft never fills the camera
    // but still reads between the wall panels
    const side = i % 2 === 0 ? -1 : 1
    mesh.position.set(side * (1.1 + Math.random() * 3.2), 2.5 + Math.random() * 3, -34 - (i / SHAFTS) * totalDepth)
    mesh.rotation.z = (Math.random() - 0.5) * 0.3
    scene.add(mesh)
    return { mesh, phase: Math.random() * Math.PI * 2, baseOpacity: (mesh.material as THREE.MeshBasicMaterial).opacity, baseTilt: mesh.rotation.z, startZ: mesh.position.z }
  })

  /* ----------------------------------------------------- gold star sparks */

  const sparkTexture = makeSparkTexture()
  const SPARKS = mobile ? 30 : 68
  const sparkGeo = new THREE.BufferGeometry()
  const sparkPositions = new Float32Array(SPARKS * 3)
  const sparkSeed = new Float32Array(SPARKS * 3)
  const sparkDist = () => 6.6 + Math.random() * (radius - 5.4)
  for (let i = 0; i < SPARKS; i += 1) {
    const angle = Math.random() * Math.PI * 2
    // kept well off the camera axis, so star glints stay small as they pass
    const dist = sparkDist()
    sparkPositions[i * 3] = Math.cos(angle) * dist
    sparkPositions[i * 3 + 1] = Math.sin(angle) * dist * 0.8 - 1.5
    sparkPositions[i * 3 + 2] = -Math.random() * 140
    sparkSeed[i * 3] = Math.random() * Math.PI * 2
    sparkSeed[i * 3 + 1] = 0.5 + Math.random() * 1.4
    sparkSeed[i * 3 + 2] = Math.random() * 6
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3))
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      map: sparkTexture,
      color: new THREE.Color('#ffe9b8'),
      size: 0.4,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  )
  // points wrap far ahead of their first positions, so skip the stale bounds
  sparks.frustumCulled = false
  scene.add(sparks)

  /* ------------------------------------------------------------- petals */

  const petalTexture = makePetalTexture()
  const PETALS = mobile ? 40 : 90
  const petalGeo = new THREE.BufferGeometry()
  const petalPositions = new Float32Array(PETALS * 3)
  const petalSeed = new Float32Array(PETALS * 3)
  const petalDist = () => 4.4 + Math.random() * (radius - 3.8)
  for (let i = 0; i < PETALS; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const dist = petalDist()
    petalPositions[i * 3] = Math.cos(angle) * dist
    petalPositions[i * 3 + 1] = Math.sin(angle) * dist
    petalPositions[i * 3 + 2] = -Math.random() * 130
    petalSeed[i * 3] = Math.random() * Math.PI * 2
    petalSeed[i * 3 + 1] = 0.4 + Math.random() * 1.4
    petalSeed[i * 3 + 2] = Math.random() * 6
  }
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3))
  const petalMaterial = new THREE.PointsMaterial({
    map: petalTexture,
    color: new THREE.Color('#ffa8c0'),
    size: 0.24,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  })
  const petals = new THREE.Points(petalGeo, petalMaterial)
  petals.frustumCulled = false
  scene.add(petals)

  /* ---------------------------------------------------- dust / streaks */

  const DUST = mobile ? 100 : 180
  const streakGeo = new THREE.BufferGeometry()
  const streakPositions = new Float32Array(DUST * 6)
  const streakColors = new Float32Array(DUST * 6)
  const dust = Array.from({ length: DUST }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: 0.9 + Math.random() * (radius - 0.6),
    z: -Math.random() * 130,
    speed: 0.5 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2,
    warm: Math.random(),
  }))
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3))
  streakGeo.setAttribute('color', new THREE.BufferAttribute(streakColors, 3))
  const streakMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  })
  const streaks = new THREE.LineSegments(streakGeo, streakMaterial)
  streaks.frustumCulled = false
  scene.add(streaks)

  /* -------------------------------------------------------------- hover */

  const hoverGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(panelWidth * 1.12, panelHeight * 1.12),
    new THREE.MeshBasicMaterial({
      map: haloTexture,
      color: new THREE.Color('#f6d365'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  hoverGlow.visible = false
  scene.add(hoverGlow)

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2(0, 0)
  const pointerSmooth = new THREE.Vector2(0, 0)
  let pointerActive = false
  let hovered: THREE.Mesh | null = null
  let hoveredAt = 0
  let pressAt = 0

  const pick = (): THREE.Mesh | null => {
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(panels, false)
    return (hits[0]?.object as THREE.Mesh | undefined) ?? null
  }

  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
    pointerActive = true
  }

  const onPointerDown = () => {
    pressAt = performance.now()
  }

  const onPointerUp = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null
    if (target?.closest('a, button, [data-ui], input, textarea, select')) return
    if (performance.now() - pressAt > 700) return
    const hit = pick()
    if (!hit) return
    const index = panels.indexOf(hit)
    if (index >= 0) onPick(panelTile[index])
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })

  /* --------------------------------------------------------- post chain */

  const composer = new EffectComposer(renderer)
  composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
  composer.setSize(window.innerWidth, window.innerHeight)
  composer.addPass(new RenderPass(scene, camera))

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth * 0.45, window.innerHeight * 0.45),
    0.42,
    0.7,
    0.8,
  )
  composer.addPass(bloom)

  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uAberration: { value: 0.0006 },
      uVignette: { value: 0.9 },
      uBlur: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform float uTime;
      uniform float uAberration;
      uniform float uVignette;
      uniform float uBlur;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2 dir = vUv - 0.5;
        float ab = uAberration * (0.35 + length(dir) * 1.6);

        // radial smear toward the vanishing point, only under warp
        vec3 col = texture2D(tDiffuse, vUv).rgb;
        if (uBlur > 0.01) {
          float spread = uBlur * 0.04;
          col *= 0.42;
          col += texture2D(tDiffuse, vUv - dir * spread).rgb * 0.26;
          col += texture2D(tDiffuse, vUv - dir * spread * 2.0).rgb * 0.19;
          col += texture2D(tDiffuse, vUv - dir * spread * 3.2).rgb * 0.13;
        }

        col.r = mix(col.r, texture2D(tDiffuse, vUv + dir * ab).r, 0.65);
        col.b = mix(col.b, texture2D(tDiffuse, vUv - dir * ab).b, 0.65);

        // pond grade: jade shadows, a warm lift in the highlights
        col *= vec3(0.97, 1.02, 0.99);
        col += vec3(0.035, 0.018, 0.0) * smoothstep(0.5, 1.0, dot(col, vec3(0.3333)));
        float vignette = smoothstep(1.05, 0.28, length(dir) * 1.35);
        col *= mix(1.0 - uVignette * 0.6, 1.0, vignette);
        col += (hash(vUv * 900.0 + fract(uTime) * 51.0) - 0.5) * 0.035;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  composer.addPass(grade)

  /* --------------------------------------------------------------- state */

  let progress = 0
  let cameraZ = 0
  let prevZ = 0
  let warp = 0
  let warpBoost = 0
  let station = 0
  let reduced = false
  let time = 0
  let last = performance.now()
  let raf = 0
  let running = true
  let light = options.theme === 'light'

  const setProgress = (value: number) => {
    progress = Math.min(1, Math.max(0, value))
  }

  const setStation = (weight: number) => {
    station = weight
  }

  const pulse = () => {
    warpBoost = 1
  }

  const resize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    composer.setSize(w, h)
    bloom.resolution.set(w * 0.45, h * 0.45)
  }

  /** Repaint the dust colours for the current theme. */
  const paintStreaks = () => {
    const attr = streakGeo.getAttribute('color') as THREE.BufferAttribute
    for (let i = 0; i < DUST; i += 1) {
      const pick = dust[i].warm
      const color = light
        ? pick > 0.84 ? PINK_DAY : pick > 0.66 ? JADE_DAY : pick > 0.4 ? AMBER_DAY : GOLD_DAY
        : pick > 0.84 ? PINK_DARK : pick > 0.66 ? JADE_DARK : pick > 0.4 ? AMBER_DARK : GOLD_DARK
      attr.array[i * 6] = color.r
      attr.array[i * 6 + 1] = color.g
      attr.array[i * 6 + 2] = color.b
      attr.array[i * 6 + 3] = color.r * 0.4
      attr.array[i * 6 + 4] = color.g * 0.4
      attr.array[i * 6 + 5] = color.b * 0.4
    }
    attr.needsUpdate = true
  }

  /** Light theme is a daylight pond: pale water, ink-bright glows, no bloom wash. */
  const setTheme = (next: TunnelTheme) => {
    light = next === 'light'
    const base = light ? DAY : POND
    renderer.setClearColor(base, 1)
    fog.color.setHex(base)
    fog.density = light ? 0.016 : 0.0115
    water.visible = !light
    for (const shaft of shafts) shaft.mesh.visible = !light
    farHalo.visible = !light
    const blend = (material: THREE.Material, add: boolean) => {
      material.blending = light || !add ? THREE.NormalBlending : THREE.AdditiveBlending
      material.needsUpdate = true
    }
    blend(farBloom.material, true)
    blend(sparks.material, true)
    blend(petals.material, true)
    blend(streakMaterial, true)
    blend(hoverGlow.material, true)
    ;(farBloom.material as THREE.SpriteMaterial).color.set(light ? '#ffffff' : '#ffd0dd')
    ;(sparks.material as THREE.PointsMaterial).color.set(light ? '#c4871a' : '#ffe9b8')
    ;(sparks.material as THREE.PointsMaterial).opacity = light ? 0.85 : 0.9
    petalMaterial.color.set(light ? '#d2587f' : '#ffa8c0')
    petalMaterial.opacity = light ? 0.82 : 0.78
    ;(hoverGlow.material as THREE.MeshBasicMaterial).color.set(light ? '#f1b73c' : '#f6d365')
    paintStreaks()
  }

  setTheme(options.theme)

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.06)
    last = now
    time += dt

    const target = -progress * totalDepth
    cameraZ += (target - cameraZ) * (1 - Math.exp(-dt * 4.5))
    const velocity = (cameraZ - prevZ) / Math.max(dt, 0.001)
    prevZ = cameraZ

    const speed = reduced ? 0 : Math.min(1, Math.abs(velocity) / 34)
    const wanted = Math.max(speed, warpBoost)
    warp += (wanted - warp) * (1 - Math.exp(-dt * (wanted > warp ? 9 : 3.2)))
    warpBoost *= Math.exp(-dt * 3.4)

    camera.position.z = cameraZ
    camera.position.x += (pointerSmooth.x * 0.85 - camera.position.x) * 0.04
    camera.position.y += (pointerSmooth.y * 0.55 - camera.position.y) * 0.04
    camera.rotation.z = Math.sin(time * 0.17) * 0.012 + Math.sin(cameraZ * 0.04) * 0.01 - warp * 0.035

    const fov = 62 + warp * (reduced ? 0 : 24)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    // rings: place every ring at the nearest wrap of its home slot, so the
    // tunnel stays full when the camera moves forward or back
    const stretch = warp * 1.5
    for (let i = 0; i < panels.length; i += 1) {
      const z0 = panelZ[i]
      panels[i].position.z = z0 + Math.floor((cameraZ - z0) / totalDepth) * totalDepth
    }

    for (const material of materials) {
      material.uniforms.uStretch.value = stretch
      material.uniforms.uGlow.value = warp * 0.5
      material.uniforms.uOpacity.value = 1 - station * 0.5 - warp * 0.06
    }

    // the far lotus blooms at the vanishing point, ahead of the camera
    const bloomZ = cameraZ - 118
    farBloom.position.set(0, 0, bloomZ)
    farHalo.position.set(0, 0, bloomZ - 1)
    const farPulse = 1 + Math.sin(time * 0.6) * 0.03 + station * 0.08
    farBloom.scale.setScalar((mobile ? 18 : 22) * farPulse)
    farHalo.scale.setScalar((mobile ? 24 : 30) * farPulse)
    farHalo.material.opacity = 0.5 + warp * 0.14

    water.position.z = cameraZ - 160
    waterTexture.offset.y = -time * 0.02 - cameraZ * 0.01

    // lily pads float forward, bob and wrap behind the camera
    for (const pad of pads) {
      pad.mesh.position.z += dt * (0.55 + warp * 12) * pad.speed
      if (pad.mesh.position.z > cameraZ + 6) {
        pad.mesh.position.z -= totalDepth + 12
        pad.x = (Math.random() - 0.5) * 17
      }
      pad.mesh.position.x = pad.x + Math.sin(time * 0.35 + pad.phase) * 0.5
      pad.mesh.rotation.z += dt * 0.06 * (pad.phase > Math.PI ? 1 : -1)
      pad.mesh.rotation.y = Math.sin(time * 0.5 + pad.phase) * 0.05
      if (pad.bloom) {
        pad.bloom.position.x = pad.mesh.position.x
        pad.bloom.position.z = pad.mesh.position.z
        pad.bloom.position.y = pad.mesh.position.y + 1.15 + Math.sin(time * 0.7 + pad.phase) * 0.12
      }
    }

    // light shafts sway and wrap around the camera
    for (const shaft of shafts) {
      shaft.mesh.position.z += dt * (0.5 + warp * 15) * 0.6
      if (shaft.mesh.position.z > cameraZ + 6) shaft.mesh.position.z -= totalDepth + 10
      shaft.mesh.rotation.z = shaft.baseTilt + Math.sin(time * 0.22 + shaft.phase) * 0.07
      ;(shaft.mesh.material as THREE.MeshBasicMaterial).opacity =
        shaft.baseOpacity * (0.72 + Math.sin(time * 0.5 + shaft.phase) * 0.28) * (1 + warp * 0.5)
    }

    // gold star sparks twinkle through the water
    const sparkArray = sparkGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < SPARKS; i += 1) {
      const i3 = i * 3
      sparkArray.array[i3] += Math.sin(time * 0.5 + sparkSeed[i3]) * dt * 0.35
      sparkArray.array[i3 + 1] += Math.cos(time * 0.4 + sparkSeed[i3 + 2]) * dt * 0.3
      sparkArray.array[i3 + 2] += dt * (0.9 + warp * 22) * sparkSeed[i3 + 1]
      if (sparkArray.array[i3 + 2] > cameraZ + 4) {
        const angle = Math.random() * Math.PI * 2
        const dist = sparkDist()
        sparkArray.array[i3] = Math.cos(angle) * dist
        sparkArray.array[i3 + 1] = Math.sin(angle) * dist * 0.8 - 1.5
        sparkArray.array[i3 + 2] = cameraZ - 130 - Math.random() * 20
      }
    }
    sparkArray.needsUpdate = true
    ;(sparks.material as THREE.PointsMaterial).size = 0.4 + warp * 0.26

    // petals drift, and lean into the travel direction with speed
    const petalArray = petalGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < PETALS; i += 1) {
      const i3 = i * 3
      const drift = (0.6 + petalSeed[i3 + 1]) * dt * (0.7 + warp * 6)
      petalArray.array[i3] += Math.sin(time * 0.6 + petalSeed[i3]) * dt * 0.35
      petalArray.array[i3 + 1] += Math.cos(time * 0.5 + petalSeed[i3]) * dt * 0.3
      petalArray.array[i3 + 2] += drift
      if (petalArray.array[i3 + 2] > cameraZ + 6) {
        const angle = Math.random() * Math.PI * 2
        const dist = petalDist()
        petalArray.array[i3] = Math.cos(angle) * dist
        petalArray.array[i3 + 1] = Math.sin(angle) * dist
        petalArray.array[i3 + 2] = cameraZ - 120 - Math.random() * 30
      }
    }
    petalArray.needsUpdate = true
    petalMaterial.size = 0.24 + warp * 0.28

    // dust: short motes at rest, long glowing streaks under warp
    const streakAttr = streakGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < DUST; i += 1) {
      const mote = dust[i]
      mote.z += dt * (1.4 + warp * 34) * mote.speed
      if (mote.z > cameraZ + 4) {
        mote.z -= 138
        mote.angle = Math.random() * Math.PI * 2
        mote.dist = 0.9 + Math.random() * (radius - 0.6)
      }
      const wobble = Math.sin(time * 0.8 + mote.phase) * 0.25
      const x = Math.cos(mote.angle) * mote.dist + wobble
      const y = Math.sin(mote.angle) * mote.dist + wobble
      const length = 0.18 + warp * (5 + mote.speed * 9)
      const i6 = i * 6
      streakAttr.array[i6] = x
      streakAttr.array[i6 + 1] = y
      streakAttr.array[i6 + 2] = mote.z
      streakAttr.array[i6 + 3] = x
      streakAttr.array[i6 + 4] = y
      streakAttr.array[i6 + 5] = mote.z - length
    }
    streakAttr.needsUpdate = true
    ;(streaks.material as THREE.LineBasicMaterial).opacity = 0.35 + warp * 0.55

    // hover: only while the walls are readable
    if (pointerActive && now - hoveredAt > 90 && warp < 0.42) {
      hoveredAt = now
      const hit = pick()
      if (hit !== hovered) {
        hovered = hit
        const index = hit ? panels.indexOf(hit) : -1
        onHover(index >= 0 ? panelTile[index] : null)
      }
    }

    for (let i = 0; i < panels.length; i += 1) {
      const mesh = panels[i]
      const isHovered = mesh === hovered
      const targetX = (1 + warp * 0.2) * (isHovered ? 1.075 : 1)
      const targetY = (1 + warp * 0.85) * (isHovered ? 1.075 : 1)
      mesh.scale.x += (targetX - mesh.scale.x) * 0.14
      mesh.scale.y += (targetY - mesh.scale.y) * 0.14
      if (isHovered) {
        mesh.quaternion.copy(baseQuaternion[i])
        const lean = new THREE.Quaternion()
        lean.setFromEuler(new THREE.Euler(pointerSmooth.y * 0.16, pointerSmooth.x * 0.16, 0))
        mesh.quaternion.multiply(lean)
        hoverGlow.position.copy(mesh.position)
        hoverGlow.quaternion.copy(mesh.quaternion)
        hoverGlow.scale.set(1, 1 + stretch * 0.4, 1)
        hoverGlow.visible = true
        ;(hoverGlow.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.42 - warp * 0.5)
      } else {
        mesh.quaternion.copy(baseQuaternion[i])
      }
    }
    if (hovered) hoverGlow.visible = true
    else hoverGlow.visible = false

    pointerSmooth.x += (pointer.x - pointerSmooth.x) * 0.06
    pointerSmooth.y += (pointer.y - pointerSmooth.y) * 0.06

    bloom.strength = (light ? 0.14 : 0.42) + warp * (light ? 0.04 : 0.34)
    bloom.threshold = (light ? 0.97 : 0.8) - warp * 0.06
    grade.uniforms.uAberration.value = 0.0004 + warp * 0.0032
    grade.uniforms.uBlur.value = warp * (light ? 0.4 : 1)
    grade.uniforms.uTime.value = time

    composer.render()
    if (running) raf = requestAnimationFrame(frame)
  }

  const onVisibility = () => {
    if (document.hidden) {
      running = false
      cancelAnimationFrame(raf)
    } else if (!running) {
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', onVisibility)
  raf = requestAnimationFrame(frame)

  return {
    setProgress,
    setStation,
    setReduced: (value: boolean) => {
      reduced = value
      if (value) {
        warp = 0
        warpBoost = 0
      }
    },
    setTheme,
    pulse,
    resize,
    destroy: () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('visibilitychange', onVisibility)
      composer.dispose()
      geometry.dispose()
      petalGeo.dispose()
      streakGeo.dispose()
      textures.forEach((texture) => texture.dispose())
      materials.forEach((material) => material.dispose())
      waterTexture.dispose()
      lotusTexture.dispose()
      haloTexture.dispose()
      petalTexture.dispose()
      padTexture.dispose()
      lilyTexture.dispose()
      shaftTexture.dispose()
      sparkTexture.dispose()
      padGeo.dispose()
      padMat.dispose()
      lilyMat.dispose()
      shafts.forEach((shaft) => {
        shaft.mesh.geometry.dispose()
        ;(shaft.mesh.material as THREE.Material).dispose()
      })
      renderer.dispose()
    },
  }
}

/* -------------------------------------------------------------- textures */

function glowCanvas(size: number, paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) paint(ctx)
  return canvas
}

function makeGlowTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = glowCanvas(size, (ctx) => {
    const mid = size / 2
    const halo = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid)
    halo.addColorStop(0, 'rgba(255, 232, 186, 0.5)')
    halo.addColorStop(0.32, 'rgba(255, 212, 150, 0.2)')
    halo.addColorStop(0.68, 'rgba(255, 190, 130, 0.06)')
    halo.addColorStop(1, 'rgba(255, 170, 110, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, size, size)
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** One pointed lotus petal, base at (0, -r0), tip at (0, -len). */
function petalPath(ctx: CanvasRenderingContext2D, r0: number, len: number, width: number) {
  ctx.beginPath()
  ctx.moveTo(0, -r0)
  ctx.bezierCurveTo(width, -r0 - (len - r0) * 0.3, width * 0.82, -len * 0.92, 0, -len)
  ctx.bezierCurveTo(-width * 0.82, -len * 0.92, -width, -r0 - (len - r0) * 0.3, 0, -r0)
  ctx.closePath()
}

/** Top-view pink lotus bloom: rose petals with pale tips and a golden heart. */
function drawLotus(ctx: CanvasRenderingContext2D, size: number, glow = true) {
  const mid = size / 2
  const unit = size / 512
  ctx.save()
  ctx.translate(mid, mid)
  if (glow) {
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, mid)
    halo.addColorStop(0, 'rgba(255, 190, 205, 0.34)')
    halo.addColorStop(0.4, 'rgba(255, 150, 180, 0.12)')
    halo.addColorStop(0.78, 'rgba(255, 150, 180, 0.03)')
    halo.addColorStop(1, 'rgba(255, 150, 180, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(-mid, -mid, size, size)
  }

  const layers = [
    { count: 9, len: 214, width: 44, rot: 0.0, inner: '#d4648f', outer: '#f08cb0', tip: '#ffc4d6' },
    { count: 9, len: 172, width: 38, rot: 0.35, inner: '#c9547f', outer: '#ec7ba4', tip: '#ffb6cd' },
    { count: 7, len: 128, width: 32, rot: 0.7, inner: '#b94472', outer: '#e26694', tip: '#ffa6c2' },
    { count: 6, len: 84, width: 26, rot: 0.2, inner: '#e08a6a', outer: '#f3b290', tip: '#ffd9c2' },
  ]
  for (const layer of layers) {
    for (let i = 0; i < layer.count; i += 1) {
      const angle = (i / layer.count) * Math.PI * 2 + layer.rot
      ctx.save()
      ctx.rotate(angle)
      const gradient = ctx.createLinearGradient(0, -20 * unit, 0, -layer.len * unit)
      gradient.addColorStop(0, layer.inner)
      gradient.addColorStop(0.62, layer.outer)
      gradient.addColorStop(1, layer.tip)
      ctx.fillStyle = gradient
      ctx.strokeStyle = 'rgba(150, 48, 88, 0.45)'
      ctx.lineWidth = 2 * unit
      petalPath(ctx, 16 * unit, layer.len * unit, layer.width * unit)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }
  }

  const heart = ctx.createRadialGradient(0, 0, 0, 0, 0, 56 * unit)
  heart.addColorStop(0, '#fff1c0')
  heart.addColorStop(0.4, '#ffcb62')
  heart.addColorStop(0.72, 'rgba(240, 160, 80, 0.72)')
  heart.addColorStop(1, 'rgba(240, 140, 100, 0)')
  ctx.fillStyle = heart
  ctx.beginPath()
  ctx.arc(0, 0, 56 * unit, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2
    const r = 17 * unit + (i % 3) * 6 * unit
    ctx.fillStyle = 'rgba(255, 244, 200, 0.95)'
    ctx.beginPath()
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 3.6 * unit, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function makeLotusTexture(): THREE.CanvasTexture {
  const canvas = glowCanvas(512, (ctx) => drawLotus(ctx, 512, true))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeLilyTexture(): THREE.CanvasTexture {
  const canvas = glowCanvas(256, (ctx) => drawLotus(ctx, 256, false))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** A lily pad seen from above: round green leaf, one notch, veins and dew. */
function makePadTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = glowCanvas(size, (ctx) => {
    const mid = size / 2
    const r = size * 0.46
    ctx.save()
    ctx.translate(mid, mid)

    // the leaf disc
    const leaf = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.06, 0, 0, r)
    leaf.addColorStop(0, '#74c98d')
    leaf.addColorStop(0.45, '#3d9a6e')
    leaf.addColorStop(0.82, '#1d6b55')
    leaf.addColorStop(1, '#0f4a3e')
    ctx.fillStyle = leaf
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()

    // the notch: one slice cut out of the leaf
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, r * 1.02, -0.42, -0.2)
    ctx.closePath()
    ctx.fill()
    ctx.globalCompositeOperation = 'source-over'

    // veins fanning out from the centre
    for (let i = 0; i < 15; i += 1) {
      const a = -0.17 + ((i + 0.5) / 15) * (Math.PI * 2 - 0.25)
      const edgeX = Math.cos(a) * r * 0.93
      const edgeY = Math.sin(a) * r * 0.93
      ctx.strokeStyle = `rgba(150, 220, 170, ${0.16 + (i % 3) * 0.05})`
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(Math.cos(a + 0.12) * r * 0.5, Math.sin(a + 0.12) * r * 0.5, edgeX, edgeY)
      ctx.stroke()
    }

    // rim light on the upper-left edge
    ctx.strokeStyle = 'rgba(190, 240, 200, 0.4)'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.arc(0, 0, r - 1.4, Math.PI * 0.95, Math.PI * 1.72)
    ctx.stroke()

    // dew drops catching the light
    for (let i = 0; i < 5; i += 1) {
      const a = Math.random() * Math.PI * 2
      const d = r * (0.25 + Math.random() * 0.5)
      ctx.fillStyle = 'rgba(235, 255, 240, 0.6)'
      ctx.beginPath()
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 1.4 + Math.random() * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** A soft vertical light shaft, warm at the top and gone by the floor. */
function makeShaftTexture(): THREE.CanvasTexture {
  const w = 128
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const across = ctx.createLinearGradient(0, 0, w, 0)
    across.addColorStop(0, 'rgba(255, 240, 210, 0)')
    across.addColorStop(0.34, 'rgba(255, 240, 210, 0.28)')
    across.addColorStop(0.5, 'rgba(255, 248, 230, 0.82)')
    across.addColorStop(0.66, 'rgba(255, 240, 210, 0.28)')
    across.addColorStop(1, 'rgba(255, 240, 210, 0)')
    ctx.fillStyle = across
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'destination-in'
    const down = ctx.createLinearGradient(0, 0, 0, h)
    down.addColorStop(0, 'rgba(0, 0, 0, 0)')
    down.addColorStop(0.12, 'rgba(0, 0, 0, 0.95)')
    down.addColorStop(0.62, 'rgba(0, 0, 0, 0.35)')
    down.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = down
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** A four-point gold star sparkle with a soft centre glow. */
function makeSparkTexture(): THREE.CanvasTexture {
  const canvas = glowCanvas(128, (ctx) => {
    ctx.translate(64, 64)
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 58)
    glow.addColorStop(0, 'rgba(255, 246, 214, 0.95)')
    glow.addColorStop(0.3, 'rgba(255, 220, 150, 0.42)')
    glow.addColorStop(1, 'rgba(255, 200, 120, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(-64, -64, 128, 128)

    const star = (arm: number, waist: number, rotation: number) => {
      ctx.save()
      ctx.rotate(rotation)
      ctx.fillStyle = 'rgba(255, 250, 232, 0.98)'
      ctx.beginPath()
      ctx.moveTo(0, -arm)
      ctx.quadraticCurveTo(waist, -waist, arm, 0)
      ctx.quadraticCurveTo(waist, waist, 0, arm)
      ctx.quadraticCurveTo(-waist, waist, -arm, 0)
      ctx.quadraticCurveTo(-waist, -waist, 0, -arm)
      ctx.fill()
      ctx.restore()
    }
    star(58, 4, 0)
    star(58, 4, Math.PI / 2)
    star(26, 3, Math.PI / 4)
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeWaterTexture(): THREE.CanvasTexture {
  const canvas = glowCanvas(256, (ctx) => {
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, 256, 256)
    const band = ctx.createLinearGradient(0, 0, 0, 256)
    band.addColorStop(0, 'rgba(16, 84, 76, 0)')
    band.addColorStop(0.45, 'rgba(28, 122, 108, 0.26)')
    band.addColorStop(1, 'rgba(255, 206, 140, 0.14)')
    ctx.fillStyle = band
    ctx.fillRect(0, 0, 256, 256)

    // ripples: jade and teal glints sliding across the surface
    for (let i = 0; i < 60; i += 1) {
      const y = Math.random() * 256
      const w = 30 + Math.random() * 190
      const x = Math.random() * 256
      const teal = Math.random() < 0.62
      ctx.strokeStyle = teal
        ? `rgba(110, 226, 200, ${0.08 + Math.random() * 0.26})`
        : `rgba(255, 214, 150, ${0.1 + Math.random() * 0.3})`
      ctx.lineWidth = 0.6 + Math.random() * 1.3
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + w * 0.5, y + (Math.random() - 0.5) * 5, x + w, y + (Math.random() - 0.5) * 2)
      ctx.stroke()
    }

    // gold flecks of light on the water
    for (let i = 0; i < 70; i += 1) {
      const x = Math.random() * 256
      const y = Math.random() * 256
      ctx.fillStyle = `rgba(255, 230, 170, ${0.3 + Math.random() * 0.65})`
      ctx.beginPath()
      ctx.arc(x, y, 0.5 + Math.random() * 1.2, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makePetalTexture(): THREE.CanvasTexture {
  const canvas = glowCanvas(128, (ctx) => {
    ctx.translate(64, 64)
    // one tilted petal: rose at the base, pale at the tip, crisp edge
    const gradient = ctx.createLinearGradient(-14, 30, 14, -42)
    gradient.addColorStop(0, 'rgba(226, 92, 138, 1)')
    gradient.addColorStop(0.55, 'rgba(255, 160, 190, 1)')
    gradient.addColorStop(1, 'rgba(255, 232, 240, 1)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.ellipse(0, 0, 17, 38, Math.PI / 7, 0, Math.PI * 2)
    ctx.fill()
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
