<template>
   <div>
      <KeysHeader v-model:show-inactive="showInactive" :inactive-count="inactiveCount" />
      <TransitionGroup
         name="list" tag="ul" aria-labelledby="keys-heading"
         class="relative mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-white/10 dark:border-white/10">
         <KeyCard
            v-for="k in visibleKeys" :key="k.jwk.kid" :k="k" :set-name="setName" :can-manage="canManage"
            @done="keyDone(k.jwk.kid)" />
         <li v-if="!visibleKeys.length" key="empty" class="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {{ t(detail?.keys.length ? 'setPage.noActive' : 'setPage.noKeys') }}
         </li>
      </TransitionGroup>

      <RenameSet v-if="collision" :set-name="setName" class="mt-10" />
      <DeleteSet v-if="collision" :set-name="setName" collision class="mt-6" />
   </div>
</template>

<script setup lang="ts">
definePageMeta({
   scrollToTop: (to, from) => to.params.set !== from.params.set,
   pageTransition: { name: 'fade', mode: 'out-in' }
})

const
   { setName, detail, collision, canManage, refresh } = inject<SetContext>('setDetail')!,
   showInactive = ref(false),
   { t } = useMsg(),
   live = (k: KeyView) => k.lifecycle === 'active' || k.lifecycle === 'retiring',
   visibleKeys = computed(() => (detail.value?.keys ?? []).filter(k => showInactive.value || live(k))),
   inactiveCount = computed(() => (detail.value?.keys ?? []).filter(k => !live(k)).length),
   keyDone = async (kid: string) => {
      await refresh()
      visibleKeys.value.some(k => k.jwk.kid === kid) ||
         (await nextTick(), document.getElementById('keys-heading')?.focus())
   }
</script>
