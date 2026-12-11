import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui.store'
import { NAV_ITEMS } from './nav-items'

const linkClass = (isActive: boolean, collapsed: boolean) =>
  cn(
    'group relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-sidebar-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground',
    isActive && 'bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary',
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
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-3">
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
                      isActive ? 'text-primary' : 'text-sidebar-muted group-hover:text-foreground',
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
    </div>
  )
}

/** Full lockup when expanded, square emblem when collapsed. */
export function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center border-b border-sidebar-border px-3',
        collapsed && 'justify-center px-0',
      )}
    >
      {collapsed ? (
        <img
          src="/logo.png"
          alt="Koushika Krishna Consultancy"
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-md ring-1 ring-border"
        />
      ) : (
        <img
          src="/logo-full.png"
          alt="Koushika Krishna Consultancy"
          width={176}
          height={40}
          className="h-10 w-auto max-w-full rounded-md ring-1 ring-border"
        />
      )}
    </div>
  )
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore()
  return (
    <aside
      className={cn(
        'hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out lg:flex',
        sidebarCollapsed ? 'w-14' : 'w-56',
      )}
    >
      <Brand collapsed={sidebarCollapsed} />
      <SidebarContent collapsed={sidebarCollapsed} />
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="m-2 flex h-8 items-center justify-center gap-2 rounded-md border border-sidebar-border text-xs text-sidebar-muted transition-colors hover:border-primary/50 hover:bg-primary-soft hover:text-primary"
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
