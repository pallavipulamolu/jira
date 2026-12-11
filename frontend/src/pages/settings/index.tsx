import { zodResolver } from '@hookform/resolvers/zod'
import { Bell, Database, GitBranch, Folder, User, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { FormField } from '@/components/common/form-field'
import { Panel } from '@/components/common/panel'
import { ProjectMark } from '@/components/common/project-mark'
import { ProjectStatusBadge } from '@/components/common/status-badge'
import { ErrorState, PageLoading } from '@/components/common/states'
import { ProjectFormDialog } from '@/components/projects/project-form-dialog'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { MemberAvatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  useArchiveProject,
  useMembers,
  useProfile,
  useProjects,
  useResetDemoData,
  useUpdateNotificationPrefs,
  useUpdateProfile,
} from '@/hooks/use-data'
import { cn } from '@/lib/utils'
import type { NotificationPrefs, Project, UserProfile } from '@/types'

const profileSchema = z.object({
  displayName: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email'),
  timezone: z.string().trim().min(1, 'Timezone is required'),
})
type ProfileValues = z.infer<typeof profileSchema>

function ProfileForm({ profile }: { profile: UserProfile }) {
  const update = useUpdateProfile()
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: profile })
  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => update.mutate(v))}
      className="max-w-md space-y-3"
    >
      <FormField label="Display name" htmlFor="pr-name" error={errors.displayName?.message}>
        <Input id="pr-name" {...register('displayName')} />
      </FormField>
      <FormField label="Email" htmlFor="pr-email" error={errors.email?.message}>
        <Input id="pr-email" type="email" {...register('email')} />
      </FormField>
      <FormField label="Timezone" htmlFor="pr-tz" error={errors.timezone?.message}>
        <Input id="pr-tz" {...register('timezone')} />
      </FormField>
      <Button type="submit" disabled={!isDirty || update.isPending}>
        Save profile
      </Button>
    </form>
  )
}

const PREF_LABELS: { key: keyof NotificationPrefs; label: string; hint: string }[] = [
  { key: 'taskAssigned', label: 'Task assigned to me', hint: 'When someone assigns you a task' },
  { key: 'taskCommented', label: 'Comments', hint: 'When someone comments on your task' },
  { key: 'sprintDeadline', label: 'Sprint deadlines', hint: 'A reminder before a sprint ends' },
  { key: 'githubActivity', label: 'GitHub activity', hint: 'Commits and PRs linked to your tasks' },
  { key: 'weeklyDigest', label: 'Weekly digest', hint: 'A summary email every Monday' },
]

function NotificationSettings({ prefs }: { prefs: NotificationPrefs }) {
  const update = useUpdateNotificationPrefs()
  return (
    <ul className="max-w-xl divide-y rounded-md border">
      {PREF_LABELS.map(({ key, label, hint }) => (
        <li key={key} className="flex items-center justify-between gap-4 px-3 py-2">
          <div>
            <p id={`pref-${key}`} className="text-sm font-medium">
              {label}
            </p>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>
          <Switch
            aria-labelledby={`pref-${key}`}
            checked={prefs[key]}
            onCheckedChange={(checked) => update.mutate({ ...prefs, [key]: checked })}
          />
        </li>
      ))}
    </ul>
  )
}

const SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'projects', label: 'Projects', icon: Folder },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'github', label: 'GitHub', icon: GitBranch },
  { id: 'data', label: 'Demo data', icon: Database },
]

export default function SettingsPage() {
  const profile = useProfile()
  const projects = useProjects()
  const members = useMembers()
  const archive = useArchiveProject()
  const reset = useResetDemoData()
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState<Project | undefined>()
  const [confirmReset, setConfirmReset] = useState(false)
  const section = SECTIONS.find((s) => s.id === params.get('section'))?.id ?? 'profile'

  if (profile.isLoading || projects.isLoading || members.isLoading) return <PageLoading rows={1} />
  if (!profile.data || projects.isError || members.isError)
    return <ErrorState onRetry={() => window.location.reload()} />
  const current = SECTIONS.find((s) => s.id === section)

  return (
    <div className="grid gap-3 md:grid-cols-[176px_1fr]">
      <nav
        aria-label="Settings sections"
        className="flex gap-1 overflow-x-auto md:flex-col md:self-start md:rounded-lg md:border md:bg-card md:p-1.5 md:shadow-card"
      >
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? 'page' : undefined}
            onClick={() => setParams({ section: id }, { replace: true })}
            className={cn(
              'flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
              section === id && 'bg-accent text-accent-foreground',
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
      <div className="min-w-0 space-y-3">
        {section === 'profile' && (
          <Panel title={current?.label}>
            <ProfileForm profile={profile.data} />
          </Panel>
        )}
        {section === 'projects' && (
          <Panel
            title="Project settings"
            description="Edit details or archive and restore projects."
            flush
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Status</th>
                  <th className="w-40" />
                </tr>
              </thead>
              <tbody>
                {(projects.data ?? []).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="flex items-center gap-2 font-medium">
                        <ProjectMark project={p} />
                        {p.name}
                        {p.archived && (
                          <span className="text-xs font-normal text-muted-foreground">
                            Archived
                          </span>
                        )}
                      </span>
                    </td>
                    <td>
                      <ProjectStatusBadge status={p.status} />
                    </td>
                    <td className="text-right">
                      <Button size="sm" variant="outline" onClick={() => setEditing(p)}>
                        Edit
                      </Button>{' '}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => archive.mutate({ id: p.id, archived: !p.archived })}
                      >
                        {p.archived ? 'Restore' : 'Archive'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}
        {section === 'team' && (
          <Panel
            title="Team settings"
            description="Manage project membership from each project's Team tab."
            flush
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Projects</th>
                </tr>
              </thead>
              <tbody>
                {(members.data ?? []).map((m) => (
                  <tr key={m.id}>
                    <td>
                      <span className="flex items-center gap-2 font-medium">
                        <MemberAvatar member={m} />
                        {m.name}
                      </span>
                    </td>
                    <td className="text-muted-foreground">{m.email}</td>
                    <td>{m.role}</td>
                    <td className="tabular">
                      {(projects.data ?? []).filter((p) => p.memberIds.includes(m.id)).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}
        {section === 'notifications' && (
          <Panel title="Notification preferences">
            <NotificationSettings prefs={profile.data.notifications} />
          </Panel>
        )}
        {section === 'github' && (
          <Panel title="GitHub integration" description="Repositories are connected per project.">
            <p className="mb-3 max-w-xl text-sm text-muted-foreground">
              GitHub data is currently demo data. OAuth and webhooks will be configured here once
              the backend exists.
            </p>
            <Button asChild variant="outline">
              <Link to="/integrations">Manage integrations</Link>
            </Button>
          </Panel>
        )}
        {section === 'data' && (
          <Panel title="Demo data" description="Everything is stored in this browser only.">
            <Button variant="destructive" onClick={() => setConfirmReset(true)}>
              Reset demo data
            </Button>
          </Panel>
        )}
      </div>
      <ProjectFormDialog
        key={editing?.id ?? 'none'}
        open={!!editing}
        onOpenChange={(o) => {
          if (!o) setEditing(undefined)
        }}
        members={members.data ?? []}
        project={editing}
      />
      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        destructive
        confirmLabel="Reset"
        title="Reset demo data?"
        description="All local changes will be replaced with the original sample data."
        onConfirm={() => reset.mutate(undefined)}
      />
    </div>
  )
}
