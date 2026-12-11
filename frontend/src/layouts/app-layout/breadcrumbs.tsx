import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useProjects } from '@/hooks/use-data'
import { NAV_ITEMS } from './nav-items'

const TAB_LABELS: Record<string, string> = {
  overview: 'Overview',
  board: 'Board',
  list: 'List',
  timeline: 'Timeline',
  calendar: 'Calendar',
  sprints: 'Sprints',
  backlog: 'Backlog',
  issues: 'Issues',
  team: 'Team',
  github: 'GitHub',
  reports: 'Reports',
  settings: 'Settings',
}

/** Page titles live here instead of in large in-page headings. */
export function Breadcrumbs() {
  const { pathname } = useLocation()
  const projects = useProjects().data ?? []
  const parts = pathname.split('/').filter(Boolean)
  const crumbs: { label: string; to?: string }[] = []

  if (parts.length === 0) crumbs.push({ label: 'Home' })
  else if (parts[0] === 'projects' && parts[1]) {
    const project = projects.find((p) => p.id === parts[1])
    crumbs.push(
      { label: 'Projects', to: '/projects' },
      { label: project?.name ?? 'Project', to: parts[2] ? `/projects/${parts[1]}` : undefined },
    )
    if (parts[2]) crumbs.push({ label: TAB_LABELS[parts[2]] ?? parts[2] })
  } else {
    crumbs.push({ label: NAV_ITEMS.find((item) => item.to === `/${parts[0]}`)?.label ?? parts[0] })
  }

  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 text-sm sm:flex">
      {crumbs.map((crumb, index) => (
        <Fragment key={`${crumb.label}-${index}`}>
          {index > 0 && (
            <ChevronRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          {crumb.to ? (
            <Link
              to={crumb.to}
              className="truncate text-muted-foreground transition-colors hover:text-foreground"
            >
              {crumb.label}
            </Link>
          ) : (
            <span
              aria-current={index === crumbs.length - 1 ? 'page' : undefined}
              className="truncate font-semibold"
            >
              {crumb.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}
