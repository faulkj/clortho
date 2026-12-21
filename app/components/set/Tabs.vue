<template>
   <nav :aria-label="t('setPage.tabsLabel')" class="mt-8 flex gap-1 border-b border-slate-200 dark:border-white/10 mb-3">
      <NuxtLink
         v-for="tab in tabs" :key="tab.to" :to="tab.to" :aria-current="route.path === tab.to ? 'page' : undefined"
         class="-mb-px border-b-2 px-3 py-2 text-sm transition-colors duration-200"
         :class="route.path === tab.to
            ? 'border-indigo-600 font-medium text-slate-900 dark:border-indigo-400 dark:text-white'
            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400'">
         {{ t(tab.label) }}
      </NuxtLink>
   </nav>
</template>

<script setup lang="ts">
const
   { setName, full } = defineProps<{ setName: string, full: boolean }>(),
   route = useRoute(),
   { t } = useMsg(),
   base = computed(() => `/admin/${encodeURIComponent(setName)}`),
   tabs = computed(() => [
      { to: base.value, label: 'setPage.tabKeys' as const },
      ...full
         ? [
            { to: `${base.value}/activity`, label: 'setPage.tabActivity' as const },
            { to: `${base.value}/settings`, label: 'setPage.tabSettings' as const }
         ]
         : []
   ])
</script>
