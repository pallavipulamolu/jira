import { Archive, ArchiveRestore, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Panel } from '@/components/common/panel'
import { ProjectFormDialog } from '@/components/projects/project-form-dialog'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useArchiveProject } from '@/hooks/use-data'
import { useProjectContext } from '@/hooks/use-project-context'
import { formatDate } from '@/utils/format'

export default function ProjectSettingsTab() {
  const { project, allMembers } = useProjectContext()
  const archive = useArchiveProject()
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const manager = allMembers.find((m) => m.id === project.managerId)
  const facts: [string, string][] = [
    ['Key', project.key],
    ['Manager', manager?.name ?? '—'],
    [
      'Dates',
      `${formatDate(project.startDate, 'MMM d, yyyy')} → ${formatDate(project.endDate, 'MMM d, yyyy')}`,
    ],
    ['Repository', project.githubRepo ?? 'Not connected'],
  ]
  return (
    <div className="grid max-w-4xl gap-3 lg:grid-cols-2">
      <Panel
        title="Project details"
        actions={
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil />
            Edit
          </Button>
        }
      >
        <p className="mb-2 text-sm text-muted-foreground">{project.description}</p>
        <dl className="grid grid-cols-[88px_1fr] gap-y-1 text-sm">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel
        title={project.archived ? 'Restore project' : 'Archive project'}
        description="Archived projects are hidden from the main list but keep all data."
      >
        {project.archived ? (
          <Button onClick={() => archive.mutate({ id: project.id, archived: false })}>
            <ArchiveRestore />
            Restore project
          </Button>
        ) : (
          <Button variant="destructive" onClick={() => setConfirming(true)}>
            <Archive />
            Archive project
          </Button>
        )}
      </Panel>
      <ProjectFormDialog
        open={editing}
        onOpenChange={setEditing}
        members={allMembers}
        project={project}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Archive this project?"
        description="You can restore it from the Projects page later."
        confirmLabel="Archive"
        destructive
        onConfirm={() => archive.mutate({ id: project.id, archived: true })}
      />
    </div>
  )
}
