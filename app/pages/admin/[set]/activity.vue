<template>
   <SetActivity v-if="ready" :set-name="setName" />
</template>

<script setup lang="ts">
definePageMeta({
   scrollToTop: (to, from) => to.params.set !== from.params.set,
   pageTransition: { name: 'fade', mode: 'out-in' }
})

const
   { setName, detail, exists, collision, canManage } = inject<SetContext>('setDetail')!,
   ready = computed(() => !!detail.value && exists.value && !collision.value && canManage.value)

watchEffect(() => {
   (collision.value || (detail.value && (!canManage.value || !exists.value))) &&
      navigateTo(`/admin/${setName}`, { replace: true })
})
</script>
