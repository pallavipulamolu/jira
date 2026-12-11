import { Archive, ArchiveRestore, CalendarRange, MoreHorizontal, Pencil } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ProjectMark } from '@/components/common/project-mark'
import { ProjectStatusBadge } from '@/components/common/status-badge'
import { AvatarStack } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import type { Member, Project, Task } from '@/types'
import { formatDate, projectBoardPath } from '@/utils/format'
import { calcDelivery } from '@/utils/performance'

interface Props {
  project: Project
  members: Member[]
  tasks: Task[]
  onEdit: (project: Project) => void
  onArchive: (project: Project) => void
}

function ProjectActions({
  project,
  onEdit,
  onArchive,
}: Pick<Props, 'project' | 'onEdit' | 'onArchive'>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative z-10"
          aria-label={`Actions for ${project.name}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => onEdit(project)}>
          <Pencil />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onArchive(project)}>
          {project.archived ? (
            <>
              <ArchiveRestore />
              Restore
            </>
          ) : (
            <>
              <Archive />
              Archive
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ProjectCard({ project, members, tasks, onEdit, onArchive }: Props) {
  const mine = tasks.filter((t) => t.projectId === project.id)
  const stats = calcDelivery(mine)
  const manager = members.find((m) => m.id === project.managerId)
  const team = members.filter((m) => project.memberIds.includes(m.id))
  return (
    <article className="group relative flex flex-col gap-2.5 rounded-lg border bg-card p-3 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift focus-within:ring-2 focus-within:ring-ring/70">
      <div className="flex items-start gap-2.5">
        <ProjectMark project={project} className="size-8 text-xs" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold leading-tight">
            <Link
              to={projectBoardPath(project.id)}
              className="after:absolute after:inset-0 after:rounded-lg after:content-[''] hover:text-primary focus-visible:ring-0"
            >
              {project.name}
            </Link>
          </h2>
          <p className="font-mono text-2xs text-muted-foreground">
            {project.key} · {mine.length} tasks
          </p>
        </div>
        <ProjectStatusBadge status={project.status} />
        <ProjectActions project={project} onEdit={onEdit} onArchive={onArchive} />
      </div>
      <p className="line-clamp-2 min-h-8 text-xs text-muted-foreground">{project.description}</p>
      <div>
        <div className="mb-1 flex justify-between text-2xs text-muted-foreground">
          <span>
            {stats.completedPoints}/{stats.assignedPoints} pts delivered
          </span>
          <span className="tabular font-medium text-foreground">{stats.deliveryRate}%</span>
        </div>
        <Progress
          value={stats.deliveryRate}
          tone={stats.deliveryRate >= 70 ? 'success' : 'primary'}
          label={`${project.name} progress`}
        />
      </div>
      <div className="flex items-center justify-between gap-2 border-t pt-2 text-2xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1 truncate">
          <CalendarRange className="size-3 shrink-0" aria-hidden="true" />
          {formatDate(project.startDate, 'MMM d')} → {formatDate(project.endDate, 'MMM d, yy')}
        </span>
        <span className="hidden truncate sm:inline">PM {manager?.name ?? '—'}</span>
        <AvatarStack members={team} max={3} />
      </div>
    </article>
  )
}

export function ProjectRow({ project, members, tasks, onEdit, onArchive }: Props) {
  const navigate = useNavigate()
  const stats = calcDelivery(tasks.filter((t) => t.projectId === project.id))
  const manager = members.find((m) => m.id === project.managerId)
  return (
    <tr className="cursor-pointer" onClick={() => navigate(projectBoardPath(project.id))}>
      <td>
        <Link
          to={projectBoardPath(project.id)}
          className="flex items-center gap-2 font-medium hover:text-primary"
        >
          <ProjectMark project={project} />
          <span className="truncate">{project.name}</span>
          <span className="font-mono text-2xs text-muted-foreground">{project.key}</span>
        </Link>
      </td>
      <td>
        <ProjectStatusBadge status={project.status} />
      </td>
      <td className="w-44">
        <div className="flex items-center gap-2">
          <Progress value={stats.deliveryRate} label={`${project.name} progress`} />
          <span className="tabular w-8 text-right text-xs">{stats.deliveryRate}%</span>
        </div>
      </td>
      <td className="hidden md:table-cell">{manager?.name ?? '—'}</td>
      <td className="hidden lg:table-cell">
        <AvatarStack members={members.filter((m) => project.memberIds.includes(m.id))} max={4} />
      </td>
      <td className="hidden whitespace-nowrap text-xs text-muted-foreground lg:table-cell">
        {formatDate(project.startDate, 'MMM d')} → {formatDate(project.endDate, 'MMM d, yy')}
      </td>
      <td className="w-10 text-right" onClick={(event) => event.stopPropagation()}>
        <ProjectActions project={project} onEdit={onEdit} onArchive={onArchive} />
      </td>
    </tr>
  )
}
