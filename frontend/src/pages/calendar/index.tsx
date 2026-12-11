import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { ChevronLeft, ChevronRight, Diamond, Flag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { TaskDrawer } from '@/components/tasks/task-drawer'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/tasks/task-filters'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { STATUS_META } from '@/constants'
import { useMilestones } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import { useTaskDrawer } from '@/hooks/use-task-drawer'
import { cn } from '@/lib/utils'
import type { Task } from '@/types'
import { isoDay, today } from '@/utils/format'

const MAX_VISIBLE = 3

function TaskChip({ task, onOpen }: { task: Task; onOpen: (task: Task) => void }) {
  const meta = STATUS_META[task.status]
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      title={`${task.key} · ${task.title}`}
      className={cn(
        'flex w-full items-center gap-1 truncate rounded border-l-2 px-1 py-px text-left text-2xs font-medium transition-colors hover:brightness-95',
        meta.soft,
        meta.text,
      )}
      style={{ borderLeftColor: 'currentColor' }}
    >
      <span className="truncate">
        {task.key} {task.title}
      </span>
    </button>
  )
}

export default function CalendarPage() {
  const { project, tasks, sprints, members } = useProjectContext()
  const milestones = useMilestones(project.id).data ?? []
  const drawer = useTaskDrawer(tasks)
  const [cursor, setCursor] = useState(() => startOfMonth(today()))
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [dayOpen, setDayOpen] = useState<Date | null>(null)

  const visible = useMemo(() => applyTaskFilters(tasks, filters), [tasks, filters])
  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(cursor, { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
      }),
    [cursor],
  )
  const now = today()
  const itemsFor = (day: Date) => {
    const key = isoDay(day)
    return {
      tasks: visible.filter((t) => t.dueDate === key),
      milestones: milestones.filter((m) => m.date === key),
      sprints: sprints.flatMap((s) => [
        ...(s.startDate === key ? [`${s.name} starts`] : []),
        ...(s.endDate === key ? [`${s.name} ends`] : []),
      ]),
      inSprint: sprints.some(
        (s) => s.status !== 'completed' && s.startDate <= key && key <= s.endDate,
      ),
    }
  }
  const dayItems = dayOpen ? itemsFor(dayOpen) : null

  return (
    <div className="space-y-2.5">
      <Toolbar>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous month"
            onClick={() => setCursor((c) => addMonths(c, -1))}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next month"
            onClick={() => setCursor((c) => addMonths(c, 1))}
          >
            <ChevronRight />
          </Button>
          <Button variant="outline" onClick={() => setCursor(startOfMonth(today()))}>
            Today
          </Button>
        </div>
        <h2 className="min-w-32 text-base font-semibold">{format(cursor, 'MMMM yyyy')}</h2>
        <TaskFilters value={filters} onChange={setFilters} members={members} hideStatus />
        <ToolbarSpacer />
        <span className="hidden items-center gap-3 text-2xs text-muted-foreground md:flex">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-sm bg-accent ring-1 ring-primary/30" />
            Active/planned sprint
          </span>
          <span className="flex items-center gap-1">
            <Diamond className="size-3 text-primary" />
            Milestone
          </span>
        </span>
      </Toolbar>
      <Panel flush>
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-7 border-b bg-surface-sunken/60">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div
                  key={d}
                  className="px-2 py-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map((day) => {
                const it = itemsFor(day)
                const extra = it.tasks.length - MAX_VISIBLE
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      'min-h-[104px] border-b border-r p-1 [&:nth-child(7n)]:border-r-0',
                      !isSameMonth(day, cursor) && 'bg-muted/40 text-muted-foreground/60',
                      it.inSprint && isSameMonth(day, cursor) && 'bg-accent/40',
                    )}
                  >
                    <div className="mb-0.5 flex items-center justify-between">
                      <span
                        className={cn(
                          'tabular flex size-5 items-center justify-center rounded-full text-2xs font-medium',
                          isSameDay(day, now) && 'bg-primary text-primary-foreground',
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      {it.milestones.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-1 truncate rounded bg-primary px-1 py-px text-2xs font-medium text-primary-foreground"
                        >
                          <Flag className="size-2.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{m.name}</span>
                        </div>
                      ))}
                      {it.sprints.map((s) => (
                        <div
                          key={s}
                          className="truncate rounded bg-primary/10 px-1 py-px text-2xs font-medium text-primary"
                        >
                          {s}
                        </div>
                      ))}
                      {it.tasks.slice(0, MAX_VISIBLE).map((t) => (
                        <TaskChip key={t.id} task={t} onOpen={drawer.open} />
                      ))}
                      {extra > 0 && (
                        <button
                          type="button"
                          onClick={() => setDayOpen(day)}
                          className="px-1 text-2xs font-medium text-primary hover:underline"
                        >
                          +{extra} more
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </Panel>
      <Dialog
        open={!!dayOpen}
        onOpenChange={(o) => {
          if (!o) setDayOpen(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{dayOpen && format(dayOpen, 'EEEE, MMM d')}</DialogTitle>
            <DialogDescription>{dayItems?.tasks.length} tasks due</DialogDescription>
          </DialogHeader>
          <ul className="space-y-1">
            {dayItems?.tasks.map((t) => (
              <li key={t.id}>
                <TaskChip
                  task={t}
                  onOpen={(task) => {
                    setDayOpen(null)
                    drawer.open(task)
                  }}
                />
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
    </div>
  )
}
