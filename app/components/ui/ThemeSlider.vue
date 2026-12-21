<template>
   <fieldset class="relative grid grid-cols-3 rounded-full bg-slate-100 p-1 text-xs dark:bg-white/5">
      <legend class="sr-only">{{ t('theme.legend') }}</legend>
      <span
         v-if="mounted" aria-hidden="true"
         class="absolute inset-y-1 w-1/3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 shadow-sm transition-transform duration-200"
         :style="{ transform: `translateX(${index * 100}%)` }" />
      <label
         v-for="(opt, i) in options" :key="opt"
         class="relative z-10 flex cursor-pointer items-center justify-center gap-1 rounded-full py-1 transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-400"
         :class="mounted && i === index ? 'text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'"
         :title="t('theme.use', { theme: t(`theme.${opt}`) })">
         <input
            v-model="colorMode.preference" type="radio" :name="groupName" :value="opt"
            class="sr-only">
         <Icon :name="icons[opt]" class="size-3.5 shrink-0" aria-hidden="true" />
         {{ t(`theme.${opt}`) }}
      </label>
   </fieldset>
</template>

<script setup lang="ts">
const
   colorMode = useColorMode(),
   { t } = useMsg(),
   icons = { system: 'lucide:monitor', light: 'lucide:sun', dark: 'lucide:moon' },
   options = Object.keys(icons) as (keyof typeof icons)[],
   mounted = ref(false),
   groupName = useId(),
   index = computed(() => Math.max(0, (options as readonly string[]).indexOf(colorMode.preference)))

onMounted(() => { mounted.value = true })
</script>
