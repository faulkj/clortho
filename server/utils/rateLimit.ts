/** Sliding-window limiter: 0 when allowed (hit recorded), else ms until the oldest hit expires. */
export const rateLimit = (key: string, limit: number, windowMs: number): number => {
   const
      now = Date.now(),
      recent = (hits.get(key) ?? []).filter(t => t > now - windowMs)
   recent.length ? hits.set(key, recent) : hits.delete(key)
   return recent.length >= limit
      ? Math.max(1, (recent[0] ?? now) + windowMs - now)
      : (hits.set(key, [...recent, now]), 0)
}

const hits = new Map<string, number[]>()
