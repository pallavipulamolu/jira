import {
  BarChart3,
  FolderKanban,
  Home,
  LayoutDashboard,
  ListChecks,
  Plug,
  Settings,
  Timer,
} from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban, end: true },
  { to: '/boards', label: 'Boards', icon: LayoutDashboard, end: false },
  { to: '/sprints', label: 'Sprints', icon: Timer, end: false },
  { to: '/my-work', label: 'My Work', icon: ListChecks, end: false },
  { to: '/reports', label: 'Reports', icon: BarChart3, end: false },
  { to: '/integrations', label: 'Integrations', icon: Plug, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
]
