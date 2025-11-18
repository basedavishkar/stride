"use client"

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { COSMETICS, type CosmeticCategory, type CosmeticItem } from './data'
import { cn } from '@/lib/utils'
import { getMockUserId } from '@/lib/mock/session'
import {
  CosmeticSlot,
  getCosmeticSelection,
  getUnlockedCosmetics,
  setCosmeticSelection,
  unlockCosmetic,
} from '@/lib/mock/store'
import { useProgression, spendCoins } from '@/lib/progression/manager'

const categoryLabels: Record<CosmeticCategory, string> = {
  tower: 'Tower Skins',
  sprite: 'Sprite Moods',
  trail: 'XP Trails',
}

const slotForCategory: Record<CosmeticCategory, CosmeticSlot> = {
  tower: 'tower_skin',
  sprite: 'sprite_mood',
  trail: 'xp_trail',
}

const rarityStyles: Record<CosmeticItem['rarity'], string> = {
  common: 'border-white/12 bg-white/6',
  rare: 'border-[#7afcc0]/35 bg-[#21383a]/60 shadow-[0_18px_60px_rgba(122,252,192,0.22)]',
  legendary: 'border-[#f6c65b]/45 bg-[#2c2350]/70 shadow-[0_20px_70px_rgba(246,198,91,0.25)]',
}

type VaultState = {
  unlocked: Set<string>
  selection: { tower_skin: string; sprite_mood: string; xp_trail: string }
}

function useVaultState() {
  const uid = getMockUserId()
  const [state, setState] = useState<VaultState>(() => ({
    unlocked: new Set(uid ? getUnlockedCosmetics(uid) : []),
    selection: uid ? getCosmeticSelection(uid) : { tower_skin: 'tower-classic', sprite_mood: 'sprite-default', xp_trail: 'trail-aurora' },
  }))

  useEffect(() => {
    if (!uid) return
    const refresh = () => {
      setState({
        unlocked: new Set(getUnlockedCosmetics(uid)),
        selection: getCosmeticSelection(uid),
      })
    }
    refresh()
    window.addEventListener('cosmetics:update', refresh)
    return () => window.removeEventListener('cosmetics:update', refresh)
  }, [uid])

  return { uid, state }
}

export function CosmeticsVault() {
  const { coins } = useProgression()
  const { uid, state } = useVaultState()
  const [category, setCategory] = useState<CosmeticCategory>('tower')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const items = useMemo(() => COSMETICS.filter((item) => item.category === category), [category])

  const handleSelectCategory = useCallback((next: CosmeticCategory) => {
    setCategory(next)
  }, [])

  const showMessage = useCallback((text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 2500)
  }, [])

  const handleEquip = useCallback(
    async (item: CosmeticItem) => {
      if (!uid) {
        showMessage('Sign in to equip cosmetics')
        return
      }
      const slot = slotForCategory[item.category]
      setBusy(true)
      try {
        setCosmeticSelection(uid, slot, item.id)
        showMessage(`${item.name} equipped`)
      } finally {
        setBusy(false)
      }
    },
    [uid, showMessage],
  )

  const handlePurchase = useCallback(
    async (item: CosmeticItem) => {
      if (!uid) {
        showMessage('Sign in to purchase cosmetics')
        return
      }
      if (state.unlocked.has(item.id)) {
        handleEquip(item)
        return
      }
      if (item.price <= 0) {
        handleEquip(item)
        return
      }
      setBusy(true)
      try {
        const res = await spendCoins(item.price)
        if (!res.success) {
          showMessage('Not enough coins yet')
          return
        }
        unlockCosmetic(uid, item.id)
        setCosmeticSelection(uid, slotForCategory[item.category], item.id)
        showMessage(`${item.name} unlocked!`)
      } finally {
        setBusy(false)
      }
    },
    [uid, state.unlocked, handleEquip, showMessage],
  )

  return (
    <Card className="relative overflow-hidden rounded-[34px] border border-white/12 bg-[linear-gradient(175deg,rgba(18,20,54,0.95),rgba(7,10,30,0.94))] shadow-[0_36px_110px_rgba(4,3,18,0.65)] backdrop-blur-2xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_62%_-8%,rgba(246,198,91,0.28),transparent_70%)]" />
      <CardHeader className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.38em] text-[#f6c65b]/75">Cosmetics vault</span>
            <CardTitle className="mt-2 text-2xl font-semibold text-white">Spend coins to shape your skyline</CardTitle>
            <p className="text-sm text-white/65">Tower skins, sprite moods, and XP trails that respond to your journey.</p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-white/8 px-4 py-2 text-sm text-white/75">
            <div className="text-[10px] uppercase tracking-[0.32em] text-white/50">Coins available</div>
            <div className="text-lg font-semibold text-white">{coins.toLocaleString()}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative z-10 space-y-6">
        <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.32em] text-white/60">
          {(Object.keys(categoryLabels) as CosmeticCategory[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectCategory(key)}
              className={cn(
                'rounded-full border border-white/15 px-4 py-2 transition hover:border-[#f6c65b]/45 hover:text-white',
                category === key ? 'bg-[#f6c65b]/20 text-white shadow-[0_14px_36px_rgba(246,198,91,0.28)]' : 'bg-white/6 text-white/70',
              )}
            >
              {categoryLabels[key]}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => {
            const unlocked = state.unlocked.has(item.id)
            const equipped = state.selection[slotForCategory[item.category]] === item.id
            return (
              <div
                key={item.id}
                className={cn(
                  'relative overflow-hidden rounded-[26px] border px-4 py-5 backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_80px_rgba(6,6,28,0.45)]',
                  rarityStyles[item.rarity],
                  equipped && 'ring-2 ring-[#f6c65b]/60',
                )}
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_-10%,rgba(255,255,255,0.18),transparent_70%)]" />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-white">
                        {item.name}
                        {equipped && <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.3em] text-white/70">Equipped</span>}
                      </div>
                      <div className="text-xs text-white/65">{item.description}</div>
                    </div>
                    <div className="text-xs uppercase tracking-[0.32em] text-white/55">{item.rarity}</div>
                  </div>
                  {item.category === 'tower' ? (
                    <div
                      className={cn(
                        'h-24 rounded-[20px] border border-white/10 bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
                        item.previewGradient ? `bg-gradient-to-br ${item.previewGradient}` : '',
                      )}
                    />
                  ) : null}
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-white/80">
                      {item.price > 0 ? `${item.price.toLocaleString()} coins` : 'Unlocked by default'}
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => handlePurchase(item)}
                      className="text-sm"
                    >
                      {unlocked ? 'Equip' : item.price > 0 ? 'Unlock' : 'Equip'}
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="rounded-[24px] border border-white/12 bg-white/6 px-4 py-3 text-xs text-white/60">
          {message ?? 'Tip: Legendary cosmetics rotate weekly. Keep streaks hot to earn more coins.'}
        </div>
      </CardContent>
    </Card>
  )
}
