"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

const WAKES = 10
const RIPPLES = 4
const WAKE_STEP = 26
const INTERACTIVE = "a, button, [data-grab]"

const VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

// Engraved contour lines of a slow height field. Gestures bend the field, never the page.
// All positions are CSS pixels, y down.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uScale;
uniform float uTime;
uniform float uScroll;
uniform float uShear;
uniform float uDraw;
uniform float uFocus;
uniform vec2 uStrength; // line alpha: margin, content
uniform vec2 uContent;  // content column: left, right
uniform vec3 uColor;
uniform vec3 uPointer;  // x, y, presence
uniform vec3 uRings;    // x, y, radius
uniform vec4 uWake[${WAKES}];     // x, y, drag x, drag y
uniform vec3 uRipple[${RIPPLES}]; // x, y, progress
out vec4 outColor;

vec2 hash(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.xx + a.yz) * a.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
    mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + vec2(1, 1)), f - vec2(1, 1)), u.x),
    u.y
  );
}

float bell(vec2 d, float r) {
  return exp(-dot(d, d) / (r * r));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale;
  vec2 q = px;

  for (int i = 0; i < ${WAKES}; i++) {
    q -= uWake[i].zw * bell(px - uWake[i].xy, 105.0);
  }
  for (int i = 0; i < ${RIPPLES}; i++) {
    float t = uRipple[i].z;
    if (t >= 1.0) continue;
    vec2 d = px - uRipple[i].xy;
    float r = length(d);
    float w = (r - t * 560.0) / 52.0;
    q -= d / max(r, 1.0) * 26.0 * (1.0 - t) * exp(-w * w);
  }

  q.y += uScroll * 0.35 + uShear * sin(px.x * 0.0045 + 0.6);

  float swell = noise(q / 460.0 + uTime * vec2(0.016, -0.011));
  float h = q.y / 540.0 + swell * 1.15 + noise(q / 190.0 - uTime * 0.013) * 0.2;

  float near = uPointer.z * bell(px - uPointer.xy, 140.0);
  h += near * (0.15 + 0.12 * uFocus);
  vec2 toRings = px - uRings.xy;
  float rings = uRings.z > 0.0 ? bell(toRings, uRings.z * 1.15) : 0.0;
  h += rings * 0.85;

  // Lines thicken and thin like a burin cut.
  float v = h * 32.0;
  float fw = max(fwidth(v), 1e-4);
  float width = 0.55 + 0.75 * smoothstep(-0.35, 0.45, swell) + near * (0.5 + 0.5 * uFocus);
  float line = 1.0 - smoothstep(width * 0.5, width * 0.5 + 1.0, abs(fract(v - 0.5) - 0.5) / fw);
  line *= 1.0 - smoothstep(0.3, 0.6, fw);

  float inside = smoothstep(uContent.x - 90.0, uContent.x + 10.0, px.x)
    * (1.0 - smoothstep(uContent.y - 10.0, uContent.y + 90.0, px.x));
  float alpha = mix(uStrength.x, uStrength.y, inside);
  alpha += rings * uStrength.x * 0.45;
  alpha += near * mix(0.4, 0.12 + 0.06 * uFocus, inside);

  // First load: the plate is cut outward from the rings.
  float reach = length(uRes) * 1.1;
  alpha *= 1.0 - smoothstep(uDraw * reach - 260.0, uDraw * reach, length(toRings));

  alpha *= line;
  outColor = vec4(uColor * alpha, alpha);
}
`

function createContext(canvas: HTMLCanvasElement) {
  // Refuse software rendering: without a real GPU the page keeps its plain background.
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "low-power",
  })
  if (!gl) return null
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer) ? null : gl
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  gl.deleteProgram(program)
  return null
}

function start(canvas: HTMLCanvasElement, still: boolean) {
  const gl = createContext(canvas)
  if (!gl) return
  const program = createProgram(gl)
  if (!program) return
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(program, "aPos")
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(program, name)
  const loc = {
    res: u("uRes"),
    scale: u("uScale"),
    time: u("uTime"),
    scroll: u("uScroll"),
    shear: u("uShear"),
    draw: u("uDraw"),
    focus: u("uFocus"),
    strength: u("uStrength"),
    content: u("uContent"),
    color: u("uColor"),
    pointer: u("uPointer"),
    rings: u("uRings"),
    wake: u("uWake"),
    ripple: u("uRipple"),
  }

  const root = document.documentElement
  const column = canvas.closest<HTMLElement>(".home-lead-grid")
  const ringsEl = document.querySelector<HTMLElement>("[data-orbit]")

  const field = { x: 0, y: 0, presence: 0, focus: 0, shear: 0, draw: still ? 1 : 0, scroll: still ? 0 : window.scrollY }
  const wakes = Array.from({ length: WAKES }, () => ({ x: 0, y: 0, dx: 0, dy: 0 }))
  const ripples = Array.from({ length: RIPPLES }, () => ({ x: 0, y: 0, t: 1 }))
  const wakeData = new Float32Array(WAKES * 4)
  const rippleData = new Float32Array(RIPPLES * 3)

  let width = 0
  let height = 0
  let scale = 1
  let quality = 1

  const resize = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    scale = Math.min(window.devicePixelRatio || 1, 1.5) * quality
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
    const rect = column?.getBoundingClientRect()
    gl.uniform2f(loc.content, rect?.left ?? 0, rect?.right ?? width)
  }

  const readTheme = () => {
    const light = root.classList.contains("light")
    const hex = getComputedStyle(root).getPropertyValue("--interactive").trim()
    gl.uniform3fv(loc.color, gsap.utils.splitColor(hex).slice(0, 3).map((c) => c / 255))
    gl.uniform2f(loc.strength, light ? 0.36 : 0.28, light ? 0.09 : 0.07)
  }

  const render = (time: number) => {
    const rect = ringsEl?.getBoundingClientRect()
    wakes.forEach((w, i) => wakeData.set([w.x, w.y, w.dx, w.dy], i * 4))
    ripples.forEach((r, i) => rippleData.set([r.x, r.y, r.t], i * 3))
    gl.uniform2f(loc.res, width, height)
    gl.uniform1f(loc.scale, scale)
    gl.uniform1f(loc.time, time)
    gl.uniform1f(loc.scroll, field.scroll)
    gl.uniform1f(loc.shear, field.shear)
    gl.uniform1f(loc.draw, field.draw)
    gl.uniform1f(loc.focus, field.focus)
    gl.uniform3f(loc.pointer, field.x, field.y, field.presence)
    // The still version cannot follow the rings while scrolling, so it leaves them out.
    if (rect && !still) {
      gl.uniform3f(
        loc.rings,
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        Math.min(rect.width, rect.height) / 2,
      )
    }
    gl.uniform4fv(loc.wake, wakeData)
    gl.uniform3fv(loc.ripple, rippleData)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const stop = new AbortController()
  const on = { signal: stop.signal, passive: true }
  const redraw = () => still && render(0)

  resize()
  readTheme()
  root.dataset.brassField = ""

  const sizes = new ResizeObserver(() => {
    resize()
    redraw()
  })
  sizes.observe(canvas)
  const theme = new MutationObserver(() => {
    readTheme()
    redraw()
  })
  theme.observe(root, { attributeFilter: ["class"] })

  let tick: gsap.TickerCallback | undefined
  let relax: gsap.core.Tween | undefined

  if (!still) {
    const toX = gsap.quickTo(field, "x", { duration: 0.45, ease: "power3.out" })
    const toY = gsap.quickTo(field, "y", { duration: 0.45, ease: "power3.out" })
    const toPresence = gsap.quickTo(field, "presence", { duration: 0.6, ease: "power2.out" })
    const toFocus = gsap.quickTo(field, "focus", { duration: 0.3, ease: "power2.out" })
    const toScroll = gsap.quickTo(field, "scroll", { duration: 0.5, ease: "power3.out" })
    const toShear = gsap.quickTo(field, "shear", { duration: 0.7, ease: "power3.out" })

    let last: { x: number; y: number } | null = null
    let nextWake = 0
    let nextRipple = 0
    let busyUntil = 0
    let lastScroll = window.scrollY
    const touch = () => {
      busyUntil = gsap.ticker.time + 2.2
    }

    const move = (x: number, y: number) => {
      touch()
      if (!last) {
        last = { x, y }
        toX(x, x)
        toY(y, y)
      }
      toX(x)
      toY(y)
      toPresence(1)
      const dx = x - last.x
      const dy = y - last.y
      const distance = Math.hypot(dx, dy)
      if (distance < WAKE_STEP) return
      const wake = wakes[nextWake++ % WAKES]
      const pull = Math.min(distance * 0.55, 44) / distance
      gsap.killTweensOf(wake)
      Object.assign(wake, { x, y, dx: 0, dy: 0 })
      gsap
        .timeline()
        .to(wake, { dx: dx * pull, dy: dy * pull, duration: 0.14, ease: "power2.out" })
        .to(wake, { dx: 0, dy: 0, duration: 1.7, ease: "power3.out" })
      last = { x, y }
    }
    const leave = () => {
      last = null
      toPresence(0)
      toFocus(0)
    }

    window.addEventListener("pointermove", (e) => e.pointerType !== "touch" && move(e.clientX, e.clientY), on)
    window.addEventListener("touchmove", (e) => move(e.touches[0].clientX, e.touches[0].clientY), on)
    window.addEventListener("touchend", leave, on)
    window.addEventListener("touchcancel", leave, on)
    root.addEventListener("pointerleave", leave, on)
    window.addEventListener(
      "pointerover",
      (e) => {
        if (e.pointerType === "touch" || !(e.target instanceof Element)) return
        touch()
        toFocus(e.target.closest(INTERACTIVE) ? 1 : 0)
      },
      on,
    )
    window.addEventListener(
      "click",
      (e) => {
        touch()
        let { clientX: x, clientY: y } = e
        // Keyboard activation has no pointer position, so it ripples from the control.
        if (e.detail === 0 && e.target instanceof Element) {
          const rect = e.target.getBoundingClientRect()
          x = rect.left + rect.width / 2
          y = rect.top + rect.height / 2
        }
        const ripple = ripples[nextRipple++ % RIPPLES]
        gsap.killTweensOf(ripple)
        Object.assign(ripple, { x, y, t: 0 })
        gsap.to(ripple, { t: 1, duration: 1.5, ease: "power2.out" })
      },
      on,
    )
    window.addEventListener(
      "scroll",
      () => {
        touch()
        toScroll(window.scrollY)
        toShear(gsap.utils.clamp(-70, 70, (window.scrollY - lastScroll) * 1.2))
        lastScroll = window.scrollY
        relax?.kill()
        relax = gsap.delayedCall(0.12, () => toShear(0))
      },
      on,
    )
    canvas.addEventListener("webglcontextlost", () => {
      if (tick) gsap.ticker.remove(tick)
      delete root.dataset.brassField
    }, on)

    gsap.to(field, { draw: 1, duration: 1.8, delay: 0.15, ease: "power2.out" })
    busyUntil = gsap.ticker.time + 2.5

    let slow = 16
    let settle = 0
    tick = (time, delta, frame) => {
      // Trade resolution for frame rate on weak GPUs, and give up if that is not enough.
      if (delta < 200) slow += (delta - slow) * 0.03
      if (++settle > 120 && slow > 24) {
        settle = 0
        if (quality > 0.5) {
          quality = Math.max(0.5, quality - 0.25)
          resize()
        } else if (slow > 45 && tick) {
          gsap.ticker.remove(tick)
          delete root.dataset.brassField
          gl.clear(gl.COLOR_BUFFER_BIT)
          return
        }
      }
      // The idle drift is slow enough for half rate.
      if (time > busyUntil && frame % 2) return
      render(time)
    }
    gsap.ticker.add(tick)
  } else {
    render(0)
  }

  return () => {
    stop.abort()
    sizes.disconnect()
    theme.disconnect()
    if (tick) gsap.ticker.remove(tick)
    relax?.kill()
    gsap.killTweensOf([field, ...wakes, ...ripples])
    delete root.dataset.brassField
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}

export function BrassField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    let end = start(canvas, media.matches)
    const restart = () => {
      end?.()
      end = start(canvas, media.matches)
    }
    media.addEventListener("change", restart)
    return () => {
      media.removeEventListener("change", restart)
      end?.()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full"
    />
  )
}
