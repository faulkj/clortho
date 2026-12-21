import { afterEach, describe, expect, it, vi } from 'vitest'

const
   event = { context: { requestId: 'r1' }, path: '/api/admin/x?y=1', method: 'POST' } as any,

   load = async () => {
      const warn = vi.fn()
      vi.resetModules()
      vi.stubGlobal('log', { warn })
      return { warn, authFail: (await import('~~/server/utils/authFail')).authFail }
   }

afterEach(() => vi.unstubAllGlobals())

describe('authFail', () => {
   it('logs a structured auth warning with a query-stripped path', async () => {
      const { warn, authFail } = await load()
      authFail(event, 'bad token')
      expect(warn).toHaveBeenCalledOnce()
      expect(warn).toHaveBeenCalledWith('auth failed', {
         kind: 'auth',
         requestId: 'r1',
         path: '/api/admin/x',
         method: 'POST',
         reason: 'bad token'
      })
   })

   it('merges extra fields into the entry', async () => {
      const { warn, authFail } = await load()
      authFail(event, 'forbidden', { user: 'alice', set: 's1' })
      expect(warn.mock.calls[0]![1]).toMatchObject({ reason: 'forbidden', user: 'alice', set: 's1' })
   })
})
