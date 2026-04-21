'use client'

import Link from 'next/link'
import { Building2, Phone, Mail, MessageSquare } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Lead } from '@/types'
import { LEAD_STATUSES } from '@/types'
import { cn } from '@/lib/utils'

interface LeadCardProps {
  lead: Lead
  isDragging?: boolean
}

export function LeadCard({ lead, isDragging }: LeadCardProps) {
  const statusMeta = LEAD_STATUSES.find(s => s.value === lead.status)
  const lastActivity = formatDistanceToNow(new Date(lead.updated_at), { addSuffix: true })

  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-stone-200 p-3.5 shadow-sm',
        'hover:border-indigo-300 hover:shadow-md transition-all duration-150 cursor-grab active:cursor-grabbing',
        isDragging && 'shadow-xl border-indigo-400 rotate-1 scale-105 opacity-95'
      )}
    >
      {/* Name + company */}
      <div className="mb-2.5">
        <Link
          href={`/leads/${lead.id}`}
          onClick={(e) => e.stopPropagation()}
          className="font-medium text-stone-900 text-sm hover:text-indigo-600 transition-colors leading-snug line-clamp-1"
        >
          {lead.name}
        </Link>
        <div className="flex items-center gap-1 mt-0.5">
          <Building2 className="w-3 h-3 text-stone-400 flex-shrink-0" />
          <span className="text-xs text-stone-500 truncate">{lead.company}</span>
        </div>
      </div>

      {/* Contact chips */}
      <div className="flex items-center gap-2 mb-3">
        {lead.phone && (
          <span className="inline-flex items-center gap-1 text-xs text-stone-500 bg-stone-50 rounded px-1.5 py-0.5">
            <Phone className="w-3 h-3" />
            <span className="hidden sm:inline">Phone</span>
          </span>
        )}
        {lead.email && (
          <span className="inline-flex items-center gap-1 text-xs text-stone-500 bg-stone-50 rounded px-1.5 py-0.5">
            <Mail className="w-3 h-3" />
            <span className="hidden sm:inline">Email</span>
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2.5 border-t border-stone-100">
        <span className={cn(
          'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
          statusMeta?.color
        )}>
          {statusMeta?.label}
        </span>
        <span className="text-xs text-stone-400">{lastActivity}</span>
      </div>
    </div>
  )
}
