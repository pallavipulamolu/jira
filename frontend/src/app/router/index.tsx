import { lazy } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { ErrorState } from '@/components/common/states'
import { AppLayout } from '@/layouts/app-layout'

const Dashboard = lazy(() => import('@/pages/dashboard'))
const Projects = lazy(() => import('@/pages/projects'))
const ProjectDetails = lazy(() => import('@/pages/project-details'))
const ProjectOverview = lazy(() => import('@/pages/project-details/overview'))
const ProjectBoard = lazy(() => import('@/pages/project-details/board-tab'))
const ProjectSprints = lazy(() => import('@/pages/project-details/sprints-tab'))
const ProjectGithub = lazy(() => import('@/pages/project-details/github-tab'))
const ProjectReports = lazy(() => import('@/pages/project-details/reports-tab'))
const ProjectSettings = lazy(() => import('@/pages/project-details/settings-tab'))
const List = lazy(() => import('@/pages/list'))
const Timeline = lazy(() => import('@/pages/timeline'))
const Calendar = lazy(() => import('@/pages/calendar'))
const Issues = lazy(() => import('@/pages/issues'))
const Backlog = lazy(() => import('@/pages/backlog'))
const Team = lazy(() => import('@/pages/team'))
const Boards = lazy(() => import('@/pages/boards'))
const Sprints = lazy(() => import('@/pages/sprints'))
const MyWork = lazy(() => import('@/pages/my-work'))
const Reports = lazy(() => import('@/pages/reports'))
const Integrations = lazy(() => import('@/pages/integrations'))
const Settings = lazy(() => import('@/pages/settings'))

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <ErrorState message="Page not found." />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'projects', element: <Projects /> },
      {
        path: 'projects/:projectId',
        element: <ProjectDetails />,
        children: [
          // A project opens on its Kanban board.
          { index: true, element: <Navigate to="board" replace /> },
          { path: 'overview', element: <ProjectOverview /> },
          { path: 'board', element: <ProjectBoard /> },
          { path: 'list', element: <List /> },
          { path: 'timeline', element: <Timeline /> },
          { path: 'calendar', element: <Calendar /> },
          { path: 'sprints', element: <ProjectSprints /> },
          { path: 'backlog', element: <Backlog /> },
          { path: 'issues', element: <Issues /> },
          { path: 'team', element: <Team /> },
          { path: 'github', element: <ProjectGithub /> },
          { path: 'reports', element: <ProjectReports /> },
          { path: 'settings', element: <ProjectSettings /> },
        ],
      },
      { path: 'boards', element: <Boards /> },
      { path: 'sprints', element: <Sprints /> },
      { path: 'my-work', element: <MyWork /> },
      { path: 'reports', element: <Reports /> },
      { path: 'integrations', element: <Integrations /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export const AppRouter = () => <RouterProvider router={router} />
