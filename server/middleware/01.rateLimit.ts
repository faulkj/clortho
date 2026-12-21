export default defineEventHandler(event => {
   if (!event.path.startsWith('/auth/')) return
   const wait = rateLimit(getRequestIP(event, { xForwardedFor: false }) ?? 'unknown', 10, 60_000)
   if (wait <= 0) return
   setHeader(event, 'Retry-After', Math.ceil(wait / 1000))
   return problem(event, 429, 'too-many-requests', msg('errors.tooMany'))
})
