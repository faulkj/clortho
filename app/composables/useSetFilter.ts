/** Remembers the set list filter for this tab and sign-in. */
export const useSetFilter = () => {
   const
      sysadmin = useState<boolean>('sysadmin'),
      expiresAt = useUserSession().session.value?.expiresAt,
      filter = ref('mine'),
      key = 'clortho:set-filter'

   onMounted(() => {
      filter.value = sysadmin.value ? 'all' : 'mine'
      if (!expiresAt) return
      try {
         const saved = sessionStorage.getItem(key)
         if (saved === `${expiresAt}:mine`) filter.value = 'mine'
         if (saved === `${expiresAt}:all`) filter.value = 'all'
      } catch { return }

      watch(filter, value => {
         try { sessionStorage.setItem(key, `${expiresAt}:${value}`) } catch {}
      })
   })

   return filter
}