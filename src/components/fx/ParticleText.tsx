import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap, reducedMotion, ScrollTrigger } from '@/lib/gsap'
import { useIntroDone } from '@/lib/intro'

const vert = /* glsl */ `
  uniform float uTime, uMorph, uScatter, uSize, uPR, uHalfW, uBurstT, uIntro;
  uniform vec2 uMouse, uBurst;
  uniform float uMouseR, uMouseF;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aRand;
  varying vec3 vColor;
  varying float vAlpha;

  float ease(float t){ return t < .5 ? 4.*t*t*t : 1. - pow(-2.*t + 2., 3.) / 2.; }

  void main(){
    float t = ease(clamp((uMorph - aRand.x * .45) / .55, 0., 1.));
    vec3 p = mix(aFrom, aTo, t);

    // particles swoop on an arc between words instead of sliding straight
    float arc = sin(t * 3.14159);
    float ang = aRand.z * 6.2832;
    p.xy += arc * vec2(cos(ang), sin(ang)) * (40. + aRand.y * 220.);

    // living drift
    p.x += sin(uTime * .9 + aRand.z * 40.) * (1. + aRand.y * 1.6);
    p.y += cos(uTime * .7 + aRand.w * 40.) * (1. + aRand.y * 1.6);

    // cursor repulsion (soft falloff, bigger particles resist less)
    vec2 dm = p.xy - uMouse;
    float d = length(dm);
    float f = pow(smoothstep(uMouseR, 0., d), 1.6);
    p.xy += normalize(dm + .0001) * f * uMouseF * (.55 + aRand.w * .9);

    // click shockwave
    float age = uTime - uBurstT;
    if (age > 0. && age < 2.5) {
      vec2 db = p.xy - uBurst;
      float bd = length(db);
      float ring = exp(-pow((bd - age * 700.) / 140., 2.));
      p.xy += normalize(db + .0001) * ring * 90. * exp(-age * 1.4);
    }

    // scroll disperses the word into a starfield
    p.xy += (aRand.zw - .5) * uScatter * vec2(2600., 1800.) * (.4 + aRand.y);
    p.z = 0.;

    // intro: born from the centre line
    p.y *= mix(0., 1., smoothstep(0., 1., uIntro * 1.4 - aRand.x * .4));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    gl_PointSize = uSize * (.55 + aRand.y * 1.1) * uPR * (1. + f * 1.4);

    // electric → lilac → mint across the word; a few white sparks
    float gx = clamp(aTo.x / (uHalfW * 2.) + .5, 0., 1.);
    vec3 c1 = vec3(.24, .36, 1.), c2 = vec3(.73, .65, 1.), c3 = vec3(.18, .9, .65);
    vColor = gx < .5 ? mix(c1, c2, gx * 2.) : mix(c2, c3, (gx - .5) * 2.);
    if (aRand.w > .93) vColor = vec3(1.);
    vColor = mix(vColor, vec3(1.), f * .6);
    vAlpha = (1. - uScatter * .85) * (.55 + aRand.y * .45);
  }
`

const frag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - .5);
    if (d > .5) discard;
    float a = smoothstep(.5, .05, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`

/** Rasterise a word with the display face, return N centred point targets. */
function sampleWord(word: string, w: number, h: number, n: number, mobile: boolean): Float32Array {
  const scale = 0.5
  const cw = Math.max(2, Math.floor(w * scale))
  const ch = Math.max(2, Math.floor(h * scale))
  const c = document.createElement('canvas')
  c.width = cw
  c.height = ch
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  const lines = mobile && word.includes(' ') ? word.split(' ') : [word]
  const family = '"Bricolage Grotesque Variable", system-ui, sans-serif'
  let fs = 100
  ctx.font = `800 ${fs}px ${family}`
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width))
  fs = Math.min((cw * (mobile ? 0.9 : 0.86)) / (widest / 100), (ch * (mobile ? 0.62 : 0.72)) / lines.length / 0.82)
  ctx.font = `800 ${fs}px ${family}`
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lh = fs * 0.86
  const y0 = ch / 2 - ((lines.length - 1) * lh) / 2 - (mobile ? ch * 0.04 : ch * 0.03)
  lines.forEach((l, i) => ctx.fillText(l, cw / 2, y0 + i * lh))

  const data = ctx.getImageData(0, 0, cw, ch).data
  const pts: number[] = []
  const step = 2
  for (let y = 0; y < ch; y += step)
    for (let x = 0; x < cw; x += step) if (data[(y * cw + x) * 4 + 3] > 140) pts.push(x, y)

  const out = new Float32Array(n * 3)
  const count = pts.length / 2
  for (let i = 0; i < n; i++) {
    const j = count ? Math.floor(Math.random() * count) : 0
    const px = count ? pts[j * 2] : cw / 2
    const py = count ? pts[j * 2 + 1] : ch / 2
    out[i * 3] = (px + Math.random() * step) / scale - w / 2
    out[i * 3 + 1] = h / 2 - (py + Math.random() * step) / scale
    out[i * 3 + 2] = 0
  }
  return out
}

/**
 * Hero "type made of light": ~9k GPU particles assemble into each word, swoop to the next,
 * flee the cursor, ripple on click and disperse into a starfield as the hero scrolls away.
 */
export function ParticleText({ words, onWord, className, interval = 3.4 }: { words: string[]; onWord?: (i: number) => void; className?: string; interval?: number }) {
  const host = useRef<HTMLDivElement>(null)
  const intro = useIntroDone()
  const api = useRef<{ start: () => void } | null>(null)
  const onWordRef = useRef(onWord)
  onWordRef.current = onWord
  const introRef = useRef(intro)
  introRef.current = intro

  useEffect(() => {
    const el = host.current
    if (!el) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' })
    } catch {
      el.dataset.fallback = 'true'
      return
    }
    const reduce = reducedMotion()
    const pr = Math.min(window.devicePixelRatio, 2)
    renderer.setPixelRatio(pr)
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10)
    const geo = new THREE.BufferGeometry()
    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 1 },
      uScatter: { value: 0 },
      uSize: { value: 3.2 },
      uPR: { value: pr },
      uHalfW: { value: 500 },
      uMouse: { value: new THREE.Vector2(99999, 99999) },
      uMouseR: { value: 160 },
      uMouseF: { value: 90 },
      uBurst: { value: new THREE.Vector2(0, 0) },
      uBurstT: { value: -10 },
      uIntro: { value: reduce ? 1 : 0 },
    }
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    scene.add(points)

    let W = 0
    let H = 0
    let N = 0
    let targets: Float32Array[] = []
    let idx = 0
    let current: Float32Array
    let morphTween: gsap.core.Tween | undefined
    let cycle: gsap.core.Tween | undefined

    const build = () => {
      W = el.clientWidth
      H = el.clientHeight
      const mobile = W < 700
      N = mobile ? 4200 : Math.round(Math.min(11000, (W * H) / 105))
      renderer.setSize(W, H, false)
      camera.left = -W / 2
      camera.right = W / 2
      camera.top = H / 2
      camera.bottom = -H / 2
      camera.updateProjectionMatrix()
      uniforms.uHalfW.value = W / 2
      uniforms.uSize.value = mobile ? 2.6 : 3.1
      uniforms.uMouseR.value = mobile ? 110 : Math.min(200, W * 0.13)
      targets = words.map((wd) => sampleWord(wd, W, H, N, mobile))
      const rand = new Float32Array(N * 4)
      for (let i = 0; i < N * 4; i++) rand[i] = Math.random()
      current = new Float32Array(targets[idx])
      geo.setAttribute('aFrom', new THREE.BufferAttribute(new Float32Array(current), 3))
      geo.setAttribute('aTo', new THREE.BufferAttribute(new Float32Array(current), 3))
      geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3))
    }

    const morphTo = (next: number) => {
      const from = geo.getAttribute('aFrom') as THREE.BufferAttribute
      const to = geo.getAttribute('aTo') as THREE.BufferAttribute
      ;(from.array as Float32Array).set(to.array as Float32Array)
      ;(to.array as Float32Array).set(targets[next])
      from.needsUpdate = true
      to.needsUpdate = true
      idx = next
      onWordRef.current?.(next)
      uniforms.uMorph.value = 0
      morphTween?.kill()
      morphTween = gsap.to(uniforms.uMorph, { value: 1, duration: 2.1, ease: 'none' })
    }

    const scheduleCycle = () => {
      cycle?.kill()
      if (reduce || words.length < 2) return
      cycle = gsap.delayedCall(interval, () => {
        morphTo((idx + 1) % words.length)
        scheduleCycle()
      })
    }

    // pointer
    const mouse = { x: 99999, y: 99999, tx: 99999, ty: 99999 }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      if (!inside) return onLeave()
      mouse.tx = e.clientX - r.left - W / 2
      mouse.ty = H / 2 - (e.clientY - r.top)
      if (mouse.x > 90000) (mouse.x = mouse.tx), (mouse.y = mouse.ty)
    }
    const onLeave = () => {
      mouse.tx = 99999
      mouse.ty = 99999
      mouse.x = 99999
      mouse.y = 99999
    }
    const onClick = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      uniforms.uBurst.value.set(e.clientX - r.left - W / 2, H / 2 - (e.clientY - r.top))
      uniforms.uBurstT.value = uniforms.uTime.value
      // a click also advances the word — the hero responds to you, not a timer
      morphTo((idx + 1) % words.length)
      scheduleCycle()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerdown', onClick)

    // render loop, paused offscreen / hidden tab
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)
    const clock = new THREE.Clock()
    const tick = () => {
      if (!visible || document.hidden) return
      uniforms.uTime.value = clock.getElapsedTime()
      if (mouse.tx < 90000) {
        mouse.x += (mouse.tx - mouse.x) * 0.18
        mouse.y += (mouse.ty - mouse.y) * 0.18
      }
      uniforms.uMouse.value.set(mouse.x, mouse.y)
      renderer.render(scene, camera)
    }
    gsap.ticker.add(tick)

    // scatter as the hero leaves
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (s) => (uniforms.uScatter.value = reduce ? 0 : s.progress * 1.1),
    })

    let rt = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(rt)
      rt = window.setTimeout(() => {
        if (Math.abs(el.clientWidth - W) < 2 && Math.abs(el.clientHeight - H) < 60) return
        build()
      }, 180)
    })

    let disposed = false
    document.fonts.load('800 100px "Bricolage Grotesque Variable"').finally(() => {
      if (disposed) return
      build()
      ro.observe(el)
      api.current = {
        start: () => {
          if (reduce) return
          gsap.to(uniforms.uIntro, { value: 1, duration: 2.2, ease: 'expo.out' })
          scheduleCycle()
        },
      }
      if (introRef.current) api.current.start()
    })

    return () => {
      disposed = true
      gsap.ticker.remove(tick)
      morphTween?.kill()
      cycle?.kill()
      st.kill()
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerdown', onClick)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      api.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.join('|'), interval])

  useEffect(() => {
    if (intro) api.current?.start()
  }, [intro])

  return <div ref={host} className={className} data-cursor-zone />
}
