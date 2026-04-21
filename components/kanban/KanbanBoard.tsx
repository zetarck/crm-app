'use client'

import { useState, useCallback } from 'react'
import * as XLSX from 'xlsx'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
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

    if (activeId === overId) return

    // Check if over a column directly
    const isOverColumn = LEAD_STATUSES.some(s => s.value === overId)

    let newStatus: LeadStatus | undefined
    if (isOverColumn) {
      newStatus = overId as LeadStatus
    } else {
      const overLead = leads.find(l => l.id === overId)
      if (overLead) {
        newStatus = overLead.status
      }
    }

    if (!newStatus) return

    const currentLead = leads.find(l => l.id === activeId)
    if (!currentLead) return

    if (currentLead.status !== newStatus) {
      setLeads(prev => {
        const activeIndex = prev.findIndex(l => l.id === activeId)
        const overIndex = prev.findIndex(l => l.id === overId)

        const newLeads = [...prev]
        newLeads[activeIndex] = {
          ...newLeads[activeIndex],
          status: newStatus as LeadStatus,
          updated_at: new Date().toISOString()
        }

        if (!isOverColumn && overIndex !== -1) {
          return arrayMove(newLeads, activeIndex, overIndex)
        }

        return newLeads
      })
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveLeadId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // Find current lead to persist status
    // If it's the same column, we might want to reorder visually
    if (activeId !== overId) {
      const activeLeadState = leads.find(l => l.id === activeId)
      const overLeadState = leads.find(l => l.id === overId)

      if (activeLeadState && overLeadState && activeLeadState.status === overLeadState.status) {
        setLeads(prev => {
          const activeIndex = prev.findIndex(l => l.id === activeId)
          const overIndex = prev.findIndex(l => l.id === overId)
          if (activeIndex !== -1 && overIndex !== -1) {
            return arrayMove(prev, activeIndex, overIndex)
          }
          return prev
        })
      }
    }

    const leadToUpdate = leads.find(l => l.id === activeId)
    if (!leadToUpdate) return

    // Persist to Supabase
    try {
      await updateLeadStatus(activeId, leadToUpdate.status)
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

  const exportToCSV = () => {
    const headers = ['id', 'name', 'company', 'phone', 'email', 'source', 'status', 'created_at', 'updated_at']
    const csvRows = [headers.join(',')]

    for (const lead of leads) {
      const row = headers.map(header => {
        const val = lead[header as keyof Lead] || ''
        return `"${String(val).replace(/"/g, '""')}"`
      })
      csvRows.push(row.join(','))
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'leads.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToExcel = () => {
    const headers = ['id', 'name', 'company', 'phone', 'email', 'source', 'status', 'created_at', 'updated_at']

    const data = leads.map(lead => {
      const row: any = {}
      headers.forEach(h => {
        row[h] = lead[h as keyof Lead] || ''
      })
      return row
    })

    const worksheet = XLSX.utils.json_to_sheet(data, { header: headers })
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads")

    XLSX.writeFile(workbook, "leads.xlsx")
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-end px-6 pt-4 pb-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={exportToExcel}>
              Export as Excel
            </DropdownMenuItem>
            <DropdownMenuItem onClick={exportToCSV}>
              Export as CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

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
    </div>
  )
}
