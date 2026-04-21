'use client'

import { useDroppable, useDndContext } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Lead, LeadStatus } from '@/types'
import { LeadCard } from '@/components/leads/LeadCard'
import { cn } from '@/lib/utils'

interface StatusMeta {
  value: LeadStatus
  label: string
  color: string
}

interface KanbanColumnProps {
  status: StatusMeta
  leads: Lead[]
}

const COLUMN_ACCENT: Record<LeadStatus, string> = {
  new: 'border-t-slate-400',
  contacted: 'border-t-blue-400',
  proposal_sent: 'border-t-amber-400',
  closed_won: 'border-t-emerald-400',
  lost: 'border-t-red-400',
}

export function KanbanColumn({ status, leads }: KanbanColumnProps) {
  const { setNodeRef, isOver: droppableIsOver } = useDroppable({ id: status.value })
  const { over } = useDndContext()

  const isOverCard = leads.some(l => l.id === over?.id)
  const isHighlighted = droppableIsOver || isOverCard

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col w-64 flex-shrink-0 rounded-xl border-2 border-t-4 bg-stone-100/80 transition-colors',
        COLUMN_ACCENT[status.value],
        isHighlighted ? 'bg-indigo-50 border-indigo-200' : 'border-stone-200'
      )}
    >
      {/* Column header */}
      <div className="px-3 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-stone-700">{status.label}</span>
          <span className={cn(
            'text-xs font-medium px-1.5 py-0.5 rounded-full',
            leads.length > 0 ? 'bg-stone-200 text-stone-600' : 'bg-stone-100 text-stone-400'
          )}>
            {leads.length}
          </span>
        </div>
      </div>

      {/* Cards */}
      <div className="kanban-column flex-1 overflow-y-auto px-2.5 pb-3 space-y-2.5 min-h-16">
        {leads.map(lead => (
          <SortableLeadCard key={lead.id} lead={lead} />
        ))}
        {leads.length === 0 && (
          <div className="flex items-center justify-center h-20 rounded-lg border-2 border-dashed border-stone-200">
            <p className="text-xs text-stone-400">Drop leads here</p>
          </div>
        )}
      </div>
    </div>
  )
}

function SortableLeadCard({ lead }: { lead: Lead }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <LeadCard lead={lead} isDragging={isDragging} />
    </div>
  )
}
