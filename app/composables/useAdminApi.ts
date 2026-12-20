/**
 * Wraps $fetch: decodes problem+json errors into a thrown message, with the problem type as `cause`.
 * `background` marks timer-driven calls so they do not extend the idle session.
 */
export const adminFetch = async <T>(
   path: string,
   options?: Parameters<typeof $fetch>[1] & { background?: boolean }
): Promise<T> => {
   const
      { t } = useMsg(),
      { background, ...rest } = options ?? {}
   try {
      return await $fetch(path, {
         ...rest,
         headers: { 'content-type': 'application/json', ...background && { 'x-clortho-background': '1' }, ...rest.headers }
      }) as T
   } catch (e) {
      const data = (e as { data?: ProblemDetail }).data
      data?.type === 'urn:jwks:error:session-idle' && await navigateTo('/signed-out?idle=1')
      throw new Error(data?.detail ?? data?.title ?? t('errors.unknownOutcome'), { cause: data?.type })
   }
}
