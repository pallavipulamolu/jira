import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { ProjectMark } from '@/components/common/project-mark'
import { Tooltip } from '@/components/ui/tooltip'
import { useProjects } from '@/hooks/use-data'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui.store'
import { projectBoardPath } from '@/utils/format'
import { NAV_ITEMS } from './nav-items'

const linkClass = (isActive: boolean, collapsed: boolean) =>
  cn(
    'group relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white',
    isActive && 'bg-white/[0.09] text-white',
    collapsed && 'justify-center px-0',
  )

/** Animated indicator bar shown on the active item. */
const ActiveBar = ({ active }: { active: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      'absolute -left-2 top-1.5 h-5 w-[3px] origin-center rounded-r-full bg-sidebar-active transition-all duration-200',
      active ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0',
    )}
  />
)

function WithTooltip({
  collapsed,
  label,
  children,
}: {
  collapsed: boolean
  label: string
  children: React.ReactElement
}) {
  return collapsed ? (
    <Tooltip content={label} side="right">
      {children}
    </Tooltip>
  ) : (
    children
  )
}

export function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean
  onNavigate?: () => void
}) {
  const { pathname } = useLocation()
  const projects = (useProjects().data ?? []).filter((p) => !p.archived && p.status !== 'completed')
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-3">
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <WithTooltip key={to} collapsed={collapsed} label={label}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) => linkClass(isActive, collapsed)}
            >
              {({ isActive }) => (
                <>
                  <ActiveBar active={isActive} />
                  <Icon
                    className={cn(
                      'size-4 shrink-0 transition-colors',
                      isActive
                        ? 'text-sidebar-active'
                        : 'text-sidebar-muted group-hover:text-white',
                    )}
                    aria-hidden="true"
                  />
                  <span className={cn(collapsed && 'sr-only')}>{label}</span>
                </>
              )}
            </NavLink>
          </WithTooltip>
        ))}
      </nav>
      {projects.length > 0 && (
        <nav aria-label="Projects" className="flex flex-col gap-0.5">
          <p
            className={cn(
              'px-2.5 pb-1 text-2xs font-semibold uppercase tracking-wider text-sidebar-muted',
              collapsed && 'sr-only',
            )}
          >
            Projects
          </p>
          {projects.map((project) => {
            const active =
              pathname === `/projects/${project.id}` ||
              pathname.startsWith(`/projects/${project.id}/`)
            return (
              <WithTooltip key={project.id} collapsed={collapsed} label={project.name}>
                <NavLink
                  to={projectBoardPath(project.id)}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={linkClass(active, collapsed)}
                >
                  <ActiveBar active={active} />
                  <ProjectMark project={project} className="size-5 text-[9px]" />
                  <span className={cn('truncate', collapsed && 'sr-only')}>{project.name}</span>
                </NavLink>
              </WithTooltip>
            )
          })}
        </nav>
      )}
    </div>
  )
}

export function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-2 border-b border-sidebar-border px-3.5 text-white',
        collapsed && 'justify-center px-0',
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-violet-400 text-sm font-bold shadow-lift">
        D
      </span>
      <span className={cn('text-base font-semibold tracking-tight', collapsed && 'sr-only')}>
        DevSuite
      </span>
    </div>
  )
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore()
  return (
    <aside
      className={cn(
        'hidden shrink-0 flex-col bg-sidebar transition-[width] duration-300 ease-out lg:flex',
        sidebarCollapsed ? 'w-14' : 'w-56',
      )}
    >
      <Brand collapsed={sidebarCollapsed} />
      <SidebarContent collapsed={sidebarCollapsed} />
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="m-2 flex h-8 items-center justify-center gap-2 rounded-md border border-sidebar-border text-xs text-sidebar-muted transition-colors hover:bg-white/[0.06] hover:text-white"
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <>
            <PanelLeftClose className="size-4" />
            <span>Collapse</span>
          </>
        )}
      </button>
    </aside>
  )
}
