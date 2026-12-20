<template>
   <div class="space-y-4">
      <ApiTokenForm :endpoint @created="created" />
      <p v-if="error" role="alert" class="text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      <ApiTokenList v-else :tokens @revoke="revoke" />
   </div>
</template>

<script setup lang="ts">
const
   { endpoint } = defineProps<{ endpoint: string }>(),
   tokens = ref<ApiTokenView[]>([]),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   load = async () => {
      error.value = ''
      try {
         tokens.value = (await adminFetch<{ tokens: ApiTokenView[] }>(endpoint)).tokens
      } catch (e) {
         error.value = (e as Error).message
      }
   },

   created = (name: string) => (toast(t('tokens.createdToast', { name }), 'success'), load()),

   revoke = async (id: string) => {
      try {
         await adminFetch(`${endpoint}/${id}`, { method: 'DELETE' })
         toast(t('tokens.revokedToast'), 'success')
         await load()
      } catch (e) {
         toast((e as Error).message, 'error')
      }
   }

onMounted(load)
</script>
