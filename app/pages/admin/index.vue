<template>
   <section class="space-y-8">
      <div class="-mb-6 after:block after:h-6">
         <SetHeader v-model="filter" />
         <Transition name="fade">
         <p v-if="error" role="alert" class="mt-4 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
         </Transition>
         <TransitionGroup v-if="!error" name="list" tag="ul" class="relative mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <li v-for="s in shown" :key="s.setName">
               <SetCard :set="s" :data-set="s.setName" />
            </li>
            <li
               v-if="!shown.length && !pending" key="empty"
               class="col-span-full py-6 text-center text-sm text-slate-500 dark:text-slate-400">
               {{ t(sets.length ? 'setList.mineEmpty' : 'setList.empty') }}
            </li>
         </TransitionGroup>
         <button
            v-if="cursor" :disabled="pending"
            class="mt-4 rounded-xl border border-slate-300 px-4 py-2 text-sm transition-all duration-200
               hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
            :aria-busy="pending" @click="loadMore">
            {{ t('setList.loadMore') }}
         </button>
         <p role="status" class="sr-only">{{ announce }}</p>
      </div>
   </section>
</template>

<script setup lang="ts">
const
   sets = ref<SetSummary[]>([]),
   cursor = ref<string | null>(null),
   pending = ref(false),
   error = ref(''),
   announce = ref(''),
   { t } = useMsg(),
   me = useState<MeResponse>('admin-me'),
   { session } = useUserSession(),
   filter = ref('mine'),
   shown = computed(() =>
      (filter.value === 'mine' ? sets.value.filter(s => s.mine) : [...sets.value])
         .sort((a, b) => a.setName.localeCompare(b.setName))),

   load = async (token?: string) => {
      pending.value = true
      error.value = ''
      try {
         const page = await adminFetch<SetListResponse>(
            `/api/admin/sets${token ? `?cursor=${encodeURIComponent(token)}` : ''}`)
         sets.value = token ? [...sets.value, ...page.sets] : page.sets
         cursor.value = page.continuationToken
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         pending.value = false
      }
   },

   loadMore = async () => {
      const
         seen = new Set(sets.value.map(s => s.setName)),
         before = sets.value.length
      if (!cursor.value) return
      announce.value = ''
      await load(cursor.value)
      error.value || (announce.value = t('setList.loaded', { count: sets.value.length - before }))
      if (cursor.value || error.value) return
      await nextTick()
      const target = [...document.querySelectorAll<HTMLElement>('a[data-set]')]
         .find(a => !seen.has(a.dataset.set ?? '')) ?? document.getElementById('sets-heading')
      target?.focus()
   }

onMounted(() => {
   const
      expiresAt = session.value?.expiresAt,
      key = 'clortho:set-filter'
   filter.value = me.value?.sysadmin ? 'all' : 'mine'
   load()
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
</script>
