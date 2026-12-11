# DevSuite (frontend)

Project management for development teams: projects, weekly sprints, Kanban boards, team workload,
GitHub activity and delivery reports. Runs entirely in the browser on a local mock data layer.

## Run

```bash
yarn install
yarn dev        # http://localhost:5173
yarn build      # type-check + production build
yarn lint       # oxlint
yarn format     # prettier
```

Copy `.env.example` to `.env` if you need to change configuration. No secrets belong in this app.

## Stack
React 19, TypeScript (strict), Vite, Tailwind CSS 3 with shadcn/ui-style components (Radix), React Router,
TanStack Query, Zustand, React Hook Form + Zod, Recharts, dnd-kit, Axios, Orval, Lucide.

## Architecture
- `src/data` seed data and a localStorage-backed mock database (Settings → Reset demo data restores it).
- `src/services` async service functions that read/write the mock DB. **Swap these for real API calls** (or Orval hooks) to go live; the hooks in `src/hooks/use-data.ts` are the only consumers.
- `src/hooks` TanStack Query hooks; every mutation refreshes all queries.
- `src/utils/performance.ts` delivery metrics (story points, task status) and GitHub activity metrics (commits, PRs) are computed separately and are never merged into one score.
- `src/generated/api` is reserved for Orval output (`yarn api:generate` from `openapi.json`) and is excluded from lint.
- `src/stores` Zustand for UI state only (sidebar, toasts); server state lives in TanStack Query.

## GitHub integration status
All GitHub data (repositories, commits, pull requests) is **demo data** and labelled as such in the UI.
OAuth and webhooks are not implemented; `src/services/github.service.ts` documents the intended swap.

## Sprint carry-over
Completing a sprint never marks unfinished tasks as done. The dialog lists incomplete tasks; each is carried to a
planned sprint or returned to the backlog. The sprint's planned/completed points are snapshotted for history.

## Notes
- Orval is pinned to 7.x because newer versions require Node 22+.
- Authentication is out of scope; the current user is fixed to the first member.

## Design system
Tokens live in `src/styles/globals.css` (HSL CSS variables) and `tailwind.config.ts` (type scale, radius, shadows).
Spacing is deliberately compact: panels use `p-3`, pages `p-3/p-4`, controls are 32px (`h-8`) or 28px (`h-7`).
Semantic status colors: green = done, blue = in progress, amber = in review, gray = to do, red = critical/overdue
(`STATUS_META` in `src/constants`). Shared building blocks: `Panel`, `StatTile`, `Toolbar`, `Segmented`, `PriorityIcon`,
`TaskTable`. Pages have no large intro headings; the page title lives in the header breadcrumbs.

## Project workspace
Opening a project lands on its Kanban board. Tabs: Overview, Board, List, Timeline, Calendar, Sprints, Backlog, Issues,
Team, GitHub, Reports, Settings. Task dependencies and milestones feed the Timeline; "issues" are bug-labelled or
high/critical priority tasks. Changing the seed schema bumps `DB_VERSION`, which resets saved demo data once.
