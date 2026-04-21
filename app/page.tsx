import { getLeads } from '@/lib/actions'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'
import { LeadModal } from '@/components/leads/LeadModal'

export default async function HomePage() {
  const leads = await getLeads()

  return (
    <div className="flex flex-col h-[calc(100vh-57px)]">
      {/* Header */}
      <div className="px-6 py-5 bg-white border-b border-stone-200 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Lead Pipeline</h1>
          <p className="text-sm text-stone-500 mt-0.5">
            {leads.length} lead{leads.length !== 1 ? 's' : ''} across all stages — drag cards to update status
          </p>
        </div>
        <LeadModal mode="create" />
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard initialLeads={leads} />
      </div>
    </div>
  )
}
