<template>
   <form class="flex flex-wrap items-start gap-3" :aria-label="t('rename.label')" @submit.prevent="run">
      <UiNameInput
         v-model="to" v-model:available="free" :current="setName" :label="t('rename.newName')"
         :hint="t('rename.hint')" class="w-72" />
      <button
         :disabled="busy || !free" :aria-busy="busy" :title="t('rename.submitTitle')"
         class="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-700 px-3 py-1.5
            text-sm text-white transition-all duration-200 hover:from-indigo-800 hover:to-violet-800 disabled:opacity-50">
         <Icon name="lucide:pencil" aria-hidden="true" />
         {{ t(busy ? 'rename.busy' : 'rename.submit') }}
      </button>
      <Transition name="fade">
      <p v-if="error" role="alert" class="basis-full text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      </Transition>
   </form>
</template>

<script setup lang="ts">
const
   { setName } = defineProps<{ setName: string }>(),
   to = ref(setName),
   free = ref(false),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   run = async () => {
      if (!free.value) return
      busy.value = true
      error.value = ''
      try {
         const { setName: renamed } = await adminFetch<{ setName: string }>(
            `/api/admin/sets/${setName}/rename`, { method: 'POST', body: { to: to.value.trim().toLowerCase() } })
         toast(t('rename.renamed', { name: renamed }), 'success')
         await navigateTo(`/admin/${renamed}/settings`)
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
