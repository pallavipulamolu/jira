import { useToastStore, type ToastVariant } from '@/stores/toast.store'

const push = (variant: ToastVariant) => (title: string, description?: string) =>
  useToastStore.getState().push({ title, description, variant })

export const toast = { success: push('success'), error: push('error'), info: push('info') }
