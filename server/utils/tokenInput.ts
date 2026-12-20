import type { H3Event } from 'h3'

/** Reads and validates a `{ name, expiresAt? }` token body; returns the clean input or a problem body to return. */
export const readTokenInput = async (event: H3Event): Promise<{ name: string, expiresAt?: string } | ProblemDetail> => {
   const
      body = await readBody<{ name?: unknown, expiresAt?: unknown }>(event).catch(() => undefined),
      name = typeof body?.name === 'string' ? body.name.trim() : '',
      raw = body?.expiresAt,
      missing = raw === undefined || raw === null,
      time = typeof raw === 'string' && ISO_RE.test(raw) ? Date.parse(raw) : NaN,
      max = tokenMaxDays()
   if (!name || name.length > MAX_NAME)
      return problem(event, 400, 'invalid-token-name', msg('tokens.nameInvalid', { max: MAX_NAME }))
   if (!missing && Number.isNaN(time)) return problem(event, 400, 'invalid-expires-at', msg('tokens.expiresInvalid'))
   if (!missing && time <= Date.now()) return problem(event, 400, 'invalid-expires-at', msg('tokens.expiresPast'))
   if (exceedsMaxDays(missing ? undefined : time, max, Date.now()))
      return problem(event, 400, 'token-lifetime', msg('tokens.maxLifetime', { days: max ?? 0 }))
   return missing ? { name } : { name, expiresAt: new Date(time).toISOString() }
}

/** Max token lifetime in days from TOKEN_MAX_DAYS, or null for no cap. Warns once on an invalid value. */
export const tokenMaxDays = () => cached === undefined ? (cached = parseMaxDays(process.env.TOKEN_MAX_DAYS)) : cached

/** True when an expiry (epoch ms, undefined = never) breaks a `maxDays` cap measured from `now`. */
export const exceedsMaxDays = (time: number | undefined, maxDays: number | null, now: number) =>
   maxDays !== null && (time === undefined || time > now + maxDays * DAY_MS)

let cached: number | null | undefined

const
   MAX_NAME = 64,
   DAY_MS = 86_400_000,
   ISO_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/,

   parseMaxDays = (raw = '') => {
      const n = Number(raw.trim())
      if (!raw.trim() || n === 0) return null
      return Number.isInteger(n) && n > 0 ? n : (log.warn('Ignoring invalid TOKEN_MAX_DAYS', { value: raw }), null)
   }
