<template>
   <div v-if="ready && detail">
      <SettingsSection :heading="t('setPage.generalHeading')" :description="t('setPage.generalBody')">
         <RenameSet :set-name="setName" />
      </SettingsSection>
      <SettingsSection :heading="t('setPage.ownerHeading')" :description="t('setPage.ownerBody')">
         <div class="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <a
               v-if="detail.owner?.email" :href="`mailto:${detail.owner.email}`"
               :title="t('owner.emailTitle', { email: detail.owner.email })"
               class="underline decoration-dotted underline-offset-2 hover:text-indigo-600 dark:hover:text-indigo-400">
               {{ detail.owner.name }}</a>
            <span v-else>{{ detail.owner?.name ?? t('common.none') }}</span>
            <TransferOwner
               :set-name="setName" :owner="detail.owner" :admins="detail.admins" :keys="detail.keys"
               @saved="refresh()" />
         </div>
      </SettingsSection>
      <SettingsSection :heading="t('setPage.adminsHeading')" :description="t('setPage.adminsBody')">
         <SetMembers
            :set-name="setName" :owner="detail.owner" :admins="detail.admins"
            :can-manage="detail.canManage" :keys="detail.keys" @saved="refresh()" />
      </SettingsSection>
      <SettingsSection :heading="t('setPage.tokensHeading')" :description="t('setPage.tokensBody')">
         <ApiTokens :endpoint="`/api/admin/sets/${setName}/tokens`" />
      </SettingsSection>
      <SettingsSection danger :heading="t('setPage.dangerHeading')" :description="t('setPage.dangerBody')">
         <DeleteSet :set-name="setName" />
      </SettingsSection>
   </div>
</template>

<script setup lang="ts">
definePageMeta({
   scrollToTop: (to, from) => to.params.set !== from.params.set,
   pageTransition: { name: 'fade', mode: 'out-in' }
})

const
   { setName, detail, exists, collision, canManage, refresh } = inject<SetContext>('setDetail')!,
   { t } = useMsg(),
   ready = computed(() => !!detail.value && exists.value && !collision.value && canManage.value)

watchEffect(() => {
   (collision.value || (detail.value && (!canManage.value || !exists.value))) &&
      navigateTo(`/admin/${setName}`, { replace: true })
})
</script>
