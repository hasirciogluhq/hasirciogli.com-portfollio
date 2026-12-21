import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"

const START = 10
const COMMIT = 64
const FLICK = 0.45

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Pages that follow a horizontal drag or flick. Links inside stay clickable. */
export function useSwipePages<T extends HTMLElement>(count: number) {
  const ref = useRef<T>(null)
  const [page, setPage] = useState(0)
  const enterFrom = useRef(0)
  const drag = useRef<{ id: number; x: number; y: number; at: number; dx: number; live: boolean } | null>(null)
  const dragged = useRef(false)

  const go = (next: number) => {
    const el = ref.current
    if (!el || next === page || next < 0 || next >= count) return
    const direction = next > page ? 1 : -1
    enterFrom.current = direction
    if (reduced()) return setPage(next)
    gsap.to(el, {
      x: -direction * 72,
      opacity: 0,
      duration: 0.14,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => setPage(next),
    })
  }

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enterFrom.current) return
    if (reduced()) {
      gsap.set(el, { x: 0, opacity: 1 })
      return
    }
    gsap.fromTo(
      el,
      { x: enterFrom.current * 72, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.45, ease: "power3.out", overwrite: true },
    )
  }, [page])

  const release = (e: React.PointerEvent, cancelled: boolean) => {
    const d = drag.current
    drag.current = null
    if (!d?.live || !ref.current) return
    const speed = d.dx / Math.max(e.timeStamp - d.at, 1)
    const next = page + (d.dx < 0 ? 1 : -1)
    const enough = Math.abs(d.dx) > COMMIT || Math.abs(speed) > FLICK
    if (!cancelled && enough && next >= 0 && next < count) go(next)
    else gsap.to(ref.current, { x: 0, duration: 0.35, ease: "power3.out", overwrite: true })
  }

  const bind = {
    onPointerDown: (e: React.PointerEvent) => {
      dragged.current = false
      if (e.button !== 0) return
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, dx: 0, live: false }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId || !ref.current) return
      d.dx = e.clientX - d.x
      if (!d.live) {
        if (Math.abs(d.dx) < START || Math.abs(d.dx) < Math.abs(e.clientY - d.y)) return
        d.live = true
        dragged.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
      }
      // Resist when there is no page on that side.
      const edge = d.dx > 0 ? page === 0 : page === count - 1
      const x = d.dx * (edge ? 0.2 : 0.7)
      if (!reduced()) gsap.set(ref.current, { x, overwrite: true })
    },
    onPointerUp: (e: React.PointerEvent) => release(e, false),
    onPointerCancel: (e: React.PointerEvent) => release(e, true),
    onClickCapture: (e: React.MouseEvent) => {
      if (!dragged.current) return
      dragged.current = false
      e.preventDefault()
      e.stopPropagation()
    },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  }

  return { ref, page, go, bind }
}
