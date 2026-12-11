import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Input } from '@/components/ui/input'

/** Inline "create task" row used at the bottom of a board column. */
export function QuickAdd({
  onCreate,
  label,
}: {
  onCreate: (title: string) => void
  label: string
}) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const reset = () => {
    setTitle('')
    setEditing(false)
  }
  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="flex h-7 w-full items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
      >
        <Plus className="size-3.5" aria-hidden="true" />
        Add task
      </button>
    )
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const value = title.trim()
        if (value.length >= 3) {
          onCreate(value)
          reset()
        }
      }}
    >
      <Input
        autoFocus
        aria-label={`New task title in ${label}`}
        placeholder="Task title, press Enter"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') reset()
        }}
        onBlur={() => {
          if (!title.trim()) reset()
        }}
      />
      <p className="mt-0.5 px-0.5 text-2xs text-muted-foreground">
        Enter to add · Esc to cancel · min 3 characters
      </p>
    </form>
  )
}
