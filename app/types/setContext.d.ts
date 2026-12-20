import type { ComputedRef, Ref } from 'vue'

declare global {
   type SetContext = ReturnType<typeof import('../composables/useSetDetail').useSetDetail> & {
      setName: string,
      description: Ref<string>,
      canManage: ComputedRef<boolean>
   }
}

export {}
