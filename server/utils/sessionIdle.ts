import type { H3Event } from 'h3'

/** Parses SESSION_IDLE_MINUTES: unset → 30, whole number ≥ 0 → itself (0 disables), else null. */
export const parseIdleMinutes = (raw?: string) => {
   const n = Number(raw?.trim() || DEFAULT_MINUTES)
   return Number.isInteger(n) && n >= 0 ? n : null
}

/** Configured admin console idle timeout in minutes; invalid values fall back to the default. */
export const idleMinutes = () => cached ??= parseIdleMinutes(process.env.SESSION_IDLE_MINUTES) ?? DEFAULT_MINUTES

/** True when a session last seen at `lastSeen` (epoch ms) has been idle longer than `minutes` at `now`. */
export const idleExpired = (lastSeen: number | undefined, now: number, minutes: number) =>
   minutes > 0 && (!Number.isFinite(lastSeen) || now - lastSeen! > minutes * 60_000)

/** Refreshes `lastSeen` unless the request is a background poll or the stamp is under a minute old. */
export const touchSession = async (event: H3Event, config: AuthConfig, session: AuthSession, now: number) => {
   if (getHeader(event, 'x-clortho-background') === '1' || now - (session.lastSeen ?? 0) < 60_000) return
   await setUserSession(event, { lastSeen: now }, {
      maxAge: Math.max(1, Math.floor(((session.expiresAt ?? now) - now) / 1000)),
      cookie: { httpOnly: true, sameSite: 'lax', secure: config.redirectURL.startsWith('https://'), path: '/' }
   })
}

let cached: number | undefined

const DEFAULT_MINUTES = 30
