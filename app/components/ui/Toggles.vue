<template>
   <div role="group" :aria-label="label" class="flex gap-1 text-xs">
      <button
         v-for="o in options" :key="o.value" :aria-pressed="model === o.value" :title="o.title"
         class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors duration-200"
         :class="model === o.value
            ? 'bg-indigo-600/10 font-medium text-indigo-600 ring-1 ring-indigo-500/30 dark:text-indigo-400'
            : 'text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400'"
         @click="model = o.value">
         <Icon v-if="o.icon" :name="o.icon" aria-hidden="true" />
         {{ o.text }}
      </button>
   </div>
</template>

<script setup lang="ts">
const model = defineModel<string>({ required: true })

const { label, options } = defineProps<{ label: string, options: ToggleOption[] }>()
</script>
