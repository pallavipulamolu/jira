import { FolderKanban, Home, LayoutDashboard, Plug, Timer } from 'lucide-react'

/** Global sidebar. Settings lives in the header; My Work and Reports remain routable but are not in the sidebar. */
export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban, end: false },
  { to: '/boards', label: 'Boards', icon: LayoutDashboard, end: false },
  { to: '/sprints', label: 'Sprints', icon: Timer, end: false },
  { to: '/integrations', label: 'Integrations', icon: Plug, end: false },
]

/** Titles for top-level routes, including ones that are not in the sidebar. */
export const PAGE_TITLES: Record<string, string> = {
  ...Object.fromEntries(NAV_ITEMS.map((item) => [item.to.slice(1), item.label])),
  'my-work': 'My Work',
  reports: 'Reports',
  settings: 'Settings',
}
