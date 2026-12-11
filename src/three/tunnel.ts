import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

import type { WallTile } from '../app/lib/textures'

/**
 * A tunnel of media panels. Scrolling moves the camera down the z axis, the
 * rings recycle behind it, and the speed of the camera drives the warp: panels
 * smear into streaks, the lens widens, the bloom lifts and the dust becomes
 * lines. Everything eases back to calm when the scroll stops.
 */

export interface TunnelHandle {
  setProgress(progress: number): void
  setStation(weight: number): void
  setReduced(reduced: boolean): void
  pulse(): void
  resize(): void
  destroy(): void
}

export interface TunnelOptions {
  mobile: boolean
  tiles: WallTile[]
  onHover(label: string | null): void
  onPick(tile: string): void
}

const GOLD = new THREE.Color('#ffd98a')
const MIST = new THREE.Color('#cfe3ff')

export function createTunnel(canvas: HTMLCanvasElement, options: TunnelOptions): TunnelHandle {
  const { mobile, tiles, onHover, onPick } = options

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 1.8))
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  renderer.setClearColor('#04030a', 1)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x04030a, 0.011)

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
      uv.y = 0.5 + (vUv.y - 0.5) / (1.0 + uStretch * 1.1);
      vec4 tex = texture2D(uMap, uv);
      vec2 edge = min(vUv, 1.0 - vUv);
      float rim = 1.0 - smoothstep(0.0, 0.008, min(edge.x, edge.y));
      vec3 col = tex.rgb * (1.22 + uGlow * 0.5);
      col += vec3(1.0, 0.83, 0.5) * rim * (0.28 + uGlow * 1.1);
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
      panels.push(mesh)
      scene.add(mesh)
    }
  }

  /* ------------------------------------------------------------ the moon */

  const moonTexture = makeGlowTexture('moon')
  const haloTexture = makeGlowTexture('halo')

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTexture,
      color: new THREE.Color('#f6d365'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      opacity: 0.85,
      fog: false,
    }),
  )
  moonHalo.scale.setScalar(mobile ? 42 : 52)
  scene.add(moonHalo)

  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: moonTexture,
      color: new THREE.Color('#ffe6b4'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      opacity: 0.9,
      fog: false,
    }),
  )
  moon.scale.setScalar(mobile ? 13 : 16)
  scene.add(moon)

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
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.y = -radius * 0.82
  scene.add(water)

  /* ------------------------------------------------------------- petals */

  const petalTexture = makePetalTexture()
  const PETALS = mobile ? 40 : 80
  const petalGeo = new THREE.BufferGeometry()
  const petalPositions = new Float32Array(PETALS * 3)
  const petalSeed = new Float32Array(PETALS * 3)
  for (let i = 0; i < PETALS; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const dist = 1.6 + Math.random() * (radius - 1.4)
    petalPositions[i * 3] = Math.cos(angle) * dist
    petalPositions[i * 3 + 1] = Math.sin(angle) * dist
    petalPositions[i * 3 + 2] = -Math.random() * 130
    petalSeed[i * 3] = Math.random() * Math.PI * 2
    petalSeed[i * 3 + 1] = 0.4 + Math.random() * 1.4
    petalSeed[i * 3 + 2] = Math.random() * 6
  }
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3))
  const petals = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({
      map: petalTexture,
      color: new THREE.Color('#ffd98a'),
      size: 1.15,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  )
  scene.add(petals)

  /* ---------------------------------------------------- dust / streaks */

  const DUST = mobile ? 130 : 240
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

  for (let i = 0; i < DUST; i += 1) {
    const color = dust[i].warm > 0.72 ? MIST : GOLD
    streakColors[i * 6] = color.r
    streakColors[i * 6 + 1] = color.g
    streakColors[i * 6 + 2] = color.b
    streakColors[i * 6 + 3] = color.r * 0.4
    streakColors[i * 6 + 4] = color.g * 0.4
    streakColors[i * 6 + 5] = color.b * 0.4
  }
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3))
  streakGeo.setAttribute('color', new THREE.BufferAttribute(streakColors, 3))
  const streaks = new THREE.LineSegments(
    streakGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  )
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
    new THREE.Vector2(window.innerWidth * 0.5, window.innerHeight * 0.5),
    0.55,
    0.78,
    0.72,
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
        float spread = uBlur * 0.055;
        vec3 col = texture2D(tDiffuse, vUv).rgb * 0.42;
        col += texture2D(tDiffuse, vUv - dir * spread).rgb * 0.26;
        col += texture2D(tDiffuse, vUv - dir * spread * 2.0).rgb * 0.19;
        col += texture2D(tDiffuse, vUv - dir * spread * 3.2).rgb * 0.13;

        col.r = mix(col.r, texture2D(tDiffuse, vUv + dir * ab).r, 0.65);
        col.b = mix(col.b, texture2D(tDiffuse, vUv - dir * ab).b, 0.65);

        col *= vec3(1.03, 1.0, 0.96);
        float vignette = smoothstep(1.05, 0.28, length(dir) * 1.35);
        col *= mix(1.0 - uVignette * 0.55, 1.0, vignette);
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
    bloom.resolution.set(w * 0.5, h * 0.5)
  }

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

    const fov = 62 + warp * (reduced ? 0 : 44)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    // rings: recycle everything the camera has passed
    const stretch = warp * 1.5
    for (let i = 0; i < panels.length; i += 1) {
      const mesh = panels[i]
      if (mesh.position.z > cameraZ + ringGap * 1.5) {
        mesh.position.z -= totalDepth
      }
    }

    for (const material of materials) {
      material.uniforms.uStretch.value = stretch
      material.uniforms.uGlow.value = warp * 0.5
      material.uniforms.uOpacity.value = 1 - station * 0.55 - warp * 0.12
    }

    // the moon sits at the vanishing point, ahead of the camera
    const moonZ = cameraZ - 150
    moon.position.set(0, 0, moonZ)
    moonHalo.position.set(0, 0, moonZ - 1)
    const moonPulse = 1 + Math.sin(time * 0.6) * 0.02 + station * 0.12
    moon.scale.setScalar((mobile ? 13 : 16) * moonPulse)
    moonHalo.scale.setScalar((mobile ? 42 : 52) * moonPulse)
    moonHalo.material.opacity = 0.38 + warp * 0.2

    water.position.z = cameraZ - 160
    waterTexture.offset.y = -time * 0.02 - cameraZ * 0.01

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
        const dist = 1.6 + Math.random() * (radius - 1.4)
        petalArray.array[i3] = Math.cos(angle) * dist
        petalArray.array[i3 + 1] = Math.sin(angle) * dist
        petalArray.array[i3 + 2] = cameraZ - 120 - Math.random() * 30
      }
    }
    petalArray.needsUpdate = true
    ;(petals.material as THREE.PointsMaterial).size = 1.15 + warp * 0.7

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
      const targetX = (1 + warp * 0.18) * (isHovered ? 1.075 : 1)
      const targetY = (1 + warp * 1.5) * (isHovered ? 1.075 : 1)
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

    bloom.strength = 0.55 + warp * 0.55
    bloom.threshold = 0.72 - warp * 0.08
    grade.uniforms.uAberration.value = 0.0004 + warp * 0.0032
    grade.uniforms.uBlur.value = warp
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
      moonTexture.dispose()
      haloTexture.dispose()
      petalTexture.dispose()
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

function makeGlowTexture(kind: 'moon' | 'halo'): THREE.CanvasTexture {
  const size = 512
  const canvas = glowCanvas(size, (ctx) => {
    const mid = size / 2
    if (kind === 'moon') {
      const disc = ctx.createRadialGradient(mid, mid, size * 0.16, mid, mid, size * 0.42)
      disc.addColorStop(0, 'rgba(255, 252, 240, 1)')
      disc.addColorStop(0.62, 'rgba(255, 238, 196, 0.98)')
      disc.addColorStop(0.86, 'rgba(255, 214, 140, 0.55)')
      disc.addColorStop(1, 'rgba(255, 200, 120, 0)')
      ctx.fillStyle = disc
      ctx.beginPath()
      ctx.arc(mid, mid, size * 0.42, 0, Math.PI * 2)
      ctx.fill()

      // soft maria, so the disc is not a flat circle
      for (let i = 0; i < 16; i += 1) {
        const angle = (i / 16) * Math.PI * 2 + 0.4
        const dist = (0.08 + (i % 5) * 0.05) * size
        const r = (0.02 + ((i * 37) % 10) / 220) * size
        ctx.fillStyle = `rgba(214, 176, 96, ${0.06 + (i % 3) * 0.03})`
        ctx.beginPath()
        ctx.arc(mid + Math.cos(angle) * dist, mid + Math.sin(angle) * dist, r, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      const halo = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid)
      halo.addColorStop(0, 'rgba(255, 226, 160, 0.55)')
      halo.addColorStop(0.35, 'rgba(255, 206, 130, 0.22)')
      halo.addColorStop(0.7, 'rgba(255, 190, 110, 0.06)')
      halo.addColorStop(1, 'rgba(255, 180, 90, 0)')
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, size, size)
    }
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
    band.addColorStop(0, 'rgba(20, 70, 90, 0)')
    band.addColorStop(0.5, 'rgba(40, 120, 140, 0.28)')
    band.addColorStop(1, 'rgba(255, 214, 150, 0.12)')
    ctx.fillStyle = band
    ctx.fillRect(0, 0, 256, 256)

    for (let i = 0; i < 42; i += 1) {
      const y = Math.random() * 256
      const w = 30 + Math.random() * 200
      const x = Math.random() * 256
      ctx.strokeStyle = `rgba(246, 211, 101, ${0.05 + Math.random() * 0.22})`
      ctx.lineWidth = 0.6 + Math.random() * 1.2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + w, y + (Math.random() - 0.5) * 2)
      ctx.stroke()
    }
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makePetalTexture(): THREE.CanvasTexture {
  const canvas = glowCanvas(128, (ctx) => {
    ctx.translate(64, 64)
    const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, 46)
    gradient.addColorStop(0, 'rgba(255, 246, 220, 1)')
    gradient.addColorStop(0.4, 'rgba(255, 216, 140, 0.85)')
    gradient.addColorStop(1, 'rgba(255, 190, 110, 0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.ellipse(0, 0, 26, 46, Math.PI / 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.ellipse(0, 0, 46, 18, -Math.PI / 5, 0, Math.PI * 2)
    ctx.fill()
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
