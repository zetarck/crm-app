-- CRM Schema for consulting firm lead management
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Leads table
create table if not exists leads (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  company text not null,
  phone text,
  email text,
  source text default 'unknown',
  status text not null default 'new' check (status in ('new', 'contacted', 'proposal_sent', 'closed_won', 'lost')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Interactions table
create table if not exists interactions (
  id uuid primary key default uuid_generate_v4(),
  lead_id uuid not null references leads(id) on delete cascade,
  type text not null check (type in ('call', 'email', 'meeting', 'note')),
  notes text,
  created_at timestamptz default now()
);

-- Auto-update updated_at on leads
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger leads_updated_at
  before update on leads
  for each row execute function update_updated_at();

-- Indexes for performance
create index if not exists interactions_lead_id_idx on interactions(lead_id);
create index if not exists leads_status_idx on leads(status);
create index if not exists leads_created_at_idx on leads(created_at desc);

-- Row Level Security (optional for prototype — disable for internal use)
alter table leads enable row level security;
alter table interactions enable row level security;

-- Allow all operations for anon (prototype mode — no auth)
create policy "Allow all on leads" on leads for all using (true) with check (true);
create policy "Allow all on interactions" on interactions for all using (true) with check (true);

-- Sample seed data (optional)
insert into leads (name, company, phone, email, source, status) values
  ('María González', 'TechStartup CL', '+56 9 1234 5678', 'maria@techstartup.cl', 'referral', 'new'),
  ('Carlos Mendoza', 'Retail Corp', '+56 9 8765 4321', 'cmendoza@retailcorp.cl', 'website', 'contacted'),
  ('Ana Silva', 'Mining SA', '+56 9 5555 0000', 'asilva@miningsa.cl', 'linkedin', 'proposal_sent'),
  ('Roberto Fuentes', 'Agro Chile', '+56 9 1111 2222', 'rfuentes@agrochile.cl', 'cold_call', 'closed_won'),
  ('Isabella Vargas', 'Fintech Co', '+56 9 3333 4444', 'ivargas@fintechco.cl', 'referral', 'lost');
