import type { H3Event } from 'h3'

const
   MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']),
   CSP = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "frame-ancestors 'none'"
   ].join('; '),

   isJson = (event: H3Event) =>
      getHeader(event, 'content-type')?.split(';')[0]?.trim().toLowerCase() === 'application/json'

export default defineEventHandler(async event => {
   const path = event.path.split('?')[0]!
   if (path !== '/api/_auth/session' && !path.startsWith('/admin') && !path.startsWith('/api/admin')) return
   const url = getRequestURL(event, { xForwardedHost: false, xForwardedProto: false })
   if (path === '/api/_auth/session') {
      setHeader(event, 'cache-control', 'no-store')
      if (['GET', 'HEAD'].includes(event.method)) return
      if (getHeader(event, 'origin') !== authOrigin(url))
         return (authFail(event, 'bad-origin', { origin: getHeader(event, 'origin') ?? null }),
            problem(event, 403, 'bad-origin', msg('errors.badOrigin')))
      if (!isJson(event)) return problem(event, 415, 'bad-content-type', msg('errors.jsonRequired'))
      return
   }
   setHeader(event, 'cache-control', 'no-store')
   setHeader(event, 'x-frame-options', 'DENY')
   import.meta.dev || setHeader(event, 'content-security-policy', CSP)
   setHeader(event, 'strict-transport-security', 'max-age=31536000')

   const isApi = path.startsWith('/api/admin')
   if (isApi) {
      const
         authKey = 'bearer:' + (getRequestIP(event, { xForwardedFor: false }) ?? 'unknown'),
         auth = await findTokenPrincipal(event)
      if (auth === null) {
         const wait = rateLimit(authKey, 20, 60_000)
         return wait > 0
            ? (authFail(event, 'rate-limited', { ip: authKey }),
               setHeader(event, 'Retry-After', Math.ceil(wait / 1000)),
               problem(event, 429, 'too-many-requests', msg('errors.tooMany')))
            : (authFail(event, 'bad-token'), problem(event, 401, 'bad-token', msg('errors.badToken')))
      }
      if (auth) {
         const
            { principal, tokenScope, token } = auth,
            denied = await checkTokenCreator(event, auth)
         if (denied) return denied
         if (tokenScope.kind === 'set' && !setTokenAllows(event.method, path, tokenScope.set))
            return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
         Object.assign(event.context, { principal, tokenScope, token })
         return MUTATING.has(event.method) && !isJson(event)
            ? problem(event, 415, 'bad-content-type', msg('errors.jsonRequired'))
            : undefined
      }
   }

   const
      config = authConfig(url),
      session = await getUserSession(event),
      user = sessionPrincipal(session, config),
      now = Date.now()
   if (!user)
      return isApi
         ? (authFail(event, 'unauthorized'), problem(event, 401, 'unauthorized', msg('errors.unauthorized')))
         : sendRedirect(event, '/auth/login')
   if (idleExpired(session.lastSeen, now, idleMinutes())) {
      authFail(event, 'session-idle', { email: user.email })
      await clearUserSession(event)
      return isApi
         ? problem(event, 401, 'session-idle', msg('errors.sessionIdle'))
         : sendRedirect(event, '/auth/login')
   }
   if (!isAdmin(user))
      return (authFail(event, 'forbidden', { email: user.email }),
         problem(event, 403, 'forbidden', msg('errors.policyDenied')))
   await touchSession(event, config, session, now)
   event.context.principal = user

   if (!isApi || !MUTATING.has(event.method)) return

   if (getHeader(event, 'origin') !== authOrigin(url))
      return (authFail(event, 'bad-origin', { origin: getHeader(event, 'origin') ?? null }),
         problem(event, 403, 'bad-origin', msg('errors.badOrigin')))

   if (!isJson(event)) return problem(event, 415, 'bad-content-type', msg('errors.jsonRequired'))
})
