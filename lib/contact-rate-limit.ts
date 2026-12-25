const WINDOW_MS = 60_000
const MAX_REQUESTS = 5

const hits = new Map<string, number[]>()

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number }

// In-memory sliding window. One Node process (the Docker server) shares this map.
// A sixth POST from the same IP inside the window is rejected and not recorded,
// so the limit stays at 5 accepted attempts per rolling minute.
export function consumeContactRateLimit(ip: string, now = Date.now()): RateLimitResult {
  const windowStart = now - WINDOW_MS
  const recent = (hits.get(ip) ?? []).filter((timestamp) => timestamp > windowStart)

  if (recent.length >= MAX_REQUESTS) {
    hits.set(ip, recent)
    prune(windowStart)
    const retryAfterSeconds = Math.max(1, Math.ceil((recent[0] + WINDOW_MS - now) / 1000))
    return { allowed: false, retryAfterSeconds }
  }

  recent.push(now)
  hits.set(ip, recent)
  prune(windowStart)
  return { allowed: true }
}

export function resetContactRateLimit(): void {
  hits.clear()
}

function prune(windowStart: number): void {
  if (hits.size < 2000) return
  for (const [ip, timestamps] of hits) {
    const recent = timestamps.filter((timestamp) => timestamp > windowStart)
    if (recent.length === 0) hits.delete(ip)
    else hits.set(ip, recent)
  }
}
