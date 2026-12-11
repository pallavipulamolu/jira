import { Bell, ChevronDown, Command, LogOut, Menu, Search, Settings } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ProjectMark } from '@/components/common/project-mark'
import { StatusDot } from '@/components/common/status-badge'
import { MemberAvatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import {
  useMarkNotificationsRead,
  useMembers,
  useNotifications,
  useProfile,
  useProjects,
  useTasks,
} from '@/hooks/use-data'
import { toast } from '@/shared/toast'
import { useUiStore } from '@/stores/ui.store'
import { formatDateTime } from '@/utils/format'
import { Breadcrumbs } from './breadcrumbs'

function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { data: projects } = useProjects()
  const { data: tasks } = useTasks()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return { projects: [], tasks: [] }
    return {
      projects: (projects ?? [])
        .filter((p) => p.name.toLowerCase().includes(term) || p.key.toLowerCase().includes(term))
        .slice(0, 4),
      tasks: (tasks ?? [])
        .filter((t) => t.title.toLowerCase().includes(term) || t.key.toLowerCase().includes(term))
        .slice(0, 8),
    }
  }, [query, projects, tasks])

  const go = (path: string) => {
    setOpen(false)
    setQuery('')
    navigate(path)
  }
  const empty = results.projects.length + results.tasks.length === 0

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-8 w-full max-w-xs items-center gap-2 rounded-md border bg-surface-sunken/70 px-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-card"
      >
        <Search className="size-3.5" aria-hidden="true" />
        <span className="flex-1 truncate text-left">Search…</span>
        <kbd className="hidden items-center gap-0.5 rounded border bg-card px-1 text-2xs font-medium sm:inline-flex">
          <Command className="size-2.5" />K
        </kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[18%] max-w-md translate-y-0 p-3">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">
            Find projects and tasks by name or key.
          </DialogDescription>
          <Input
            autoFocus
            aria-label="Search projects and tasks"
            placeholder="Search projects and tasks…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
            {!query && (
              <p className="px-1 py-3 text-center text-xs text-muted-foreground">
                Type a project name, task title or key such as ZM-104.
              </p>
            )}
            {query && empty && (
              <p className="px-1 py-3 text-center text-xs text-muted-foreground">
                No results for “{query}”.
              </p>
            )}
            {results.projects.length > 0 && (
              <div>
                <p className="eyebrow px-1 pb-1">Projects</p>
                {results.projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => go(`/projects/${p.id}`)}
                    className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-sm hover:bg-accent"
                  >
                    <ProjectMark project={p} className="size-5 text-[9px]" />
                    {p.name}
                  </button>
                ))}
              </div>
            )}
            {results.tasks.length > 0 && (
              <div>
                <p className="eyebrow px-1 pb-1">Tasks</p>
                {results.tasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => go(`/projects/${t.projectId}/board?task=${t.id}`)}
                    className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-sm hover:bg-accent"
                  >
                    <StatusDot status={t.status} />
                    <span className="font-mono text-xs text-muted-foreground">{t.key}</span>
                    <span className="truncate">{t.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function NotificationsMenu() {
  const { data = [] } = useNotifications()
  const markRead = useMarkNotificationsRead()
  const unread = data.filter((item) => !item.read).length
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell className="!size-4" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary ring-2 ring-card" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-72">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        {data.length === 0 && (
          <p className="px-2 py-3 text-sm text-muted-foreground">You're all caught up.</p>
        )}
        {data.map((item) => (
          <div key={item.id} className="flex gap-2 rounded px-2 py-1.5 text-sm">
            <span
              className={`mt-1.5 size-1.5 shrink-0 rounded-full ${item.read ? 'bg-transparent' : 'bg-primary'}`}
            />
            <div>
              <p className={item.read ? 'text-muted-foreground' : 'font-medium'}>{item.message}</p>
              <p className="text-2xs text-muted-foreground">{formatDateTime(item.createdAt)}</p>
            </div>
          </div>
        ))}
        {unread > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault()
                markRead.mutate(undefined)
              }}
            >
              Mark all as read
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SettingsButton() {
  const { pathname } = useLocation()
  const active = pathname === '/settings'
  return (
    <Tooltip content="Settings">
      <Button
        asChild
        variant="ghost"
        size="icon"
        className={cn('transition-colors', active && 'bg-accent text-accent-foreground')}
      >
        <Link to="/settings" aria-label="Settings" aria-current={active ? 'page' : undefined}>
          <Settings className="!size-4 transition-transform duration-300 hover:rotate-45" />
        </Link>
      </Button>
    </Tooltip>
  )
}

function UserMenu() {
  const profile = useProfile().data
  const member = useMembers().data?.find((item) => item.id === profile?.memberId)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="User menu"
          className="group flex items-center gap-2 rounded-md p-0.5 pr-1.5 transition-colors hover:bg-primary-soft data-[state=open]:bg-primary-soft"
        >
          <MemberAvatar member={member} className="size-7" />
          <span className="hidden text-sm font-medium md:inline">{profile?.displayName}</span>
          <ChevronDown
            className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          onSelect={() =>
            toast.info('Demo mode', 'Authentication is not part of this frontend yet.')
          }
        >
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Topbar() {
  const setMobileNav = useUiStore((state) => state.setMobileNav)
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b bg-card/90 px-3 backdrop-blur lg:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open navigation"
        onClick={() => setMobileNav(true)}
      >
        <Menu className="!size-4" />
      </Button>
      <Breadcrumbs />
      <div className="flex flex-1 justify-center px-2">
        <GlobalSearch />
      </div>
      <NotificationsMenu />
      <SettingsButton />
      <UserMenu />
    </header>
  )
}
