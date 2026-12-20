/** Validates boot-time environment configuration without exposing secret values. */
export const checkConfig = () => {
   const
      errors: { var: string, msg: string }[] = [],
      warnings: { var: string, msg: string }[] = [],
      provider = (() => {
         try { return authProvider() } catch { errors.push({ var: 'AUTH_PROVIDER', msg: 'Unknown auth provider' }) }
      })(),
      secret = process.env.NUXT_APP_SECRET ?? '',
      cosmos = process.env.COSMOS_ENDPOINT,
      level = process.env.LOG_LEVEL,
      maxDays = process.env.TOKEN_MAX_DAYS?.trim(),
      idle = process.env.SESSION_IDLE_MINUTES,
      policies = [adminPolicy(), sysadminPolicy()]

   if (provider) try { authConfig(new URL('http://localhost'), provider) } catch {
      errors.push({ var: `${provider.toUpperCase()}_*`, msg: `Missing or invalid ${provider} provider settings` })
   }
   secret.length < 32 && errors.push({ var: 'NUXT_APP_SECRET', msg: 'Session secret missing or shorter than 32 characters' })
   policies.every(p => !p.emails.length && !p.domains.length && !p.groups.length) &&
      errors.push({ var: 'ADMIN_*', msg: 'All ADMIN_* and SYSADMIN_* allowlists are empty, nobody can sign in' })
   cosmos && !/^https?:$/.test(URL.parse(cosmos)?.protocol ?? '') &&
      errors.push({ var: 'COSMOS_ENDPOINT', msg: 'Cosmos endpoint is not a valid http(s) URL' })
   level && !['debug', 'info', 'warn', 'error'].includes(level) &&
      warnings.push({ var: 'LOG_LEVEL', msg: 'Invalid log level, using info' })
   maxDays && maxDays !== '0' && tokenMaxDays() === null &&
      warnings.push({ var: 'TOKEN_MAX_DAYS', msg: 'Invalid token lifetime, tokens are uncapped' })
   parseIdleMinutes(idle) === null &&
      warnings.push({ var: 'SESSION_IDLE_MINUTES', msg: 'Invalid idle timeout, using 30 minutes' })
   return { errors, warnings }
}
