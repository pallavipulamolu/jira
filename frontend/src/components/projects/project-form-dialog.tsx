import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/common/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { PROJECT_STATUSES } from '@/constants'
import { useCreateProject, useUpdateProject } from '@/hooks/use-data'
import type { Member, Project } from '@/types'
import { isoDay, today } from '@/utils/format'

const schema = z
  .object({
    name: z.string().trim().min(3, 'Name must be at least 3 characters').max(60),
    key: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2,5}$/, 'Use 2-5 letters, e.g. ZM'),
    description: z.string().trim().min(10, 'Add a short description (10+ characters)').max(300),
    status: z.enum(['planning', 'active', 'on_hold', 'completed']),
    managerId: z.string().min(1, 'Choose a manager'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine((v) => v.endDate >= v.startDate, {
    path: ['endDate'],
    message: 'End date must be after the start date',
  })
type Values = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  members: Member[]
  project?: Project
}

export function ProjectFormDialog({ open, onOpenChange, members, project }: Props) {
  const create = useCreateProject()
  const update = useUpdateProject()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: project
      ? {
          name: project.name,
          key: project.key,
          description: project.description,
          status: project.status,
          managerId: project.managerId,
          startDate: project.startDate,
          endDate: project.endDate,
        }
      : {
          name: '',
          key: '',
          description: '',
          status: 'planning',
          managerId: members[0]?.id ?? '',
          startDate: isoDay(today()),
          endDate: '',
        },
  })

  const done = () => {
    reset()
    onOpenChange(false)
  }
  const submit = (values: Values) => {
    if (project) update.mutate({ id: project.id, patch: values }, { onSuccess: done })
    else create.mutate({ ...values, memberIds: [values.managerId] }, { onSuccess: done })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{project ? 'Edit project' : 'Create project'}</DialogTitle>
          <DialogDescription>
            {project ? 'Update project details.' : 'Set up a new workspace for your team.'}
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <FormField label="Project name" htmlFor="pf-name" error={errors.name?.message}>
              <Input id="pf-name" aria-invalid={!!errors.name} {...register('name')} />
            </FormField>
            <FormField label="Key" htmlFor="pf-key" error={errors.key?.message}>
              <Input
                id="pf-key"
                disabled={!!project}
                aria-invalid={!!errors.key}
                placeholder="ZM"
                {...register('key')}
              />
            </FormField>
          </div>
          <FormField label="Description" htmlFor="pf-desc" error={errors.description?.message}>
            <Textarea
              id="pf-desc"
              rows={3}
              aria-invalid={!!errors.description}
              {...register('description')}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Status" htmlFor="pf-status">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select
                    id="pf-status"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={PROJECT_STATUSES}
                  />
                )}
              />
            </FormField>
            <FormField
              label="Project manager"
              htmlFor="pf-manager"
              error={errors.managerId?.message}
            >
              <Controller
                control={control}
                name="managerId"
                render={({ field }) => (
                  <Select
                    id="pf-manager"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={members.map((m) => ({ value: m.id, label: m.name }))}
                  />
                )}
              />
            </FormField>
            <FormField label="Start date" htmlFor="pf-start" error={errors.startDate?.message}>
              <Input id="pf-start" type="date" {...register('startDate')} />
            </FormField>
            <FormField label="End date" htmlFor="pf-end" error={errors.endDate?.message}>
              <Input
                id="pf-end"
                type="date"
                aria-invalid={!!errors.endDate}
                {...register('endDate')}
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {project ? 'Save changes' : 'Create project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
