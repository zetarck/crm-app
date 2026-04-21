'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import type { Lead, LeadStatus, Interaction } from '@/types'

// ─── Validation Schemas ───────────────────────────────────────────────────────

const leadSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  company: z.string().min(1, 'Company is required').max(100),
  phone: z.string().optional().nullable(),
  email: z.string().email('Invalid email').optional().nullable().or(z.literal('')),
  source: z.enum(['referral', 'website', 'linkedin', 'cold_call', 'event', 'unknown']),
  status: z.enum(['new', 'contacted', 'proposal_sent', 'closed_won', 'lost']),
})

const interactionSchema = z.object({
  lead_id: z.string().uuid(),
  type: z.enum(['call', 'email', 'meeting', 'note']),
  notes: z.string().min(1, 'Notes are required').max(2000),
})

// ─── Lead Actions ─────────────────────────────────────────────────────────────

export async function getLeads(): Promise<Lead[]> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Lead[]
}

export async function getLeadById(id: string): Promise<Lead | null> {
  const { data, error } = await supabase
    .from('leads')
    .select('*, interactions(*)')
    .eq('id', id)
    .order('created_at', { referencedTable: 'interactions', ascending: false })
    .single()

  if (error) return null
  return data as Lead
}

export async function createLead(formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    company: formData.get('company') as string,
    phone: formData.get('phone') as string || null,
    email: formData.get('email') as string || null,
    source: formData.get('source') as string,
    status: formData.get('status') as string,
  }

  const parsed = leadSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const payload = {
    ...parsed.data,
    email: parsed.data.email === '' ? null : parsed.data.email,
  }

  const { error } = await supabase.from('leads').insert(payload)
  if (error) return { error: { _server: [error.message] } }

  revalidatePath('/')
  return { success: true }
}

export async function updateLead(id: string, formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    company: formData.get('company') as string,
    phone: formData.get('phone') as string || null,
    email: formData.get('email') as string || null,
    source: formData.get('source') as string,
    status: formData.get('status') as string,
  }

  const parsed = leadSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const payload = {
    ...parsed.data,
    email: parsed.data.email === '' ? null : parsed.data.email,
  }

  const { error } = await supabase.from('leads').update(payload).eq('id', id)
  if (error) return { error: { _server: [error.message] } }

  revalidatePath('/')
  revalidatePath(`/leads/${id}`)
  return { success: true }
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  const { error } = await supabase
    .from('leads')
    .update({ status })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/')
}

export async function deleteLead(id: string) {
  const { error } = await supabase.from('leads').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/')
  return { success: true }
}

// ─── Interaction Actions ──────────────────────────────────────────────────────

export async function getInteractions(leadId: string): Promise<Interaction[]> {
  const { data, error } = await supabase
    .from('interactions')
    .select('*')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Interaction[]
}

export async function createInteraction(formData: FormData) {
  const raw = {
    lead_id: formData.get('lead_id') as string,
    type: formData.get('type') as string,
    notes: formData.get('notes') as string,
  }

  const parsed = interactionSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { error } = await supabase.from('interactions').insert(parsed.data)
  if (error) return { error: { _server: [error.message] } }

  revalidatePath(`/leads/${raw.lead_id}`)
  revalidatePath('/')
  return { success: true }
}

export async function deleteInteraction(id: string, leadId: string) {
  const { error } = await supabase.from('interactions').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath(`/leads/${leadId}`)
  return { success: true }
}
