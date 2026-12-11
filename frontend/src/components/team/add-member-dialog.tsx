import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { MEMBER_ROLES } from '@/constants'
import { useAddProjectMember, useInviteMember } from '@/hooks/use-data'
import type { Member, MemberRole, Project } from '@/types'

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email'),
  role: z.enum(['Project Manager', 'Tech Lead', 'Developer', 'QA Engineer', 'Designer']),
})
type Values = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project
  allMembers: Member[]
}

export function AddMemberDialog({ open, onOpenChange, project, allMembers }: Props) {
  const add = useAddProjectMember()
  const invite = useInviteMember()
  const [existing, setExisting] = useState('')
  const available = allMembers.filter((m) => !project.memberIds.includes(m.id))
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', role: 'Developer' },
  })
  const close = () => {
    reset()
    setExisting('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add team member</DialogTitle>
          <DialogDescription>
            Add someone from the workspace, or create a new member.
          </DialogDescription>
        </DialogHeader>
        {available.length > 0 && (
          <div className="space-y-2">
            <FormField label="Existing workspace member" htmlFor="am-existing">
              <Select
                id="am-existing"
                value={existing}
                onValueChange={setExisting}
                placeholder="Select a person"
                options={available.map((m) => ({ value: m.id, label: `${m.name} · ${m.role}` }))}
              />
            </FormField>
            <Button
              disabled={!existing || add.isPending}
              onClick={() =>
                add.mutate({ id: project.id, memberId: existing }, { onSuccess: close })
              }
            >
              Add to project
            </Button>
            <p className="pt-2 text-center text-xs text-muted-foreground">or create a new member</p>
          </div>
        )}
        <form
          noValidate
          className="mt-2 space-y-3"
          onSubmit={handleSubmit((v) =>
            invite.mutate(
              { ...v, role: v.role as MemberRole },
              {
                onSuccess: (members) => {
                  const created = members[members.length - 1]
                  if (created) add.mutate({ id: project.id, memberId: created.id })
                  close()
                },
              },
            ),
          )}
        >
          <FormField label="Full name" htmlFor="am-name" error={errors.name?.message}>
            <Input id="am-name" {...register('name')} />
          </FormField>
          <FormField label="Email" htmlFor="am-email" error={errors.email?.message}>
            <Input id="am-email" type="email" {...register('email')} />
          </FormField>
          <FormField label="Role" htmlFor="am-role">
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <Select
                  id="am-role"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={MEMBER_ROLES.map((r) => ({ value: r, label: r }))}
                />
              )}
            />
          </FormField>
          <DialogFooter>
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={invite.isPending}>
              Create and add
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
