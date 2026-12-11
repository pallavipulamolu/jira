import { CheckCircle2, Info, XCircle, X } from 'lucide-react'
import { useToastStore } from '@/stores/toast.store'

const ICONS = { success: CheckCircle2, error: XCircle, info: Info }
const COLORS = {
  success: 'text-status-done',
  error: 'text-status-critical',
  info: 'text-status-progress',
}
const BORDERS = {
  success: 'border-l-status-done',
  error: 'border-l-status-critical',
  info: 'border-l-status-progress',
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore()
  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((item) => {
        const Icon = ICONS[item.variant]
        return (
          <div
            key={item.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border border-l-4 bg-card p-3 shadow-pop ${BORDERS[item.variant]}`}
          >
            <Icon className={`mt-0.5 size-4 shrink-0 ${COLORS[item.variant]}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{item.title}</p>
              {item.description && (
                <p className="text-xs text-muted-foreground">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => dismiss(item.id)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
