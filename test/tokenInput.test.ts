import { afterEach, describe, expect, it, vi } from 'vitest'
import { exceedsMaxDays } from '~~/server/utils/tokenInput'

const
   now = Date.parse('2026-01-01T00:00:00Z'),
   days = (n: number) => now + n * 86_400_000,

   load = async (value: string | undefined) => {
      vi.resetModules()
      vi.stubEnv('TOKEN_MAX_DAYS', value)
      return (await import('~~/server/utils/tokenInput')).tokenMaxDays
   }

afterEach(() => (vi.unstubAllEnvs(), vi.unstubAllGlobals()))

describe('token max lifetime', () => {
   it('allows anything, including never, without a cap', () => {
      expect(exceedsMaxDays(undefined, null, now)).toBe(false)
      expect(exceedsMaxDays(days(9999), null, now)).toBe(false)
   })

   it('rejects never and expiries past the cap', () => {
      expect(exceedsMaxDays(undefined, 30, now)).toBe(true)
      expect(exceedsMaxDays(days(31), 30, now)).toBe(true)
      expect(exceedsMaxDays(days(30), 30, now)).toBe(false)
   })

   it('parses TOKEN_MAX_DAYS and warns once on invalid values', async () => {
      const warn = vi.fn()
      vi.stubGlobal('log', { warn })
      expect((await load('365'))()).toBe(365)
      expect((await load('0'))()).toBeNull()
      expect((await load(undefined))()).toBeNull()
      const bad = await load('-3')
      expect([bad(), bad()]).toEqual([null, null])
      expect(warn).toHaveBeenCalledOnce()
   })
})
