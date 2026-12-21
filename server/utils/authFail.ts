import type { H3Event } from 'h3'

/** Emits a structured warn entry for a failed authentication or authorization attempt. */
export const authFail = (event: H3Event, reason: string, fields?: Record<string, unknown>) =>
   log.warn('auth failed', {
      kind: 'auth',
      requestId: event.context.requestId,
      path: event.path.split('?')[0],
      method: event.method,
      reason,
      ...fields
   })
