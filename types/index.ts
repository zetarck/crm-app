export type LeadStatus = 'new' | 'contacted' | 'proposal_sent' | 'closed_won' | 'lost'
export type InteractionType = 'call' | 'email' | 'meeting' | 'note'
export type LeadSource = 'referral' | 'website' | 'linkedin' | 'cold_call' | 'event' | 'unknown'

export interface Lead {
  id: string
  name: string
  company: string
  phone: string | null
  email: string | null
  source: LeadSource
  status: LeadStatus
  created_at: string
  updated_at: string
  interactions?: Interaction[]
}

export interface Interaction {
  id: string
  lead_id: string
  type: InteractionType
  notes: string | null
  created_at: string
}

export const LEAD_STATUSES: { value: LeadStatus; label: string; color: string }[] = [
  { value: 'new', label: 'New', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  { value: 'contacted', label: 'Contacted', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  { value: 'proposal_sent', label: 'Proposal Sent', color: 'bg-neutral-900 text-white border-neutral-900' },
  { value: 'closed_won', label: 'Closed Won', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'lost', label: 'Lost', color: 'bg-red-50 text-red-700 border-red-200' },
]

export const INTERACTION_TYPES: { value: InteractionType; label: string }[] = [
  { value: 'call', label: 'Phone Call' },
  { value: 'email', label: 'Email' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'note', label: 'Note' },
]

export const LEAD_SOURCES: { value: LeadSource; label: string }[] = [
  { value: 'referral', label: 'Referral' },
  { value: 'website', label: 'Website' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'cold_call', label: 'Cold Call' },
  { value: 'event', label: 'Event' },
  { value: 'unknown', label: 'Unknown' },
]
