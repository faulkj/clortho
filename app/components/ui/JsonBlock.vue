<template>
   <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 font-mono text-sm [&_pre]:p-3" v-html="html" />
</template>

<script lang="ts">
import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import json from '@shikijs/langs/json'
import dark from '@shikijs/themes/github-dark'
import light from '@shikijs/themes/github-light'

let highlighter: ReturnType<typeof createHighlighterCore> | undefined
</script>

<script setup lang="ts">
const
   { code } = defineProps<{ code: string }>(),
   ready = highlighter ??= createHighlighterCore({
      themes: [light, dark],
      langs: [json],
      engine: createJavaScriptRegexEngine()
   }),
   html = ref('')

watch(() => code, async value => {
   html.value = (await ready).codeToHtml(value, {
      lang: 'json',
      themes: { light: 'github-light', dark: 'github-dark' }
   })
}, { immediate: true })
</script>
