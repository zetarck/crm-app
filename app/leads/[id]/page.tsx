import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Building2, Phone, Mail, Globe } from 'lucide-react'
import { getLeadById } from '@/lib/actions'
import { LeadModal } from '@/components/leads/LeadModal'
import { InteractionTimeline } from '@/components/interactions/InteractionTimeline'
import { LEAD_STATUSES, LEAD_SOURCES } from '@/types'
import { format } from 'date-fns'

interface Props {
  params: { id: string }
}

export default async function LeadDetailPage({ params }: Props) {
  const lead = await getLeadById(params.id)
  if (!lead) notFound()

  const statusMeta = LEAD_STATUSES.find(s => s.value === lead.status)
  const sourceMeta = LEAD_SOURCES.find(s => s.value === lead.source)

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Back nav */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to pipeline
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lead info card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-stone-200 p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-lg font-semibold text-stone-900">{lead.name}</h1>
                <p className="text-stone-500 text-sm mt-0.5">{lead.company}</p>
              </div>
              <LeadModal mode="edit" lead={lead} />
            </div>

            {/* Status badge */}
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusMeta?.color}`}>
              {statusMeta?.label}
            </span>

            {/* Contact info */}
            <div className="mt-5 space-y-3">
              {lead.phone && (
                <div className="flex items-center gap-2.5 text-sm text-stone-600">
                  <Phone className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <a href={`tel:${lead.phone}`} className="hover:text-indigo-600 transition-colors">
                    {lead.phone}
                  </a>
                </div>
              )}
              {lead.email && (
                <div className="flex items-center gap-2.5 text-sm text-stone-600">
                  <Mail className="w-4 h-4 text-stone-400 flex-shrink-0" />
                  <a href={`mailto:${lead.email}`} className="hover:text-indigo-600 transition-colors truncate">
                    {lead.email}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2.5 text-sm text-stone-600">
                <Globe className="w-4 h-4 text-stone-400 flex-shrink-0" />
                <span>Source: {sourceMeta?.label}</span>
              </div>
            </div>

            {/* Dates */}
            <div className="mt-5 pt-5 border-t border-stone-100 space-y-2">
              <div className="flex justify-between text-xs text-stone-400">
                <span>Created</span>
                <span>{format(new Date(lead.created_at), 'MMM d, yyyy')}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-400">
                <span>Last updated</span>
                <span>{format(new Date(lead.updated_at), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interaction timeline */}
        <div className="lg:col-span-2">
          <InteractionTimeline
            leadId={lead.id}
            initialInteractions={lead.interactions || []}
          />
        </div>
      </div>
    </div>
  )
}
