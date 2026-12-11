import { Check, ChevronsUpDown } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ProjectMark } from '@/components/common/project-mark'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useProjects } from '@/hooks/use-data'

/** Compact dropdown in the workspace header; switching keeps the current tab (e.g. Timeline). */
export function ProjectSwitcher({ currentId }: { currentId: string }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const projects = (useProjects().data ?? []).filter((p) => !p.archived || p.id === currentId)
  const tab = pathname.split('/')[3] || 'board'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Switch project"
          className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronsUpDown className="size-3.5" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>Switch project</DropdownMenuLabel>
        {projects.map((project) => (
          <DropdownMenuItem
            key={project.id}
            onSelect={() => {
              if (project.id !== currentId) navigate(`/projects/${project.id}/${tab}`)
            }}
          >
            <ProjectMark project={project} className="size-5 text-[9px]" />
            <span className="flex-1 truncate">{project.name}</span>
            {project.id === currentId && <Check className="text-primary" aria-label="Current" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
