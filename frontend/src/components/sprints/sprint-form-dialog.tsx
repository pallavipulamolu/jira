import { zodResolver } from '@hookform/resolvers/zod'
import { addDays } from 'date-fns'
import { useForm } from 'react-hook-form'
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
import { useCreateSprint } from '@/hooks/use-data'
import { isoDay, today } from '@/utils/format'

const schema = z
  .object({
    name: z.string().trim().min(2, 'Name is required').max(60),
    goal: z.string().trim().min(5, 'Describe the sprint goal').max(300),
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
  projectId: string
  suggestedName: string
  suggestedStart: string
}

export function SprintFormDialog({
  open,
  onOpenChange,
  projectId,
  suggestedName,
  suggestedStart,
}: Props) {
  const create = useCreateSprint(projectId)
  const start = suggestedStart || isoDay(today())
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      name: suggestedName,
      goal: '',
      startDate: start,
      endDate: isoDay(addDays(new Date(start), 6)),
    },
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create weekly sprint</DialogTitle>
          <DialogDescription>Plan a sprint, then add tasks from the backlog.</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit((v) =>
            create.mutate(v, {
              onSuccess: () => {
                reset()
                onOpenChange(false)
              },
            }),
          )}
          className="space-y-4"
        >
          <FormField label="Sprint name" htmlFor="sprint-name" error={errors.name?.message}>
            <Input id="sprint-name" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField label="Sprint goal" htmlFor="sprint-goal" error={errors.goal?.message}>
            <Textarea
              id="sprint-goal"
              rows={3}
              aria-invalid={!!errors.goal}
              {...register('goal')}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Start date" htmlFor="sprint-start" error={errors.startDate?.message}>
              <Input id="sprint-start" type="date" {...register('startDate')} />
            </FormField>
            <FormField label="End date" htmlFor="sprint-end" error={errors.endDate?.message}>
              <Input
                id="sprint-end"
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
            <Button type="submit" disabled={create.isPending}>
              Create sprint
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
