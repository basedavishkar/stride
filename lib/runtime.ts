export function isMockMode(): boolean {
  const flag = process.env.NEXT_PUBLIC_USE_MOCK
  if (flag && (flag === '1' || flag.toLowerCase() === 'true')) return true
  // If no Supabase URL configured in dev, default to mock
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NODE_ENV !== 'production') return true
  return false
}
