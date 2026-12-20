import { describe, expect, it } from 'vitest'
import { idleExpired, parseIdleMinutes } from '~~/server/utils/sessionIdle'

const now = Date.parse('2026-01-01T12:00:00Z')

describe('idleExpired', () => {
   it('expires only past the idle window', () => {
      expect(idleExpired(now - 30 * 60_000, now, 30)).toBe(false)
      expect(idleExpired(now - 30 * 60_000 - 1, now, 30)).toBe(true)
   })

   it('treats a missing lastSeen as expired', () => expect(idleExpired(undefined, now, 30)).toBe(true))

   it('never expires when disabled', () => expect(idleExpired(undefined, now, 0)).toBe(false))
})

describe('parseIdleMinutes', () => {
   it('defaults, accepts whole numbers, rejects junk', () => {
      expect(parseIdleMinutes(undefined)).toBe(30)
      expect(parseIdleMinutes('0')).toBe(0)
      expect(parseIdleMinutes('15')).toBe(15)
      expect(parseIdleMinutes('-1')).toBeNull()
      expect(parseIdleMinutes('abc')).toBeNull()
   })
})
