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
  type DragStartEvent,
} from '@dnd-kit/core'
import { useState } from 'react'
import { EmptyState } from '@/components/common/states'
import { STATUS_META, TASK_STATUSES } from '@/constants'
import { cn } from '@/lib/utils'
import type { Member, Task, TaskStatus } from '@/types'
import { QuickAdd } from './quick-add'
import { TaskCard } from './task-card'

function DraggableCard({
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
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      role="button"
      aria-label={`Open ${task.key}: ${task.title}`}
      onClick={() => onOpen(task)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen(task)
      }}
      className={cn(
        'cursor-grab touch-none rounded-md active:cursor-grabbing',
        isDragging && 'opacity-30',
      )}
    >
      <TaskCard task={task} assignee={assignee} />
    </div>
  )
}

interface ColumnProps {
  status: TaskStatus
  tasks: Task[]
  members: Member[]
  onOpen: (task: Task) => void
  onQuickAdd: (status: TaskStatus, title: string) => void
}

function Column({ status, tasks, members, onOpen, onQuickAdd }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const meta = STATUS_META[status]
  const points = tasks.reduce((total, task) => total + task.storyPoints, 0)
  return (
    <section
      aria-label={meta.label}
      className={cn(
        'flex min-w-0 flex-col rounded-lg bg-surface-sunken p-1.5 transition-colors',
        isOver && 'bg-accent ring-2 ring-primary/40',
      )}
    >
      <header className="mb-1.5 flex items-center gap-1.5 px-1.5 pt-0.5">
        <span className={cn('size-2 rounded-full', meta.dot)} aria-hidden="true" />
        <h3 className="text-sm font-semibold">{meta.label}</h3>
        <span className="tabular rounded-full bg-card px-1.5 text-2xs font-semibold text-muted-foreground shadow-card">
          {tasks.length}
        </span>
        <span className="tabular ml-auto text-2xs text-muted-foreground">{points} pts</span>
      </header>
      <div ref={setNodeRef} className="flex min-h-20 flex-1 flex-col gap-1.5">
        {tasks.map((task) => (
          <DraggableCard
            key={task.id}
            task={task}
            assignee={members.find((m) => m.id === task.assigneeId)}
            onOpen={onOpen}
          />
        ))}
        {tasks.length === 0 && (
          <p className="rounded-md border border-dashed py-4 text-center text-2xs text-muted-foreground">
            Drop tasks here
          </p>
        )}
      </div>
      <div className="mt-1.5">
        <QuickAdd label={meta.label} onCreate={(title) => onQuickAdd(status, title)} />
      </div>
    </section>
  )
}

interface KanbanBoardProps {
  tasks: Task[]
  /** Unfiltered count, so an empty filter result still shows the columns. */
  members: Member[]
  onMove: (task: Task, status: TaskStatus) => void
  onOpen: (task: Task) => void
  onQuickAdd: (status: TaskStatus, title: string) => void
  /** True when the current scope has tasks but filters hid them all. */
  filtered?: boolean
}

export function KanbanBoard({
  tasks,
  members,
  onMove,
  onOpen,
  onQuickAdd,
  filtered,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )
  const active = tasks.find((task) => task.id === activeId)

  const handleStart = (event: DragStartEvent) => setActiveId(String(event.active.id))
  const handleEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const task = tasks.find((item) => item.id === event.active.id)
    const target = event.over?.id as TaskStatus | undefined
    if (task && target && target !== task.status) onMove(task, target)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
      onDragCancel={() => setActiveId(null)}
    >
      {tasks.length === 0 && (
        <EmptyState
          title={filtered ? 'No tasks match' : 'No tasks here yet'}
          description={
            filtered
              ? 'Adjust the filters, or add a task in any column below.'
              : 'Add a task in any column below, or create one from the toolbar.'
          }
          className="mb-2 py-4"
        />
      )}
      <div className="grid min-h-[min(560px,calc(100vh-16rem))] grid-cols-[repeat(4,minmax(236px,1fr))] gap-2.5 overflow-x-auto pb-1">
        {TASK_STATUSES.map(({ value }) => (
          <Column
            key={value}
            status={value}
            members={members}
            onOpen={onOpen}
            onQuickAdd={onQuickAdd}
            tasks={tasks.filter((task) => task.status === value)}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180 }}>
        {active && (
          <TaskCard
            task={active}
            assignee={members.find((m) => m.id === active.assigneeId)}
            dragging
          />
        )}
      </DragOverlay>
    </DndContext>
  )
}
