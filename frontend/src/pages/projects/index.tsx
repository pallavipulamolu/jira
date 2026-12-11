import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Panel } from '@/components/common/panel'
import { Segmented } from '@/components/common/segmented'
import { EmptyState, ErrorState, PageLoading } from '@/components/common/states'
import { Toolbar, ToolbarSpacer } from '@/components/common/toolbar'
import { ProjectCard, ProjectRow } from '@/components/projects/project-card'
import { ProjectFormDialog } from '@/components/projects/project-form-dialog'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { PROJECT_STATUSES } from '@/constants'
import { useArchiveProject, useMembers, useProjects, useTasks } from '@/hooks/use-data'
import type { Project } from '@/types'

export default function ProjectsPage() {
  const projects = useProjects()
  const members = useMembers()
  const tasks = useTasks()
  const archive = useArchiveProject()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [view, setView] = useState('current')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Project | undefined>()
  const [archiving, setArchiving] = useState<Project | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (projects.data ?? []).filter(
      (p) =>
        (view === 'archived' ? p.archived : !p.archived) &&
        (status === 'all' || p.status === status) &&
        (!term ||
          p.name.toLowerCase().includes(term) ||
          p.key.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)),
    )
  }, [projects.data, search, status, view])

  if (projects.isLoading || members.isLoading) return <PageLoading />
  if (projects.isError || members.isError)
    return (
      <ErrorState
        onRetry={() => {
          void projects.refetch()
          void members.refetch()
        }}
      />
    )

  const openForm = (project?: Project) => {
    setEditing(project)
    setFormOpen(true)
  }
  const onArchive = (project: Project) =>
    project.archived ? archive.mutate({ id: project.id, archived: false }) : setArchiving(project)
  const shared = {
    members: members.data ?? [],
    tasks: tasks.data ?? [],
    onEdit: openForm,
    onArchive,
  }

  return (
    <div className="space-y-3">
      <Toolbar>
        <div className="relative w-56">
          <Search
            className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search projects"
            className="pl-8"
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          aria-label="Filter by status"
          className="w-32"
          value={status}
          onValueChange={setStatus}
          options={[{ value: 'all', label: 'All statuses' }, ...PROJECT_STATUSES]}
        />
        <Select
          aria-label="Show"
          className="w-28"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'current', label: 'Current' },
            { value: 'archived', label: 'Archived' },
          ]}
        />
        <span className="text-xs text-muted-foreground">
          {filtered.length} project{filtered.length === 1 ? '' : 's'}
        </span>
        <ToolbarSpacer />
        <Segmented
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: 'grid', label: 'Grid', icon: LayoutGrid },
            { value: 'list', label: 'List', icon: List },
          ]}
        />
        <Button onClick={() => openForm()}>
          <Plus />
          New project
        </Button>
      </Toolbar>

      {filtered.length === 0 ? (
        <EmptyState
          title={view === 'archived' ? 'No archived projects' : 'No projects found'}
          description="Try different filters or create a new project."
          action={
            view === 'current' ? (
              <Button onClick={() => openForm()}>
                <Plus />
                New project
              </Button>
            ) : undefined
          }
        />
      ) : layout === 'grid' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} {...shared} />
          ))}
        </div>
      ) : (
        <Panel flush>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th className="hidden md:table-cell">Manager</th>
                  <th className="hidden lg:table-cell">Team</th>
                  <th className="hidden lg:table-cell">Dates</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <ProjectRow key={p.id} project={p} {...shared} />
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <ProjectFormDialog
        key={editing?.id ?? 'new'}
        open={formOpen}
        onOpenChange={setFormOpen}
        members={members.data ?? []}
        project={editing}
      />
      <ConfirmDialog
        open={!!archiving}
        onOpenChange={(o) => {
          if (!o) setArchiving(null)
        }}
        title={`Archive ${archiving?.name}?`}
        description="Archived projects are hidden from the main list. You can restore them anytime."
        confirmLabel="Archive"
        onConfirm={() => {
          if (archiving) archive.mutate({ id: archiving.id, archived: true })
          setArchiving(null)
        }}
      />
    </div>
  )
}
