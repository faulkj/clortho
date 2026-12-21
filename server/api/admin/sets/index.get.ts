export default defineEventHandler(async event => {
   const { cursor } = getQuery(event)
   try {
      const { sets, continuationToken } = await listSets(typeof cursor === 'string' ? cursor : undefined)
      return {
         sets: Map.groupBy(sets, s => s.setName).values().map(([s, ...rest]) => ({
            setName: s!.setName,
            description: s!.description ?? '',
            keyCount: s!.keys.length,
            collision: rest.length > 0,
            mine: canManageSet(event.context.principal!, s!)
         })).toArray(),
         continuationToken: continuationToken ?? null
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})
