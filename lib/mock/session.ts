"use client"

export function getMockUserId(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|; )mock_session=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}
