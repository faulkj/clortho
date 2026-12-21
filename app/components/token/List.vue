<template>
   <p v-if="!tokens.length" class="text-sm text-slate-500 dark:text-slate-400">{{ t('tokens.empty') }}</p>
   <table v-else class="w-full text-left text-sm">
      <thead class="text-xs text-slate-500 dark:text-slate-400">
         <tr>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.nameLabel') }}</th>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.created') }}</th>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.lastUsed') }}</th>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.expires') }}</th>
            <th scope="col" class="py-1"><span class="sr-only">{{ t('tokens.revoke') }}</span></th>
         </tr>
      </thead>
      <tbody>
         <tr v-for="tok in tokens" :key="tok.id" class="border-t border-slate-200 dark:border-white/10">
            <td class="py-2 pr-3 font-medium">{{ tok.name }}</td>
            <td class="py-2 pr-3">{{ day(tok.createdAt) }}</td>
            <td class="py-2 pr-3">{{ day(tok.lastUsedAt) }}</td>
            <td class="py-2 pr-3">
               <span
                  v-if="daysLeft(tok.expiresAt) !== undefined && daysLeft(tok.expiresAt)! <= 7"
                  class="rounded-full px-2 py-0.5 text-xs ring-1"
                  :class="daysLeft(tok.expiresAt)! < 0
                     ? 'bg-rose-500/10 text-rose-600 ring-rose-500/30 dark:text-rose-400'
                     : 'bg-amber-500/10 text-amber-600 ring-amber-500/30 dark:text-amber-400'"
                  :title="day(tok.expiresAt)">
                  {{ expiryLabel(daysLeft(tok.expiresAt)!) }}
               </span>
               <template v-else>{{ day(tok.expiresAt) }}</template>
            </td>
            <td class="py-2 text-right">
               <button
                  type="button"
                  :class="[
                     'inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs transition-colors duration-200',
                     armed === tok.id
                        ? 'border-rose-500 bg-rose-600 text-white hover:bg-rose-700'
                        : 'border-slate-300 hover:text-rose-600 dark:border-white/10 dark:hover:text-rose-400'
                  ]"
                  @click="click(tok.id)" @blur="armed = ''" @keydown.esc.stop="armed = ''">
                  <Icon name="lucide:trash-2" aria-hidden="true" />
                  {{ t(armed === tok.id ? 'tokens.confirm' : 'tokens.revoke') }}
               </button>
            </td>
         </tr>
      </tbody>
   </table>
</template>

<script setup lang="ts">
const emit = defineEmits<{ revoke: [id: string] }>()

const
   { tokens } = defineProps<{ tokens: ApiTokenView[] }>(),
   armed = ref(''),
   { t } = useMsg(),

   day = (iso?: string) => iso ? new Date(iso).toLocaleDateString() : t('tokens.never'),

   daysLeft = (iso?: string) =>
      iso ? Math.floor((Date.parse(iso) - Date.now()) / 86_400_000) : undefined,

   expiryLabel = (days: number) =>
      days < 0
         ? t('tokens.expired')
         : days === 0
            ? t('tokens.expiresToday')
            : t('tokens.expiresSoon', { days }),

   click = (id: string) => armed.value === id
      ? (armed.value = '', emit('revoke', id))
      : armed.value = id
</script>
