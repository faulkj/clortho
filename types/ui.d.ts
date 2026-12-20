import type { ComputedRef, Ref } from 'vue'

declare global {
   type SetContext = ReturnType<typeof import('../app/composables/useSetDetail').useSetDetail> & {
      setName: string,
      description: Ref<string>,
      canManage: ComputedRef<boolean>
   }

   type ToastTone = 'info' | 'success' | 'error'

   type Toast = { id: string, text: string, tone: ToastTone, detail?: string }
}

export {}
