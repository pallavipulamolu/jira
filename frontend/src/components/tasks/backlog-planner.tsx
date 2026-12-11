import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'
import { useState } from 'react'
import { PriorityIcon } from '@/components/common/priority-icon'
import { SprintStatusBadge, StatusDot } from '@/components/common/status-badge'
import { MemberAvatar } from '@/components/ui/avatar'
import { PRIORITY_ORDER } from '@/constants'
import { cn } from '@/lib/utils'
import type { Member, Sprint, Task } from '@/types'
import { formatDate } from '@/utils/format'
import { DueDate, PointsPill } from './task-meta'

function RowBody({
  task,
  assignee,
  onOpen,
}: {
  task: Task
  assignee?: Member
  onOpen?: (task: Task) => void
}) {
  return (
    <>
      <GripVertical className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
      <StatusDot status={task.status} />
      <span className="w-16 shrink-0 font-mono text-2xs text-muted-foreground">{task.key}</span>
      <button
        type="button"
        onClick={() => onOpen?.(task)}
        className={cn(
          'min-w-0 flex-1 truncate text-left text-sm hover:text-primary',
          task.status === 'done' && 'text-muted-foreground line-through',
        )}
      >
        {task.title}
      </button>
      <span className="hidden gap-1 md:flex">
        {task.labels.slice(0, 2).map((l) => (
          <span
            key={l}
            className="rounded bg-accent px-1 py-px text-2xs font-medium text-accent-foreground"
          >
            {l}
          </span>
        ))}
      </span>
      <PriorityIcon priority={task.priority} />
      <DueDate task={task} className="hidden w-14 sm:inline-flex" />
      <PointsPill points={task.storyPoints} />
      <MemberAvatar member={assignee} className="size-5" />
    </>
  )
}

function DraggableRow({
  task,
  assignee,
  onOpen,
}: {
  task: Task
  assignee?: Member
  onOpen: (task: Task) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id })
  return (
    <li
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`${task.key} ${task.title}. Drag to move between sprints.`}
      className={cn(
        'flex cursor-grab touch-none items-center gap-2 border-b px-2 py-1.5 last:border-b-0 hover:bg-accent/40 active:cursor-grabbing',
        isDragging && 'opacity-30',
      )}
    >
      <RowBody task={task} assignee={assignee} onOpen={onOpen} />
    </li>
  )
}

interface ContainerProps {
  id: string
  title: string
  badge?: React.ReactNode
  meta?: string
  tasks: Task[]
  members: Member[]
  onOpen: (task: Task) => void
  emptyHint: string
}

function Container({ id, title, badge, meta, tasks, members, onOpen, emptyHint }: ContainerProps) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const points = tasks.reduce((s, t) => s + t.storyPoints, 0)
  const sorted = [...tasks].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
  return (
    <section
      aria-label={title}
      className={cn(
        'overflow-hidden rounded-lg border bg-card shadow-card transition-colors',
        isOver && 'border-primary ring-2 ring-primary/30',
      )}
    >
      <header className="flex flex-wrap items-center gap-2 border-b bg-surface-sunken/60 px-3 py-1.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {badge}
        {meta && <span className="text-xs text-muted-foreground">{meta}</span>}
        <span className="tabular ml-auto text-xs text-muted-foreground">
          {tasks.length} tasks · <strong className="font-semibold text-foreground">{points}</strong>{' '}
          pts
        </span>
      </header>
      <ul ref={setNodeRef} className="min-h-10">
        {sorted.map((task) => (
          <DraggableRow
            key={task.id}
            task={task}
            assignee={members.find((m) => m.id === task.assigneeId)}
            onOpen={onOpen}
          />
        ))}
        {sorted.length === 0 && (
          <li className="px-3 py-3 text-center text-xs text-muted-foreground">{emptyHint}</li>
        )}
      </ul>
    </section>
  )
}

interface Props {
  tasks: Task[]
  sprints: Sprint[]
  members: Member[]
  onOpen: (task: Task) => void
  onMove: (task: Task, sprintId: string | null) => void
}

/** Sprint and backlog lists; drag a row onto another list to reassign its sprint. */
export function BacklogPlanner({ tasks, sprints, members, onOpen, onMove }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )
  const open = sprints
    .filter((s) => s.status !== 'completed')
    .sort((a, b) =>
      a.status === 'active'
        ? -1
        : b.status === 'active'
          ? 1
          : a.startDate.localeCompare(b.startDate),
    )
  const active = tasks.find((t) => t.id === activeId)

  const handleEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const task = tasks.find((t) => t.id === event.active.id)
    const target = event.over?.id as string | undefined
    if (!task || !target) return
    const next = target === 'backlog' ? null : target
    if (next !== task.sprintId) onMove(task, next)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragEnd={handleEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="space-y-2.5">
        {open.map((sprint) => (
          <Container
            key={sprint.id}
            id={sprint.id}
            title={sprint.name}
            badge={<SprintStatusBadge status={sprint.status} />}
            meta={`${formatDate(sprint.startDate)} – ${formatDate(sprint.endDate)}`}
            tasks={tasks.filter((t) => t.sprintId === sprint.id)}
            members={members}
            onOpen={onOpen}
            emptyHint="Drag tasks here to plan this sprint"
          />
        ))}
        <Container
          id="backlog"
          title="Backlog"
          tasks={tasks.filter((t) => t.sprintId === null && t.status !== 'done')}
          members={members}
          onOpen={onOpen}
          emptyHint="Backlog is empty. Unfinished tasks from completed sprints land here."
        />
      </div>
      <DragOverlay>
        {active && (
          <div className="flex items-center gap-2 rounded-md border border-primary bg-card px-2 py-1.5 shadow-pop">
            <RowBody task={active} assignee={members.find((m) => m.id === active.assigneeId)} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
