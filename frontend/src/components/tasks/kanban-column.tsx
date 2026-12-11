import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { STATUS_META } from '@/constants'
import { cn } from '@/lib/utils'
import type { BoardColumn, Member, Task } from '@/types'
import { TaskCard } from './task-card'

/** Delay per column and per card (ms) for the board's opening animation. */
const COLUMN_STAGGER = 110
const CARD_STAGGER = 40
const CARD_BASE = 220
const MAX_STAGGERED_CARDS = 10

export const columnDropId = (columnId: string): string => `col:${columnId}`

function SortableCard({
  task,
  assignee,
  onOpen,
  introDelay,
}: {
  task: Task
  assignee?: Member
  onOpen: (task: Task) => void
  introDelay?: number
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      role="button"
      aria-label={`Open ${task.key}: ${task.title}`}
      onClick={() => onOpen(task)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen(task)
        else listeners?.onKeyDown?.(event)
      }}
      className={cn('cursor-grab rounded-md active:cursor-grabbing', isDragging && 'opacity-30')}
    >
      <div
        className={cn(introDelay !== undefined && 'animate-board-card-in')}
        style={introDelay !== undefined ? { animationDelay: `${introDelay}ms` } : undefined}
      >
        <TaskCard task={task} assignee={assignee} />
      </div>
    </div>
  )
}

interface ColumnProps {
  column: BoardColumn
  index: number
  tasks: Task[]
  members: Member[]
  /** True only while the board's opening animation runs. */
  intro: boolean
  highlighted: boolean
  onOpen: (task: Task) => void
  onAddTask: (columnId: string) => void
  onRename: (column: BoardColumn) => void
  onDelete: (column: BoardColumn) => void
}

/**
 * Fixed header + fixed "Add Task", then a task list that is the column's own scroll container.
 * `min-h-0` on every flex ancestor is what lets the list scroll instead of the page.
 */
export function KanbanColumn({
  column,
  index,
  tasks,
  members,
  intro,
  highlighted,
  onOpen,
  onAddTask,
  onRename,
  onDelete,
}: ColumnProps) {
  const { setNodeRef } = useDroppable({ id: columnDropId(column.id) })
  const meta = STATUS_META[column.category]
  const points = tasks.reduce((total, task) => total + task.storyPoints, 0)
  const columnDelay = index * COLUMN_STAGGER

  return (
    <section
      aria-label={column.name}
      style={intro ? { animationDelay: `${columnDelay}ms` } : undefined}
      className={cn(
        'flex min-h-0 min-w-[250px] flex-1 basis-0 flex-col rounded-lg bg-surface-sunken p-1.5 transition-colors',
        intro && 'animate-board-col-in',
        highlighted && 'bg-accent ring-2 ring-primary/40',
      )}
    >
      <header className="flex shrink-0 items-center gap-1.5 px-1.5 pt-0.5">
        <span className={cn('size-2 shrink-0 rounded-full', meta.dot)} aria-hidden="true" />
        <h3
          className="min-w-0 truncate text-sm font-semibold"
          title={`${column.name} (counts as ${meta.label})`}
        >
          {column.name}
        </h3>
        <span className="tabular rounded-full bg-card px-1.5 text-2xs font-semibold text-muted-foreground shadow-card">
          {tasks.length}
        </span>
        <span className="tabular ml-auto shrink-0 text-2xs text-muted-foreground">
          {points} pts
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="-mr-1 size-6"
              aria-label={`Actions for column ${column.name}`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-44">
            <DropdownMenuItem onSelect={() => onRename(column)}>
              <Pencil />
              Rename column
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
              onSelect={() => onDelete(column)}
            >
              <Trash2 />
              Delete column
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <button
        type="button"
        onClick={() => onAddTask(column.id)}
        className="group mt-1.5 flex h-7 w-full shrink-0 items-center gap-1.5 rounded-md border border-dashed border-transparent px-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-card hover:text-primary"
      >
        <Plus
          className="size-3.5 text-primary transition-transform group-hover:scale-110"
          aria-hidden="true"
        />
        Add Task
      </button>

      <div
        ref={setNodeRef}
        role="list"
        aria-label={`${column.name} tasks`}
        className="mt-1.5 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5 [scrollbar-gutter:stable]"
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="flex min-h-full flex-col gap-1.5 pb-1">
            {tasks.map((task, i) => (
              <SortableCard
                key={task.id}
                task={task}
                assignee={members.find((m) => m.id === task.assigneeId)}
                onOpen={onOpen}
                introDelay={
                  intro
                    ? columnDelay + CARD_BASE + Math.min(i, MAX_STAGGERED_CARDS) * CARD_STAGGER
                    : undefined
                }
              />
            ))}
            {tasks.length === 0 && (
              <p className="rounded-md border border-dashed py-4 text-center text-2xs text-muted-foreground">
                Drop tasks here
              </p>
            )}
          </div>
        </SortableContext>
      </div>
    </section>
  )
}

export const INTRO_TOTAL_MS = (columns: number): number =>
  (columns - 1) * COLUMN_STAGGER + CARD_BASE + MAX_STAGGERED_CARDS * CARD_STAGGER + 450
