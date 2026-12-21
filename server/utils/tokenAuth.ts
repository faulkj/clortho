import type { H3Event } from 'h3'

/** Re-checks that a bearer token's creator still has access; returns a problem when denied. */
export const checkTokenCreator = async (event: H3Event, { tokenScope, token }: TokenAuth) => {
   const creator = (token.ownerId && await latestPrincipal(token.ownerId).catch(() => undefined)) || token.principal
   if (!creator || !isAdmin(creator))
      return (
         authFail(event, 'token-creator-denied', { tokenId: token.id }),
         problem(event, 401, 'bad-token', msg('errors.badToken'))
      )
   if (tokenScope.kind === 'user') return
   const doc = await readSet(tokenScope.set).catch(() => undefined)
   return doc && canManageSet(creator, doc)
      ? undefined
      : (
         authFail(event, 'token-set-denied', { tokenId: token.id, set: tokenScope.set }),
         problem(event, 403, 'token-scope', msg('errors.tokenScope'))
      )
}
