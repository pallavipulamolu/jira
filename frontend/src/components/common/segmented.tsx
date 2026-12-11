import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Option<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (value: T) => void
  options: Option<T>[]
  label: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex h-8 items-center rounded-md bg-muted p-0.5"
    >
      {options.map(({ value: v, label: text, icon: Icon }) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            'inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-muted-foreground transition-all hover:text-foreground',
            value === v && 'bg-card font-semibold text-primary shadow-card ring-1 ring-primary/20',
          )}
        >
          {Icon && <Icon className="size-3.5" aria-hidden="true" />}
          {text}
        </button>
      ))}
    </div>
  )
}
