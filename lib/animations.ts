export async function confettiBurst(origin: { x?: number; y?: number } = {}) {
  if (typeof window === 'undefined') return
  const { default: confetti } = await import('canvas-confetti')
  confetti({
    particleCount: 80,
    spread: 70,
    ticks: 200,
    startVelocity: 30,
    origin: { x: origin.x ?? 0.5, y: origin.y ?? 0.6 },
    colors: ['#7c6ff0', '#22c55e', '#e2b93b'],
  })
}

export function pop(el: HTMLElement) {
  if (typeof window === 'undefined' || !el?.animate) return
  el.animate(
    [
      { transform: 'scale(.98)' },
      { transform: 'scale(1.02)' },
      { transform: 'scale(1)' },
    ],
    { duration: 180, easing: 'cubic-bezier(.2,.7,.4,1)' },
  )
}
