<template>
   <div class="sticky top-[56px] z-30 -mx-6 px-6 py-3 backdrop-blur-xl">
      <div class="flex flex-wrap items-center justify-between gap-3">
         <div class="flex items-baseline gap-4">
            <h1 id="sets-heading" tabindex="-1" class="text-xl font-semibold tracking-tight">{{ t('setList.heading') }}</h1>
            <UiToggles v-model="filter" :label="t('setList.filterLabel')" :options="filters" />
         </div>
         <button
            :aria-expanded="creating" aria-controls="new-set-panel" :title="t('setList.newTitle')"
            class="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-700 px-4 py-2 text-sm
               text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:from-indigo-800 hover:to-violet-800"
            @click="creating = !creating">
            <Icon name="lucide:plus" aria-hidden="true" /> {{ t('setList.newSubmit') }}
         </button>
      </div>
      <Transition name="slide-y">
         <div v-if="creating" id="new-set-panel" class="grid" @keydown.esc="creating = false">
            <div class="min-h-0 mt-3 rounded-lg border border-slate-200 p-4 dark:border-white/10">
               <form class="flex items-start gap-2" @submit.prevent="create">
                  <UiNameInput v-model="newName" v-model:available="free" :placeholder="t('setList.newPlaceholder')" :label="t('rename.newName')" class="w-64" />
                  <button
                     :disabled="!free" :title="t(free ? 'setList.newTitle' : 'setList.newDisabledTitle')"
                     class="rounded-xl bg-indigo-700 px-4 py-2 text-sm text-white transition-colors duration-200
                        hover:bg-indigo-800 disabled:opacity-50">
                     {{ t('setList.newSubmit') }}
                  </button>
               </form>
               <p class="mt-3 text-sm text-slate-500 dark:text-slate-400">{{ t('setList.newHint') }}</p>
            </div>
         </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const filter = defineModel<string>({ required: true })

const
   { t } = useMsg(),
   creating = ref(false),
   newName = ref(''),
   free = ref(false),
   filters = computed((): ToggleOption[] => [
      { value: 'mine', text: t('setList.mine'), title: t('setList.mineTitle') },
      { value: 'all', text: t('setList.all'), title: t('setList.allTitle') }
   ]),

   create = () => free.value && navigateTo(`/admin/${newName.value.trim().toLowerCase()}`)
</script>