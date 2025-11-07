"use client"

import { useEffect } from 'react'
import { initBadges } from '@/lib/badges/manager'
import { BadgeUnlockModal } from './BadgeUnlockModal'

export function BadgesInit() {
  useEffect(() => {
    initBadges()
  }, [])
  return <BadgeUnlockModal />
}
