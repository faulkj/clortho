export default defineNitroPlugin(() => {
   const
      { errors, warnings } = checkConfig(),
      storage = process.env.STORAGE_DRIVER ?? (process.env.COSMOS_ENDPOINT ? 'cosmos' : 'sqlite')

   process.env.MESSAGES_FILE && messages()
   warnings.forEach(({ var: name, msg }) => log.warn(msg, { var: name }))
   errors.forEach(({ var: name, msg }) => log.error(msg, { var: name }))
   if (errors.length && process.env.NODE_ENV === 'production') return process.exit(1)
   errors.length || log.info('config ok', { provider: process.env.AUTH_PROVIDER ?? 'microsoft', storage })
   readLive('__health__').catch((e: Error) => log.warn('storage unreachable at boot', { storage, error: e.message }))
})
