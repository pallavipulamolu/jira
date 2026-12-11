import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { BacklogPlanner } from '@/components/tasks/backlog-planner'
import { TaskCreateDialog } from '@/components/tasks/task-create-dialog'
import { TaskDrawer } from '@/components/tasks/task-drawer'
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/tasks/task-filters'
import { Button } from '@/components/ui/button'
import { useAssignTaskToSprint } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import { useTaskDrawer } from '@/hooks/use-task-drawer'

export default function BacklogPage() {
  const { project, tasks, sprints, members } = useProjectContext()
  const assign = useAssignTaskToSprint()
  const drawer = useTaskDrawer(tasks)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [creating, setCreating] = useState(false)
  const visible = useMemo(() => applyTaskFilters(tasks, filters), [tasks, filters])

  return (
    <div className="space-y-2.5">
      <Toolbar>
        <TaskFilters value={filters} onChange={setFilters} members={members} />
        <ToolbarSpacer />
        <span className="hidden text-xs text-muted-foreground md:inline">
          Drag rows between lists to plan sprints
        </span>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          Create task
        </Button>
      </Toolbar>
      <BacklogPlanner
        tasks={visible}
        sprints={sprints}
        members={members}
        onOpen={drawer.open}
        onMove={(task, sprintId) => assign.mutate({ taskId: task.id, sprintId })}
      />
      <TaskDrawer
        task={drawer.openTask}
        onClose={drawer.close}
        members={members}
        sprints={sprints}
      />
      <TaskCreateDialog
        open={creating}
        onOpenChange={setCreating}
        projectId={project.id}
        members={members}
        sprints={sprints}
      />
    </div>
  )
}
