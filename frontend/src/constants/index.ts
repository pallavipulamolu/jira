import type { MemberRole, ProjectStatus, SprintStatus, TaskPriority, TaskStatus } from '@/types'

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

export const TASK_PRIORITIES: { value: TaskPriority; label: string; className: string }[] = [
  { value: 'low', label: 'Low', className: 'bg-status-todo/10 text-status-todo' },
  { value: 'medium', label: 'Medium', className: 'bg-status-progress/10 text-status-progress' },
  { value: 'high', label: 'High', className: 'bg-status-review/10 text-status-review' },
  { value: 'critical', label: 'Critical', className: 'bg-status-critical/10 text-status-critical' },
]

export const PROJECT_STATUSES: { value: ProjectStatus; label: string; className: string }[] = [
  { value: 'planning', label: 'Planning', className: 'bg-status-todo/10 text-status-todo' },
  { value: 'active', label: 'Active', className: 'bg-status-done/10 text-status-done' },
  { value: 'on_hold', label: 'On Hold', className: 'bg-status-review/10 text-status-review' },
  { value: 'completed', label: 'Completed', className: 'bg-foreground/10 text-foreground/80' },
]

export const SPRINT_STATUSES: { value: SprintStatus; label: string; className: string }[] = [
  { value: 'planned', label: 'Planned', className: 'bg-status-todo/10 text-status-todo' },
  { value: 'active', label: 'Active', className: 'bg-status-done/10 text-status-done' },
  { value: 'completed', label: 'Completed', className: 'bg-foreground/10 text-foreground/80' },
]

export const MEMBER_ROLES: MemberRole[] = [
  'Project Manager',
  'Tech Lead',
  'Developer',
  'QA Engineer',
  'Designer',
]

export const STORY_POINT_OPTIONS = [1, 2, 3, 5, 8, 13]

export const CURRENT_USER_ID = 'u1'
export const STORAGE_KEY = 'devsuite.demo-db.v2'
export const DB_VERSION = 2

export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api',
  dataSource: (import.meta.env.VITE_DATA_SOURCE as string | undefined) ?? 'mock',
  githubClientId: (import.meta.env.VITE_GITHUB_CLIENT_ID as string | undefined) ?? '',
}

/** Semantic status colors. Green = done, blue = in progress, amber = review, gray = to do, red = critical. */
export const STATUS_META: Record<
  TaskStatus,
  { label: string; dot: string; text: string; soft: string; bar: string }
> = {
  todo: {
    label: 'To Do',
    dot: 'bg-status-todo',
    text: 'text-status-todo',
    soft: 'bg-status-todo/10',
    bar: 'bg-status-todo',
  },
  in_progress: {
    label: 'In Progress',
    dot: 'bg-status-progress',
    text: 'text-status-progress',
    soft: 'bg-status-progress/10',
    bar: 'bg-status-progress',
  },
  in_review: {
    label: 'In Review',
    dot: 'bg-status-review',
    text: 'text-status-review',
    soft: 'bg-status-review/10',
    bar: 'bg-status-review',
  },
  done: {
    label: 'Done',
    dot: 'bg-status-done',
    text: 'text-status-done',
    soft: 'bg-status-done/10',
    bar: 'bg-status-done',
  },
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

/** Hex values mirroring the CSS tokens, for charts which cannot read CSS variables. */
export const CHART_PALETTE = {
  primary: '#C62828',
  primaryAccent: '#E53935',
  primarySoft: '#EF9A9A',
  todo: '#9CA3AF',
  progress: '#3B82F6',
  review: '#F59E0B',
  done: '#16A34A',
  critical: '#DC2626',
  grid: '#E5E5E5',
  axis: '#6B7280',
  cursor: '#F3F3F3',
  border: '#D9D9D9',
}
