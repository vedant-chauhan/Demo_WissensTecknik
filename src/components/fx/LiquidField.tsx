import { useEffect, useRef } from 'react'
import { gsap, reducedMotion, ScrollTrigger } from '@/lib/gsap'
import { useOnReveal } from '@/lib/intro'
import { cn } from '@/lib/utils'

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

/* Domain-warped noise in the brand colours. The cursor acts as a soft lens, a click sends
   one ripple ring out, and scrolling sinks the whole field back into ink. */
const FRAG = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uHover;
uniform vec3 uRipple;uniform float uScroll;uniform float uIntro;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec2 m=(uMouse-.5*uRes)/uRes.y;
  vec2 dm=p-m;float d=length(dm);
  p-=dm*.32*uHover*exp(-d*d*8.);
  vec2 rc=(uRipple.xy-.5*uRes)/uRes.y;float rd=length(p-rc);float rt=uRipple.z;
  float ring=exp(-pow((rd-rt*.85)*8.,2.))*exp(-rt*1.4);
  p+=normalize(p-rc+1e-4)*ring*.05;
  float t=uTime*.045;
  vec2 q=vec2(fbm(p*.8+vec2(0.,t)),fbm(p*.8+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p*.9+1.8*q+vec2(1.7,9.2)+.6*t),fbm(p*.9+1.8*q+vec2(8.3,2.8)-.4*t));
  float f=fbm(p*.85+2.2*r);
  vec3 ink=vec3(.039,.039,.047);
  vec3 electric=vec3(.239,.357,1.);
  vec3 lilac=vec3(.725,.651,1.);
  vec3 mint=vec3(.18,.902,.651);
  vec3 col=mix(ink,electric*.85,smoothstep(.3,.85,f));
  col=mix(col,lilac,smoothstep(.72,1.1,length(q))*.32);
  col=mix(col,mint,smoothstep(.58,.9,r.y)*smoothstep(.4,.85,f)*.4);
  col+=ring*.06;
  float vig=smoothstep(1.3,.15,length(p*vec2(.72,1.05)));
  col=mix(ink,col,vig);
  col=mix(col,ink,uScroll*.85);
  col=mix(ink,col,uIntro);
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*(2./255.);
  gl_FragColor=vec4(col,1.);
}`

/**
 * Full-bleed liquid gradient for the home hero. Raw WebGL (one triangle, one fragment
 * shader) rendered at half resolution — the field is soft by design, so it stays cheap.
 * Pauses offscreen; renders one still frame under reduced motion; CSS gradient fallback.
 */
export function LiquidField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  // the field fades up out of ink once the preloader / page curtain has cleared
  const state = useRef({ mx: 0, my: 0, tx: 0, ty: 0, hover: 0, hoverT: 0, rx: -999, ry: -999, rt: 9, scroll: 0, intro: 0 })
  useOnReveal((d) => {
    if (reducedMotion()) return
    const tw = gsap.to(state.current, { intro: 1, duration: 1.4, delay: d, ease: 'power2.out' })
    return () => void tw.kill()
  })

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' })
    if (!gl) {
      canvas.dataset.fallback = '1'
      return
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.dataset.fallback = '1'
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = { res: u('uRes'), time: u('uTime'), mouse: u('uMouse'), hover: u('uHover'), ripple: u('uRipple'), scroll: u('uScroll'), intro: u('uIntro') }

    const SCALE = 0.5
    let W = 0
    let H = 0
    const resize = () => {
      W = Math.max(2, Math.round(canvas.clientWidth * SCALE))
      H = Math.max(2, Math.round(canvas.clientHeight * SCALE))
      canvas.width = W
      canvas.height = H
      gl.viewport(0, 0, W, H)
    }
    resize()

    const s = state.current
    s.mx = s.tx = W * 0.62
    s.my = s.ty = H * 0.55
    const reduce = reducedMotion()
    const t0 = performance.now()
    let visible = true

    const draw = (time: number) => {
      s.mx += (s.tx - s.mx) * 0.06
      s.my += (s.ty - s.my) * 0.06
      s.hover += (s.hoverT - s.hover) * 0.05
      gl.uniform2f(U.res, W, H)
      gl.uniform1f(U.time, time)
      gl.uniform2f(U.mouse, s.mx, s.my)
      gl.uniform1f(U.hover, s.hover)
      gl.uniform3f(U.ripple, s.rx, s.ry, s.rt)
      gl.uniform1f(U.scroll, s.scroll)
      gl.uniform1f(U.intro, s.intro)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const tick = () => {
      if (!visible) return
      s.rt += 1 / 60
      draw((performance.now() - t0) / 1000 + 20)
    }

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      s.hoverT = inside && e.pointerType === 'mouse' ? 1 : 0
      if (!inside) return
      s.tx = (e.clientX - r.left) * SCALE
      s.ty = (r.height - (e.clientY - r.top)) * SCALE
    }
    const down = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      s.rx = (e.clientX - r.left) * SCALE
      s.ry = (r.height - (e.clientY - r.top)) * SCALE
      s.rt = 0
    }

    const ro = new ResizeObserver(() => {
      resize()
      if (reduce) draw(24)
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const st = ScrollTrigger.create({ trigger: host, start: 'top top', end: 'bottom top', onUpdate: (self) => (s.scroll = self.progress) })

    if (reduce) {
      s.intro = 1
      draw(24)
    } else {
      gsap.ticker.add(tick)
      window.addEventListener('pointermove', move, { passive: true })
      host.addEventListener('pointerdown', down)
    }

    return () => {
      gsap.ticker.remove(tick)
      st.kill()
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', move)
      host.removeEventListener('pointerdown', down)
      // free GPU objects but keep the context: StrictMode re-runs this effect on the same canvas
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={cn('block size-full data-[fallback]:hidden', className)} />
}
