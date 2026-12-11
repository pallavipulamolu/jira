import { differenceInCalendarDays, format, isValid, parseISO } from 'date-fns'

export function formatDate(value: string | null | undefined, pattern = 'MMM d'): string {
  if (!value) return '—'
  const date = parseISO(value)
  return isValid(date) ? format(date, pattern) : '—'
}

export function formatDateTime(value: string): string {
  return formatDate(value, 'MMM d, h:mm a')
}

export function daysUntil(value: string): number {
  return differenceInCalendarDays(parseISO(value), new Date())
}

export function initials(name: string): string {
  return name
    .replace(/^(Ms|Mr|Mrs|Dr)\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const AVATAR_COLORS = [
  'bg-violet-600',
  'bg-sky-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-indigo-600',
]

export function avatarColor(id: string): string {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export function isoDay(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/** Single place to read the clock so components stay render-pure. */
export function today(): Date {
  return new Date()
}

/** Every project opens on its Kanban board. */
export const projectBoardPath = (projectId: string): string => `/projects/${projectId}/board`
