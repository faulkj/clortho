import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rateLimit } from '~~/server/utils/rateLimit'

const start = Date.parse('2026-01-01T12:00:00Z')

describe('rateLimit', () => {
   beforeEach(() => (vi.useFakeTimers(), vi.setSystemTime(start)))

   afterEach(() => vi.useRealTimers())

   it('allows up to the limit', () => {
      for (let i = 0; i < 3; i++) expect(rateLimit('allow', 3, 60_000)).toBe(0)
      expect(rateLimit('allow', 3, 60_000)).toBeGreaterThan(0)
   })

   it('returns ms until expiry and does not record rejected hits', () => {
      rateLimit('over', 2, 60_000)
      vi.setSystemTime(start + 10_000)
      rateLimit('over', 2, 60_000)
      vi.setSystemTime(start + 20_000)
      const wait = rateLimit('over', 2, 60_000)
      expect(wait).toBe(40_000)
      expect(wait).toBeLessThanOrEqual(60_000)
      vi.setSystemTime(start + 50_000)
      expect(rateLimit('over', 2, 60_000)).toBe(10_000)
      vi.setSystemTime(start + 60_000)
      expect(rateLimit('over', 2, 60_000)).toBe(0)
   })

   it('prunes hits older than the window', () => {
      for (let i = 0; i < 5; i++) rateLimit('slide', 5, 1_000)
      expect(rateLimit('slide', 5, 1_000)).toBeGreaterThan(0)
      vi.setSystemTime(start + 1_001)
      for (let i = 0; i < 5; i++) expect(rateLimit('slide', 5, 1_000)).toBe(0)
      expect(rateLimit('slide', 5, 1_000)).toBeGreaterThan(0)
   })

   it('keeps keys independent', () => {
      expect(rateLimit('a', 1, 60_000)).toBe(0)
      expect(rateLimit('a', 1, 60_000)).toBeGreaterThan(0)
      expect(rateLimit('b', 1, 60_000)).toBe(0)
   })
})
