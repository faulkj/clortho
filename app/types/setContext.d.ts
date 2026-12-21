import type { ComputedRef, Ref } from 'vue'

declare global {
   type SetContext = {
      setName: string,
      detail: Ref<SetDetailResponse | undefined>,
      exists: Ref<boolean>,
      collision: Ref<boolean>,
      refresh: (background?: boolean) => Promise<void>,
      description: Ref<string>,
      canManage: ComputedRef<boolean>
   }
}

export {}
