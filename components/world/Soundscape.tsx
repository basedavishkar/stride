"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'stride_sound_enabled'

type Tone = {
  frequency: number
  type?: OscillatorType
  duration?: number
  delay?: number
  volume?: number
}

type SoundPreset = Tone[]

type SoundId = 'xp' | 'coins' | 'savings' | 'debt' | 'quest' | 'bonus'

const PRESETS: Record<SoundId, SoundPreset> = {
  xp: [
    { frequency: 660, duration: 0.18, volume: 0.25 },
    { frequency: 880, duration: 0.22, delay: 0.05, volume: 0.2 },
    { frequency: 1040, duration: 0.24, delay: 0.12, volume: 0.18 },
  ],
  coins: [
    { frequency: 520, duration: 0.12, volume: 0.22 },
    { frequency: 980, duration: 0.18, delay: 0.05, volume: 0.18 },
  ],
  savings: [
    { frequency: 420, duration: 0.25, volume: 0.22, type: 'triangle' },
    { frequency: 620, duration: 0.28, delay: 0.08, volume: 0.2, type: 'triangle' },
  ],
  debt: [
    { frequency: 240, duration: 0.32, volume: 0.22, type: 'sawtooth' },
    { frequency: 180, duration: 0.28, delay: 0.08, volume: 0.18, type: 'sawtooth' },
    { frequency: 320, duration: 0.2, delay: 0.18, volume: 0.2, type: 'triangle' },
  ],
  quest: [
    { frequency: 540, duration: 0.18, volume: 0.22 },
    { frequency: 720, duration: 0.18, delay: 0.06, volume: 0.18 },
  ],
  bonus: [
    { frequency: 620, duration: 0.2, volume: 0.22 },
    { frequency: 820, duration: 0.22, delay: 0.06, volume: 0.2 },
    { frequency: 1080, duration: 0.28, delay: 0.14, volume: 0.18 },
  ],
}

function createPlayer() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioCtx) return null
  const context = new AudioCtx()
  const masterGain = context.createGain()
  masterGain.gain.value = 0.25
  masterGain.connect(context.destination)

  const play = (preset: SoundPreset) => {
    if (context.state === 'suspended') context.resume().catch(() => {})
    preset.forEach((tone) => {
      const osc = context.createOscillator()
      const envelope = context.createGain()
      const start = context.currentTime + (tone.delay ?? 0)
      const duration = tone.duration ?? 0.2
      osc.frequency.value = tone.frequency
      osc.type = tone.type ?? 'sine'
      envelope.gain.setValueAtTime(0, start)
      envelope.gain.linearRampToValueAtTime((tone.volume ?? 0.22), start + 0.01)
      envelope.gain.exponentialRampToValueAtTime(0.001, start + duration)
      osc.connect(envelope)
      envelope.connect(masterGain)
      osc.start(start)
      osc.stop(start + duration + 0.02)
    })
  }
  return { context, gain: masterGain, play }
}

type PlayerHandle = ReturnType<typeof createPlayer> | null

type AmbientHandle = {
  gain: GainNode
  oscillators: OscillatorNode[]
  lfo: OscillatorNode
  lfoGain: GainNode
}

function useSoundPlayer(enabled: boolean) {
  const playerRef = useRef<PlayerHandle>(null)
  const ambientRef = useRef<AmbientHandle | null>(null)
  if (!playerRef.current && enabled) {
    playerRef.current = createPlayer()
  }
  const play = useCallback((id: SoundId) => {
    if (!enabled) return
    const preset = PRESETS[id]
    if (!preset) return
    const player = playerRef.current || createPlayer()
    playerRef.current = player
    player?.play(preset)
  }, [enabled])
  const startAmbient = useCallback(() => {
    if (!enabled) return
    const player = playerRef.current || createPlayer()
    if (!player) return
    playerRef.current = player
    if (ambientRef.current) return
    if (player.context.state === 'suspended') {
      player.context.resume().catch(() => {})
    }
    const padGain = player.context.createGain()
    padGain.gain.value = 0
    padGain.connect(player.gain)

    const base = player.context.createOscillator()
    base.type = 'sine'
    base.frequency.setValueAtTime(140, player.context.currentTime)
    base.connect(padGain)

    const shimmer = player.context.createOscillator()
    shimmer.type = 'triangle'
    shimmer.frequency.setValueAtTime(205, player.context.currentTime)
    shimmer.connect(padGain)

    const lfo = player.context.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.setValueAtTime(0.08, player.context.currentTime)
    const lfoGain = player.context.createGain()
    lfoGain.gain.value = 0.018
    lfo.connect(lfoGain)
    lfoGain.connect(padGain.gain)

    const swell = () => {
      padGain.gain.cancelScheduledValues(player.context.currentTime)
      padGain.gain.setTargetAtTime(0.038, player.context.currentTime, 1.2)
    }
    swell()

    base.start()
    shimmer.start()
    lfo.start()

    ambientRef.current = { gain: padGain, oscillators: [base, shimmer], lfo, lfoGain }
  }, [enabled])

  const stopAmbient = useCallback(() => {
    const ambient = ambientRef.current
    if (!ambient) return
    const { gain, oscillators, lfo, lfoGain } = ambient
    const ctx = gain.context
    gain.gain.cancelScheduledValues(ctx.currentTime)
    gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4)
    const stopAt = ctx.currentTime + 1.2
    oscillators.forEach((osc) => {
      try {
        osc.stop(stopAt)
      } catch {}
    })
    try { lfo.stop(stopAt) } catch {}
    const cleanup = () => {
      gain.disconnect()
      lfoGain.disconnect()
      ambientRef.current = null
    }
    setTimeout(cleanup, 1300)
  }, [])

  const cleanup = useCallback(() => {
    stopAmbient()
    const player = playerRef.current
    if (player?.context.state !== 'closed') {
      player?.context.close().catch(() => {})
    }
    playerRef.current = null
  }, [stopAmbient])
  return useMemo(() => ({ play, cleanup, startAmbient, stopAmbient }), [play, cleanup, startAmbient, stopAmbient])
}

export function Soundscape() {
  const [enabled, setEnabled] = useState(true)
  const { play, cleanup, startAmbient, stopAmbient } = useSoundPlayer(enabled)
  const loadedRef = useRef(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored != null) setEnabled(stored === 'true')
      loadedRef.current = true
    } catch {}
  }, [])

  useEffect(() => {
    if (!loadedRef.current) return
    try { localStorage.setItem(STORAGE_KEY, String(enabled)) } catch {}
    if (!enabled) {
      stopAmbient()
      cleanup()
    }
  }, [cleanup, enabled, stopAmbient])

  useEffect(() => {
    if (!enabled) return

    const onXP = () => play('xp')
    const onCoins = () => play('coins')
    const onQuest = () => play('quest')
    const onBonus = () => play('bonus')
    const onSavings = () => play('savings')
    const onDebt = () => play('debt')

    window.addEventListener('xp:gain', onXP)
    window.addEventListener('coins:increase', onCoins)
    window.addEventListener('quest:complete', onQuest)
    window.addEventListener('quest:bonus', onBonus)
    window.addEventListener('savings:update', onSavings)
    window.addEventListener('debt:update', onDebt)

    return () => {
      window.removeEventListener('xp:gain', onXP)
      window.removeEventListener('coins:increase', onCoins)
      window.removeEventListener('quest:complete', onQuest)
      window.removeEventListener('quest:bonus', onBonus)
      window.removeEventListener('savings:update', onSavings)
      window.removeEventListener('debt:update', onDebt)
    }
  }, [enabled, play])

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const warmUp = () => {
      if (cancelled) return
      startAmbient()
    }
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        warmUp()
      })
      const resume = () => {
        warmUp()
        window.removeEventListener('pointerdown', resume)
      }
      window.addEventListener('pointerdown', resume, { once: true })
      return () => {
        cancelled = true
        window.removeEventListener('pointerdown', resume)
      }
    }
  }, [enabled, startAmbient])

  const toggle = useCallback(() => {
    setEnabled((value) => !value)
  }, [])

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[75] flex flex-col items-end gap-3">
      <div className={cn('pointer-events-auto rounded-[22px] border border-white/15 bg-white/10 px-4 py-2 text-xs text-white/70 backdrop-blur-xl transition-opacity duration-300', enabled ? 'opacity-100' : 'opacity-80')}>
        {enabled ? 'Ambient on · tap to pause the magic' : 'Ambient off · tap to bring back the vibes'}
      </div>
      <button
        type="button"
        onClick={toggle}
        className={cn(
          'pointer-events-auto flex size-12 items-center justify-center rounded-full border border-white/15 text-lg shadow-[0_18px_50px_rgba(6,6,28,0.4)] transition-colors backdrop-blur-xl',
          enabled ? 'bg-white/20 text-[#f6c65b] hover:border-[#f6c65b]/60 hover:text-[#ffe8b0]' : 'bg-white/8 text-white/70 hover:border-white/40 hover:text-white',
        )}
      >
        {enabled ? '🔊' : '🔈'}
      </button>
    </div>
  )
}
