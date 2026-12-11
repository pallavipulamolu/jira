import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { TASK_PRIORITIES, TASK_STATUSES } from '@/constants'
import type { Member, Task } from '@/types'

export interface TaskFilterState {
  search: string
  assignee: string
  priority: string
  status: string
}

export const EMPTY_FILTERS: TaskFilterState = {
  search: '',
  assignee: 'all',
  priority: 'all',
  status: 'all',
}

export function applyTaskFilters(tasks: Task[], f: TaskFilterState): Task[] {
  const term = f.search.trim().toLowerCase()
  return tasks.filter(
    (task) =>
      (!term ||
        task.title.toLowerCase().includes(term) ||
        task.key.toLowerCase().includes(term) ||
        task.labels.some((l) => l.toLowerCase().includes(term))) &&
      (f.assignee === 'all' ||
        (f.assignee === 'none' ? task.assigneeId === null : task.assigneeId === f.assignee)) &&
      (f.priority === 'all' || task.priority === f.priority) &&
      (f.status === 'all' || task.status === f.status),
  )
}

interface Props {
  value: TaskFilterState
  onChange: (value: TaskFilterState) => void
  members: Member[]
  /** Hide the status filter where the view already groups by status. */
  hideStatus?: boolean
}

export function TaskFilters({ value, onChange, members, hideStatus }: Props) {
  const set = (patch: Partial<TaskFilterState>) => onChange({ ...value, ...patch })
  const dirty = JSON.stringify(value) !== JSON.stringify(EMPTY_FILTERS)
  return (
    <>
      <div className="relative w-44">
        <Search
          className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          aria-label="Search tasks"
          className="pl-8"
          placeholder="Search tasks…"
          value={value.search}
          onChange={(e) => set({ search: e.target.value })}
        />
      </div>
      <Select
        size="sm"
        aria-label="Filter by assignee"
        className="w-32"
        value={value.assignee}
        onValueChange={(assignee) => set({ assignee })}
        options={[
          { value: 'all', label: 'All assignees' },
          { value: 'none', label: 'Unassigned' },
          ...members.map((m) => ({ value: m.id, label: m.name })),
        ]}
      />
      <Select
        size="sm"
        aria-label="Filter by priority"
        className="w-28"
        value={value.priority}
        onValueChange={(priority) => set({ priority })}
        options={[{ value: 'all', label: 'All priorities' }, ...TASK_PRIORITIES]}
      />
      {!hideStatus && (
        <Select
          size="sm"
          aria-label="Filter by status"
          className="w-28"
          value={value.status}
          onValueChange={(status) => set({ status })}
          options={[{ value: 'all', label: 'All statuses' }, ...TASK_STATUSES]}
        />
      )}
      {dirty && (
        <Button variant="ghost" size="sm" onClick={() => onChange(EMPTY_FILTERS)}>
          <X />
          Clear
        </Button>
      )}
    </>
  )
}
