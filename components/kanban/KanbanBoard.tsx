'use client'

import { useState, useCallback } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Lead, LeadStatus } from '@/types'
import { LEAD_STATUSES } from '@/types'
import { KanbanColumn } from './KanbanColumn'
import { LeadCard } from '@/components/leads/LeadCard'
import { updateLeadStatus } from '@/lib/actions'
import { useToast } from '@/components/ui/use-toast'

interface KanbanBoardProps {
  initialLeads: Lead[]
}

export function KanbanBoard({ initialLeads }: KanbanBoardProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null)
  const { toast } = useToast()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  )

  const activeLead = leads.find(l => l.id === activeLeadId)

  const getLeadsByStatus = useCallback(
    (status: LeadStatus) => leads.filter(l => l.status === status),
    [leads]
  )

  function handleDragStart(event: DragStartEvent) {
    setActiveLeadId(event.active.id as string)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // over is a column
    const isOverColumn = LEAD_STATUSES.some(s => s.value === overId)
    if (!isOverColumn) return

    const newStatus = overId as LeadStatus
    const currentLead = leads.find(l => l.id === activeId)
    if (!currentLead || currentLead.status === newStatus) return

    setLeads(prev =>
      prev.map(l => l.id === activeId ? { ...l, status: newStatus, updated_at: new Date().toISOString() } : l)
    )
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveLeadId(null)

    if (!over) return

    const activeId = active.id as string
    const lead = leads.find(l => l.id === activeId)
    if (!lead) return

    // Persist to Supabase
    try {
      await updateLeadStatus(activeId, lead.status)
    } catch {
      toast({
        title: 'Failed to update status',
        description: 'Please try again.',
        variant: 'destructive',
      })
      // Revert
      setLeads(initialLeads)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 h-full overflow-x-auto px-6 py-5 pb-6">
        {LEAD_STATUSES.map(status => {
          const columnLeads = getLeadsByStatus(status.value)
          return (
            <SortableContext
              key={status.value}
              id={status.value}
              items={columnLeads.map(l => l.id)}
              strategy={verticalListSortingStrategy}
            >
              <KanbanColumn
                status={status}
                leads={columnLeads}
                isOver={false}
              />
            </SortableContext>
          )
        })}
      </div>

      <DragOverlay>
        {activeLead && (
          <div className="w-64 rotate-2 scale-105">
            <LeadCard lead={activeLead} isDragging />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
