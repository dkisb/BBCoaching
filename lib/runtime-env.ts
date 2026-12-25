// Bracket access so Next does not inline the value at `next build`.
// Docker on the VPS injects these from .env when the container starts.
export function runtimeEnv(name: string): string | undefined {
  const value = process.env[name]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function turnstileSiteKey(): string {
  return runtimeEnv('TURNSTILE_SITE_KEY') || runtimeEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY') || ''
}
