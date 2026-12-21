declare global {
   type ToastTone = 'info' | 'success' | 'error'

   type Toast = { id: string, text: string, tone: ToastTone, detail?: string }

   type ToggleOption = { value: string, text: string, title: string, icon?: string }
}

export {}
