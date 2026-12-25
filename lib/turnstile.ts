import { runtimeEnv } from './runtime-env'

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export type TurnstileVerdict = 'skipped' | 'ok' | 'invalid' | 'error'

let warnedMissingSecret = false

// Skips verification when TURNSTILE_SECRET_KEY is unset so a deploy without
// keys still sends mail. When the secret is set, a missing or rejected token
// is invalid and must not reach Resend.
export async function verifyTurnstileToken(token: string, ip: string): Promise<TurnstileVerdict> {
  const secret = runtimeEnv('TURNSTILE_SECRET_KEY')
  if (!secret) {
    if (!warnedMissingSecret) {
      warnedMissingSecret = true
      console.warn('[contact] TURNSTILE_SECRET_KEY is unset; skipping Turnstile verification')
    }
    return 'skipped'
  }

  if (!token) return 'invalid'

  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip && ip !== 'unknown') body.set('remoteip', ip)

    const res = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    })

    if (!res.ok) {
      console.error('[contact] Turnstile siteverify failed', res.status)
      return 'error'
    }

    const data = (await res.json()) as { success?: boolean }
    return data.success === true ? 'ok' : 'invalid'
  } catch (err) {
    console.error('[contact] Turnstile siteverify error', err)
    return 'error'
  }
}

export function resetTurnstileWarning(): void {
  warnedMissingSecret = false
}
