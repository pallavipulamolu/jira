import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { useCompleteSprint } from '@/hooks/use-data'
import type { Sprint, Task } from '@/types'

interface Props {
  sprint: Sprint | null
  sprints: Sprint[]
  tasks: Task[]
  onClose: () => void
}

/**
 * Carry-over workflow. Incomplete tasks are never marked done: each one is explicitly
 * carried to another sprint or returned to the backlog.
 */
export function CompleteSprintDialog({ sprint, sprints, tasks, onClose }: Props) {
  const complete = useCompleteSprint()
  const incomplete = useMemo(
    () => tasks.filter((t) => t.sprintId === sprint?.id && t.status !== 'done'),
    [tasks, sprint],
  )
  const targets = sprints.filter((s) => s.id !== sprint?.id && s.status === 'planned')
  const [target, setTarget] = useState<string>('')
  const [excluded, setExcluded] = useState<string[]>([])

  const targetId = target || targets[0]?.id || 'backlog'
  const carryIds = incomplete.filter((t) => !excluded.includes(t.id)).map((t) => t.id)
  const toggle = (id: string) =>
    setExcluded((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return (
    <Dialog
      open={!!sprint}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Complete {sprint?.name}</DialogTitle>
          <DialogDescription>
            {incomplete.length === 0
              ? 'All tasks are done. Completing the sprint saves it to history.'
              : `${incomplete.length} task(s) are not done. They stay incomplete; choose where each goes.`}
          </DialogDescription>
        </DialogHeader>
        {incomplete.length > 0 && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="carry-target" className="text-sm font-medium">
                Carry over to
              </label>
              <Select
                id="carry-target"
                value={targetId}
                onValueChange={setTarget}
                options={[
                  ...targets.map((s) => ({ value: s.id, label: s.name })),
                  { value: 'backlog', label: 'Backlog (nothing carried over)' },
                ]}
              />
              {targets.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No planned sprint exists. Create one first to carry tasks over, otherwise they
                  return to the backlog.
                </p>
              )}
            </div>
            <ul className="max-h-60 divide-y overflow-y-auto rounded-lg border">
              {incomplete.map((task) => (
                <li key={task.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    id={`carry-${task.id}`}
                    className="size-4 accent-[hsl(var(--primary))]"
                    checked={targetId !== 'backlog' && !excluded.includes(task.id)}
                    disabled={targetId === 'backlog'}
                    onChange={() => toggle(task.id)}
                  />
                  <label htmlFor={`carry-${task.id}`} className="flex-1">
                    <span className="mr-2 font-mono text-xs text-muted-foreground">{task.key}</span>
                    {task.title}
                  </label>
                  <span className="text-xs text-muted-foreground">{task.storyPoints} pt</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">Unchecked tasks return to the backlog.</p>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={complete.isPending}
            onClick={() =>
              sprint &&
              complete.mutate(
                {
                  sprintId: sprint.id,
                  carryTaskIds: targetId === 'backlog' ? [] : carryIds,
                  targetSprintId: targetId === 'backlog' ? null : targetId,
                },
                { onSuccess: onClose },
              )
            }
          >
            Complete sprint
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
