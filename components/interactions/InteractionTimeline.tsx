'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Phone, Mail, Users, FileText, Loader2, Trash2, Plus, ChevronDown } from 'lucide-react'
import { format } from 'date-fns'
import { createInteraction, deleteInteraction } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { INTERACTION_TYPES } from '@/types'
import type { Interaction, InteractionType } from '@/types'
import { cn } from '@/lib/utils'

const ICONS: Record<InteractionType, React.ReactNode> = {
  call: <Phone className="w-3.5 h-3.5" />,
  email: <Mail className="w-3.5 h-3.5" />,
  meeting: <Users className="w-3.5 h-3.5" />,
  note: <FileText className="w-3.5 h-3.5" />,
}

const ICON_COLORS: Record<InteractionType, string> = {
  call: 'bg-green-100 text-green-600',
  email: 'bg-blue-100 text-blue-600',
  meeting: 'bg-purple-100 text-purple-600',
  note: 'bg-stone-100 text-stone-600',
}

const schema = z.object({
  type: z.enum(['call', 'email', 'meeting', 'note']),
  notes: z.string().min(1, 'Notes are required'),
})

type FormValues = z.infer<typeof schema>

interface InteractionTimelineProps {
  leadId: string
  initialInteractions: Interaction[]
}

export function InteractionTimeline({ leadId, initialInteractions }: InteractionTimelineProps) {
  const [interactions, setInteractions] = useState<Interaction[]>(initialInteractions)
  const [showForm, setShowForm] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'call', notes: '' },
  })

  const onSubmit = (data: FormValues) => {
    const formData = new FormData()
    formData.set('lead_id', leadId)
    formData.set('type', data.type)
    formData.set('notes', data.notes)

    startTransition(async () => {
      const result = await createInteraction(formData)
      if (result.error) {
        toast({ title: 'Error', description: 'Could not log interaction.', variant: 'destructive' })
        return
      }

      // Optimistic update
      const newInteraction: Interaction = {
        id: crypto.randomUUID(),
        lead_id: leadId,
        type: data.type,
        notes: data.notes,
        created_at: new Date().toISOString(),
      }
      setInteractions(prev => [newInteraction, ...prev])
      reset()
      setShowForm(false)
      toast({ title: 'Interaction logged!' })
    })
  }

  const handleDelete = (id: string) => {
    setDeletingId(id)
    startTransition(async () => {
      const result = await deleteInteraction(id, leadId)
      if (result.error) {
        toast({ title: 'Error', description: 'Could not delete interaction.', variant: 'destructive' })
      } else {
        setInteractions(prev => prev.filter(i => i.id !== id))
      }
      setDeletingId(null)
    })
  }

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-semibold text-stone-900">Interaction Log</h2>
          <p className="text-sm text-stone-500 mt-0.5">
            {interactions.length} recorded interaction{interactions.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          size="sm"
          className={cn(
            'gap-1.5 transition-colors',
            showForm
              ? 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          )}
        >
          {showForm ? (
            <><ChevronDown className="w-3.5 h-3.5" /> Cancel</>
          ) : (
            <><Plus className="w-3.5 h-3.5" /> Log Interaction</>
          )}
        </Button>
      </div>

      {/* New interaction form */}
      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mb-6 p-4 bg-stone-50 rounded-lg border border-stone-200 space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Type</Label>
              <Select
                value={watch('type')}
                onValueChange={(v) => setValue('type', v as InteractionType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INTERACTION_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label>Notes</Label>
              <Textarea
                placeholder="Describe what happened, next steps, key points discussed..."
                rows={3}
                {...register('notes')}
                className={errors.notes ? 'border-red-300' : ''}
              />
              {errors.notes && <p className="text-xs text-red-500 mt-1">{errors.notes.message}</p>}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => { setShowForm(false); reset() }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      )}

      {/* Timeline */}
      {interactions.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-5 h-5 text-stone-400" />
          </div>
          <p className="text-stone-500 text-sm">No interactions yet</p>
          <p className="text-stone-400 text-xs mt-1">Log your first call, email, or meeting above</p>
        </div>
      ) : (
        <div className="space-y-0">
          {interactions.map((interaction, index) => (
            <div key={interaction.id} className="flex gap-3 group">
              {/* Timeline line */}
              <div className="flex flex-col items-center">
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                  ICON_COLORS[interaction.type]
                )}>
                  {ICONS[interaction.type]}
                </div>
                {index < interactions.length - 1 && (
                  <div className="w-px flex-1 bg-stone-100 my-2" />
                )}
              </div>

              {/* Content */}
              <div className={cn('pb-4 flex-1', index === interactions.length - 1 ? '' : '')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-stone-700 capitalize">
                      {INTERACTION_TYPES.find(t => t.value === interaction.type)?.label}
                    </span>
                    <span className="text-xs text-stone-400">
                      {format(new Date(interaction.created_at), 'MMM d, yyyy · h:mm a')}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDelete(interaction.id)}
                    disabled={deletingId === interaction.id}
                    className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-red-400 transition-all p-0.5 flex-shrink-0"
                  >
                    {deletingId === interaction.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Trash2 className="w-3.5 h-3.5" />
                    }
                  </button>
                </div>
                {interaction.notes && (
                  <p className="mt-1 text-sm text-stone-600 leading-relaxed bg-stone-50 rounded-lg px-3 py-2 border border-stone-100">
                    {interaction.notes}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
