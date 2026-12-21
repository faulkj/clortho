<template>
   <div>
      <div class="flex flex-wrap items-center justify-between gap-3">
         <div class="flex items-baseline gap-4">
            <h2 id="keys-heading" tabindex="-1" class="text-lg font-semibold tracking-tight">{{ t('setPage.keysHeading') }}</h2>
            <Transition name="fade">
            <button
               v-if="inactiveCount" :aria-pressed="showInactive"
               class="inline-flex items-center gap-1 text-xs text-slate-500 transition-colors duration-200 hover:text-indigo-600
                  dark:text-slate-400 dark:hover:text-indigo-400"
               :title="t(showInactive ? 'setPage.hideInactiveTitle' : 'setPage.showInactiveTitle')"
               @click="showInactive = !showInactive">
               <Icon :name="showInactive ? 'lucide:eye-off' : 'lucide:eye'" aria-hidden="true" />
               {{ t(showInactive ? 'setPage.hideInactive' : 'setPage.showInactive', { count: inactiveCount }) }}
            </button>
            </Transition>
         </div>
         <div v-if="canAdd" class="flex gap-2">
            <button
               ref="importBtn" :aria-expanded="panel === 'import'" :aria-controls="panelId"
               :title="t('setPage.importButtonTitle')"
               class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm transition-colors
                  duration-200 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
               @click="toggle('import')">
               <Icon name="lucide:download" aria-hidden="true" />
               {{ t('setPage.importButton') }}
            </button>
            <button
               ref="generateBtn" :aria-expanded="panel === 'generate'" :aria-controls="panelId"
               :title="t('setPage.generateButtonTitle')"
               class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-sm text-white transition-colors
                  duration-200 hover:bg-indigo-800"
               @click="toggle('generate')">
               <Icon name="lucide:key-round" aria-hidden="true" />
               {{ t('setPage.generateButton') }}
            </button>
         </div>
      </div>
      <Transition name="slide-y" mode="out-in">
      <div v-if="panel && canAdd" :id="panelId" :key="panel" class="grid">
         <div class="min-h-0 mt-3 rounded-lg border border-slate-200 p-4 dark:border-white/10">
            <GenerateKey
               v-if="panel === 'generate'" :set-name="setName" :description="exists ? undefined : description"
               @done="generated" @cancel="close" />
            <ImportKeys v-else :set-name="setName" @done="refresh()" @cancel="close" />
         </div>
      </div>
      </Transition>
      <Transition name="pop">
      <PrivateReveal v-if="reveal" :result="reveal" class="mt-3" @dismiss="reveal = undefined" />
      </Transition>
   </div>
</template>

<script setup lang="ts">
const showInactive = defineModel<boolean>('showInactive', { required: true })

const
   { inactiveCount } = defineProps<{ inactiveCount: number }>(),
   { setName, exists, collision, description, canManage, refresh } = inject<SetContext>('setDetail')!,
   { t } = useMsg(),
   panelId = useId(),
   panel = ref<'generate' | 'import'>(),
   reveal = ref<GenerateResponse>(),
   buttons = {
      generate: useTemplateRef<HTMLButtonElement>('generateBtn'),
      import: useTemplateRef<HTMLButtonElement>('importBtn')
   },
   canAdd = computed(() => !collision.value && (!exists.value || canManage.value)),
   toggle = (p: 'generate' | 'import') => { panel.value = panel.value === p ? undefined : p },
   close = () => {
      const from = panel.value
      panel.value = undefined
      from && buttons[from].value?.focus()
   },
   generated = (res?: GenerateResponse) => {
      res && (reveal.value = res, panel.value = undefined)
      refresh()
   }

watch(exists, e => { e || (panel.value = 'generate') }, { immediate: true })
</script>
