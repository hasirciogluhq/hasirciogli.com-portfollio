"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

// Six brass wire sculptures, each inside a 0.62 sphere so the wide shot always fits the frame.
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uSpin;
uniform vec3 uShape; // from, to, morph
uniform vec2 uOrbit; // camera longitude and latitude around the object
uniform float uDistance; // camera to the object's center
uniform float uZoom;

const float FOCAL = 1.45;

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float ring(vec3 p, float radius) {
  return length(vec2(length(p.xz) - radius, p.y)) - 0.008;
}

float rings(vec3 p) {
  p.yz = rot(0.5) * p.yz;
  p.xy = rot(0.63) * p.xy;
  float outer = ring(p, 0.62);
  p.yz = rot(1.63) * p.yz;
  float middle = ring(p, 0.47);
  p.xy = rot(2.2) * p.xy;
  return min(outer, min(middle, ring(p, 0.32)));
}

float knot(vec3 p) {
  vec2 q = rot(1.5 * atan(p.y, p.x)) * vec2(length(p.xy) - 0.41, p.z);
  return (length(vec2(abs(q.x) - 0.16, q.y)) - 0.024) * 0.6;
}

float frameBox(vec3 p, float b, float e) {
  p = abs(p) - b;
  vec3 q = abs(p + e) - e;
  vec3 k = vec3(p.x, q.y, q.z);
  float x = length(max(k, 0.0)) + min(max(k.x, max(k.y, k.z)), 0.0);
  k = vec3(q.x, p.y, q.z);
  float y = length(max(k, 0.0)) + min(max(k.x, max(k.y, k.z)), 0.0);
  k = vec3(q.x, q.y, p.z);
  float z = length(max(k, 0.0)) + min(max(k.x, max(k.y, k.z)), 0.0);
  return min(x, min(y, z));
}

float cubes(vec3 p) {
  float outer = frameBox(p, 0.345, 0.008);
  p.xz = rot(0.6) * p.xz;
  p.xy = rot(0.5) * p.xy;
  return min(outer, frameBox(p, 0.185, 0.007));
}

float globe(vec3 p) {
  p.yz = rot(0.4) * p.yz;
  float r = length(p.xz);
  float a = clamp(floor(atan(p.y, r) / 0.4 + 0.5), -3.0, 3.0) * 0.4;
  float lines = length(vec2(r - cos(a) * 0.58, p.y - sin(a) * 0.58)) - 0.009;
  return min(lines, length(p) - 0.15) * 0.9;
}

float coil(vec3 p) {
  float pitch = 0.2;
  float turn = atan(p.z, p.x) / 6.28318;
  float y = p.y - pitch * (turn + clamp(floor(p.y / pitch - turn + 0.5), -2.0, 2.0));
  return (length(vec2(length(p.xz) - 0.31, y)) - 0.02) * 0.85;
}

float link(vec3 p) {
  return length(vec2(length(vec2(p.x, max(abs(p.y) - 0.24, 0.0))) - 0.27, p.z)) - 0.02;
}

float links(vec3 p) {
  return min(link(p), min(link(p.yzx), link(p.zxy)));
}

float shape(vec3 p, float id) {
  if (id < 0.5) return rings(p);
  if (id < 1.5) return knot(p);
  if (id < 2.5) return cubes(p);
  if (id < 3.5) return globe(p);
  if (id < 4.5) return coil(p);
  return links(p);
}

float scene(vec3 p) {
  p.xz = rot(-uSpin.x) * p.xz;
  p.yz = rot(uSpin.y) * p.yz;
  p.yz = rot(uOrbit.y) * p.yz;
  p.xz = rot(uOrbit.x) * p.xz;
  if (uShape.z <= 0.0) return shape(p, uShape.x);
  // Halfway wires share no surface, so the metal swells molten and draws out into the next form.
  float melt = sin(uShape.z * 3.14159);
  p.xz = rot(melt * p.y * 1.6) * p.xz;
  return (mix(shape(p, uShape.x), shape(p, uShape.y), uShape.z) - 0.085 * melt) * (1.0 - 0.35 * melt);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.001, 0.0);
  return normalize(vec3(
    scene(p + e.xyy) - scene(p - e.xyy),
    scene(p + e.yxy) - scene(p - e.yxy),
    scene(p + e.yyx) - scene(p - e.yyx)
  ));
}

void main() {
  float size = min(uRes.x, uRes.y) * uZoom;
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / size;
  vec3 ro = vec3(0.0, 0.0, uDistance);
  vec3 rd = normalize(vec3(uv, -FOCAL));

  // Track the closest approach in pixels so ring edges are antialiased.
  float dist = 0.0;
  float nearest = 1e3;
  float at = 0.0;
  for (int i = 0; i < 110; i++) {
    float d = scene(ro + rd * dist);
    float px = d * size * FOCAL / max(dist, 0.001);
    if (px < nearest) {
      nearest = px;
      at = dist;
    }
    if (px < 0.05 || dist > 3.4) break;
    dist += d;
  }
  float alpha = 1.0 - smoothstep(0.05, 1.0, nearest);
  // Up close, or molten, the metal runs past the frame; let it fall into the dark, not be cropped.
  vec2 rim = abs(gl_FragCoord.xy / uRes - 0.5);
  float melt = sin(uShape.z * 3.14159);
  alpha *= 1.0 - smoothstep(0.3, 0.5, max(rim.x, rim.y)) * max(melt, 1.0 - smoothstep(1.75, 2.0, uDistance));
  // A morph half-fades like a dissolve while the camera travels.
  alpha *= 1.0 - 0.45 * melt;
  if (alpha <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 n = normalAt(ro + rd * at);
  // The light stays with the object, so highlights slide as the camera passes, not as the object turns.
  vec3 light = normalize(vec3(-0.4, 0.65, 0.55));
  light.xz = rot(-uOrbit.x) * light.xz;
  light.yz = rot(-uOrbit.y) * light.yz;
  light.yz = rot(-uSpin.y) * light.yz;
  light.xz = rot(uSpin.x) * light.xz;
  float diff = 0.35 + 0.65 * max(dot(n, light), 0.0);
  float spec = pow(max(dot(n, normalize(light - rd)), 0.0), 42.0);
  vec3 rgb = vec3(0.77, 0.64, 0.42) * diff + vec3(1.0, 0.94, 0.82) * spec * 0.45;
  gl_FragColor = vec4(rgb, alpha);
}
`

const TURN = Math.PI * 2
const CUTS_PER_SHAPE = [5, 7] as const
const SHOT_SECONDS = 2.5
const ORBIT_SPEED = TURN * 0.12 // radians per second
const MORPH_SECONDS = 2.4
const SHAPES = 6 // as in the shader's shape()
const ZOOM = 1.08 // fills the frame with the largest shape at the still pose's distance
// Camera distance from the object's center; the shapes reach 0.62 out from it.
const DISTANCE = 2.05

type Shot = { distance: number; pitch: number; speed: number }

// Every shape opens on the wide shot; the close ones follow in shuffled order.
const WIDE: Shot = { distance: DISTANCE, pitch: 0.15, speed: 1 }
const CLOSE: Shot[] = [
  { distance: 1.3, pitch: 0.1, speed: 1 },
  { distance: 1.05, pitch: -0.15, speed: 0.6 },
  { distance: 1.5, pitch: 0.6, speed: 1.4 },
  { distance: 1.15, pitch: 0.4, speed: 0.8 },
  { distance: 1.4, pitch: -0.5, speed: 1.2 },
  { distance: 1.0, pitch: 0.2, speed: 0.5 },
  { distance: 1.6, pitch: -0.1, speed: 2 },
  { distance: 1.2, pitch: -0.7, speed: 0.9 },
]

const random = gsap.utils.random

const createView = () => ({ yaw: 0, pitch: 0, distance: DISTANCE, from: 0, to: 1, morph: 0 })

/**
 * An endless edit around an object that never moves. The camera circles it sideways like a moon, always
 * facing its center. Each shape opens on a wide shot, then hard cuts jump between close ones. Distance
 * only ever changes on a cut. The shape melts into the next inside one unbroken shot.
 */
function createFilm(view: ReturnType<typeof createView>) {
  let step: gsap.core.Timeline | undefined
  let cuts = 0
  let velocity = ORBIT_SPEED
  let deck: Shot[] = []

  // Constant speed, so a cut always lands in the middle of a movement.
  const orbit = (duration: number, done: () => void) => {
    step = gsap
      .timeline({ onComplete: done })
      .to(view, { yaw: `+=${velocity * duration}`, duration, ease: "none" })
    return step
  }

  const cutTo = (shot: Shot) => {
    velocity = random([-1, 1]) * ORBIT_SPEED * shot.speed
    // Jump at least a quarter turn, so every cut reads as a new angle.
    view.yaw += random(TURN / 4, (TURN * 3) / 4)
    view.pitch = shot.pitch
    view.distance = shot.distance
    orbit(SHOT_SECONDS, () => (cuts > 0 ? cutIn() : morph()))
  }

  const cutIn = () => {
    cuts--
    if (!deck.length) deck = gsap.utils.shuffle([...CLOSE])
    cutTo(deck.pop()!)
  }

  const open = () => {
    cuts = random(CUTS_PER_SHAPE[0], CUTS_PER_SHAPE[1], 1)
    cutTo(WIDE)
  }

  const morph = () => {
    orbit(MORPH_SECONDS, () => {
      view.from = view.to
      view.to = (view.to + 1) % SHAPES
      view.morph = 0
      open()
    }).to(view, { morph: 1, duration: MORPH_SECONDS, ease: "power2.inOut" }, 0)
  }

  return {
    // Nothing moves until the first play.
    pause: (value: boolean) => {
      if (step) step.paused(value)
      else if (!value) open()
    },
    kill: () => step?.kill(),
  }
}

export function OrbitLogos() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false })
    if (!gl) return

    const vs = gl.createShader(gl.VERTEX_SHADER)
    const fs = gl.createShader(gl.FRAGMENT_SHADER)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return
    gl.shaderSource(vs, VERT)
    gl.shaderSource(fs, FRAG)
    gl.compileShader(vs)
    gl.compileShader(fs)
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program))
      return
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, "aPos")
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, "uRes")
    const uSpin = gl.getUniformLocation(program, "uSpin")
    const uShape = gl.getUniformLocation(program, "uShape")
    const uOrbit = gl.getUniformLocation(program, "uOrbit")
    const uDistance = gl.getUniformLocation(program, "uDistance")
    gl.uniform1f(gl.getUniformLocation(program, "uZoom"), ZOOM)
    const spin = { x: 0, y: 0 }
    const view = createView()
    const film = createFilm(view)
    let visible = false
    let held = false
    const roll = () => film.pause(reduced || held || !visible)
    // Software rendering cannot loop this shader without stalling the page, so it gets the still pose.
    const hardware = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true })
    const reduced = !hardware || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    hardware?.getExtension("WEBGL_lose_context")?.loseContext()
    let frame = 0

    const draw = () => {
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform2f(uSpin, spin.x, spin.y)
      gl.uniform3f(uShape, view.from, view.to, view.morph)
      gl.uniform2f(uOrbit, view.yaw, view.pitch)
      gl.uniform1f(uDistance, view.distance)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw()
    })
    resize.observe(canvas)

    // Only animate while the panel is on screen.
    const visibility = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame)
      visible = entries[entries.length - 1].isIntersecting
      roll()
      if (!reduced && visible) frame = requestAnimationFrame(loop)
    })
    visibility.observe(canvas)

    // Grab to turn, throw to spin. The film holds its shot meanwhile, and a throw always lands on a
    // full turn, back in the pose the shot was cut on.
    let grab: { x: number; y: number; at: number; vx: number; vy: number } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      gsap.killTweensOf(spin)
      canvas.setPointerCapture(e.pointerId)
      grab = { x: e.clientX, y: e.clientY, at: e.timeStamp, vx: 0, vy: 0 }
      held = true
      roll()
    }
    const onMove = (e: PointerEvent) => {
      if (!grab) return
      const dx = (e.clientX - grab.x) * 0.009
      const dy = (e.clientY - grab.y) * 0.009
      const dt = Math.max(e.timeStamp - grab.at, 1) / 1000
      spin.x += dx
      spin.y += dy
      grab = {
        x: e.clientX,
        y: e.clientY,
        at: e.timeStamp,
        vx: gsap.utils.interpolate(grab.vx, dx / dt, 0.4),
        vy: gsap.utils.interpolate(grab.vy, dy / dt, 0.4),
      }
      if (reduced) draw()
    }
    const onUp = (e: PointerEvent) => {
      if (!grab) return
      // A pause before letting go means place, not throw.
      const carry = e.timeStamp - grab.at < 80 ? 0.5 : 0
      const land = (angle: number, speed: number) =>
        gsap.utils.snap(Math.PI * 2, angle + gsap.utils.clamp(-24, 24, speed) * carry)
      const x = land(spin.x, grab.vx)
      const y = land(spin.y, grab.vy)
      const travel = Math.hypot(x - spin.x, y - spin.y)
      grab = null
      if (reduced) return
      gsap.to(spin, {
        x,
        y,
        duration: gsap.utils.clamp(0.9, 3, 0.8 + travel * 0.2),
        ease: "power3.out",
        onComplete: () => {
          held = false
          roll()
        },
      })
    }
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)

    return () => {
      cancelAnimationFrame(frame)
      gsap.killTweensOf(spin)
      film.kill()
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
      resize.disconnect()
      visibility.disconnect()
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      data-orbit
      data-grab
      className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      aria-hidden
    />
  )
}
