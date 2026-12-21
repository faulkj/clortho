import type { H3Event } from 'h3'
import type { RequestEvent } from 'nuxt/server'

/** Emits a structured warn entry for a failed authentication or authorization attempt. */
export const authFail = (event: H3Event | RequestEvent, reason: string, fields?: Record<string, unknown>) =>
   log.warn('auth failed', {
      kind: 'auth',
      requestId: event.context.requestId,
      path: 'path' in event ? event.path.split('?')[0] : event.url.pathname,
      method: 'method' in event ? event.method : event.req.method,
      reason,
      ...fields
   })
