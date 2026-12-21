<template>
   <div class="space-y-4">
      <ApiTokenForm :endpoint :max-days @created="created" />
      <Transition name="fade" mode="out-in">
      <p v-if="error" role="alert" class="text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      <ApiTokenList v-else :tokens @revoke="revoke" />
      </Transition>
   </div>
</template>

<script setup lang="ts">
const
   { endpoint } = defineProps<{ endpoint: string }>(),
   tokens = ref<ApiTokenView[]>([]),
   maxDays = ref<number | null>(null),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   load = async () => {
      error.value = ''
      try {
         const res = await adminFetch<ApiTokensResponse>(endpoint)
         tokens.value = res.tokens
         maxDays.value = res.maxDays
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
