<template>
   <section>
      <div class="mb-3 flex items-center gap-3 text-sm" @keydown.esc="confirming && stay()">
         <button
            ref="back"
            class="inline-flex items-center gap-1 text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400"
            :title="t('setPage.backTitle')" @click="exists ? navigateTo('/admin') : confirming = true">
            <Icon name="lucide:arrow-left" aria-hidden="true" /> {{ t('setPage.back') }}
         </button>
         <Transition name="fade">
         <span v-if="confirming" role="alert" class="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            {{ t('setPage.unsaved') }}
            <button class="rounded-lg bg-rose-700 px-2 py-0.5 text-xs text-white hover:bg-rose-800" :title="t('setPage.leaveTitle')" @click="navigateTo('/admin')">{{ t('setPage.leave') }}</button>
            <button class="rounded-lg border border-slate-300 px-2 py-0.5 text-xs dark:border-white/10" :title="t('setPage.stayTitle')" @click="stay">{{ t('setPage.stay') }}</button>
         </span>
         </Transition>
      </div>
      <h1 class="mb-4 truncate font-mono text-3xl font-semibold tracking-tight text-indigo-600 dark:text-indigo-400">{{ setName }}</h1>
      <SetDescription
         v-if="detail" :key="String(exists)" v-model="description" :set-name="setName" :exists="exists"
         :editable="!exists || canManage" class="mt-3" />
      <Transition name="fade">
      <p v-if="!exists" class="mt-2 text-xs text-slate-500 dark:text-slate-400">
         {{ t('setPage.newHint') }}
      </p>
      </Transition>
      <SetJwks v-if="exists && !collision" :set-name="setName" :version="detail" class="mt-5" />
      <Transition name="fade">
      <p v-if="error" role="alert" class="mt-4 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      </Transition>
      <article id="set-tabs">
         <SetTabs :set-name="setName" :full="exists && !collision && canManage" />
         <NuxtPage />
      </article>
   </section>
</template>

<script setup lang="ts">
const
   setName = String(useRouter().currentRoute.value.params.set),
   detail = ref<SetDetailResponse>(),
   exists = ref(true),
   collision = ref(false),
   error = ref(''),
   description = ref(''),
   confirming = ref(false),
   retireTimer = ref<ReturnType<typeof setTimeout>>(),
   back = useTemplateRef<HTMLButtonElement>('back'),
   { t } = useMsg(),
   { toast } = useToast(),
   stay = () => (confirming.value = false, back.value?.focus()),
   canManage = computed(() => detail.value?.canManage ?? false),

   refresh = async (background?: boolean) => {
      error.value = ''
      collision.value = false
      try {
         detail.value = await adminFetch<SetDetailResponse>(`/api/admin/sets/${setName}`, { background })
         exists.value = true
      } catch (e) {
         const { message, cause } = e as Error
         collision.value = cause === 'urn:jwks:error:name-collision'
         if (cause !== 'urn:jwks:error:unknown-set') return void (error.value = message)
         detail.value = { setName, description: '', keys: [], owner: null, admins: [], canManage: true }
         exists.value = false
      }
   }

provide<SetContext>('setDetail', { setName, detail, exists, collision, refresh, description, canManage })

watch(() => !!detail.value && exists.value, loaded => loaded && (description.value = detail.value!.description), { flush: 'sync' })
watch(detail, d => {
   clearTimeout(retireTimer.value)
   const next = Math.min(...(d?.keys ?? []).map(k => k.retireAt ? new Date(k.retireAt).getTime() : Infinity))
   next > Date.now() && Number.isFinite(next) &&
      (retireTimer.value = setTimeout(async () => (await refresh(true), Date.now() >= next && toast(t('keys.retiredNow'), 'info')), Math.min(next - Date.now() + 1000, 2 ** 31 - 1)))
})
onMounted(() => refresh())
onUnmounted(() => clearTimeout(retireTimer.value))
</script>
