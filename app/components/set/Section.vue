<template>
   <section
      class="border-t py-6 first:border-t-0 first:pt-0 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8"
      :class="danger ? 'border-rose-500/30' : 'border-slate-200 dark:border-white/10'">
      <div>
         <h2
            class="text-lg font-semibold tracking-tight"
            :class="{ 'text-rose-600 dark:text-rose-400': danger }">{{ heading }}</h2>
         <p class="mt-1 mb-4 text-sm text-slate-500 dark:text-slate-400 lg:mb-0">{{ description }}</p>
      </div>
      <div class="min-w-0">
         <slot />
      </div>
   </section>
</template>

<script setup lang="ts">
const { heading, description, danger } = defineProps<{ heading: string, description: string, danger?: boolean }>()
</script>
