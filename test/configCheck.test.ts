import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const
   SECRET = 'x'.repeat(32),

   run = async (env: Record<string, string | undefined>) => {
      vi.resetModules()
      Object.entries(env).forEach(([k, v]) => vi.stubEnv(k, v))
      const
         auth = await import('~~/server/utils/authConfig'),
         policy = await import('~~/server/utils/authPolicy')
      vi.stubGlobal('authProvider', auth.authProvider)
      vi.stubGlobal('authConfig', auth.authConfig)
      vi.stubGlobal('adminPolicy', policy.adminPolicy)
      vi.stubGlobal('sysadminPolicy', policy.sysadminPolicy)
      vi.stubGlobal('tokenMaxDays', (await import('~~/server/utils/tokenInput')).tokenMaxDays)
      vi.stubGlobal('parseIdleMinutes', (await import('~~/server/utils/sessionIdle')).parseIdleMinutes)
      return (await import('~~/server/utils/configCheck')).checkConfig()
   },

   vars = (result: { var: string }[]) => result.map(p => p.var)

beforeEach(() => {
   vi.stubGlobal('msg', (key: string) => key)
   vi.stubGlobal('log', { warn: vi.fn() })
   vi.stubEnv('AUTH_PROVIDER', 'microsoft')
   vi.stubEnv('MICROSOFT_CLIENT_ID', 'client')
   vi.stubEnv('MICROSOFT_CLIENT_SECRET', 'secret')
   vi.stubEnv('MICROSOFT_TENANT_ID', '00000000-0000-0000-0000-000000000000')
   vi.stubEnv('ADMIN_GROUPS', 'group')
   vi.stubEnv('NUXT_APP_SECRET', SECRET)
   vi.stubEnv('LOG_LEVEL', 'info')
   vi.stubEnv('TOKEN_MAX_DAYS', '')
   vi.stubEnv('COSMOS_ENDPOINT', '')
})

afterEach(() => (vi.unstubAllEnvs(), vi.unstubAllGlobals()))

describe('checkConfig', () => {
   it('passes a valid minimal microsoft config', async () => {
      expect(await run({})).toEqual({ errors: [], warnings: [] })
   })

   it('fails on a missing session secret', async () => {
      expect(vars((await run({ NUXT_APP_SECRET: '' })).errors)).toEqual(['NUXT_APP_SECRET'])
   })

   it('fails when every allowlist is empty', async () => {
      expect(vars((await run({ ADMIN_GROUPS: '' })).errors)).toEqual(['ADMIN_*'])
   })

   it('warns on an invalid LOG_LEVEL', async () => {
      const { errors, warnings } = await run({ LOG_LEVEL: 'loud' })
      expect([errors, vars(warnings)]).toEqual([[], ['LOG_LEVEL']])
   })
})
