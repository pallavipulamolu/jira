import { useSearchParams } from 'react-router-dom'
import type { Task } from '@/types'

/** Keeps the open task in the URL (?task=) so every view can open the same drawer and links are shareable. */
export function useTaskDrawer(tasks: Task[]) {
  const [params, setParams] = useSearchParams()
  const openTask = tasks.find((task) => task.id === params.get('task')) ?? null
  const setOpen = (task: Task | null) => {
    const next = new URLSearchParams(params)
    if (task) next.set('task', task.id)
    else next.delete('task')
    setParams(next, { replace: true })
  }
  return {
    openTask,
    openById: (id: string) => setOpen(tasks.find((t) => t.id === id) ?? null),
    open: setOpen,
    close: () => setOpen(null),
  }
}
