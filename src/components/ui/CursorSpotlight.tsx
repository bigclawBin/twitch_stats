import { useEffect, useState } from 'react'

export function CursorSpotlight() {
  const [p, setP] = useState({ x: -1000, y: -1000 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => setP({ x: e.clientX, y: e.clientY })
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-[5] hidden md:block"
      style={{
        background: `radial-gradient(440px circle at ${p.x}px ${p.y}px, rgba(145,70,255,0.08), transparent 70%)`,
      }}
    />
  )
}
