export default defineNuxtRouteMiddleware(async to => {
   if (!to.path.startsWith('/admin') || import.meta.server) return
   if (!useUserSession().loggedIn.value) return navigateTo('/auth/login', { external: true })
   try {
      const sysadmin = useState<boolean>('sysadmin')
      sysadmin.value = (await $fetch<MeResponse>('/api/admin/me')).sysadmin
   } catch (error) {
      const status = (error as { statusCode?: number }).statusCode
      if (status === 401) return navigateTo('/auth/login', { external: true })
      throw createError({ statusCode: status ?? 503, statusMessage: useMsg().t('auth.adminUnavailable') })
   }
})
