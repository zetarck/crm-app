# Pipeline CRM

A sales lead management app for consulting teams. Built with Next.js 14, Supabase, and Tailwind CSS.

## Features

- **Kanban board** — drag and drop leads across 5 pipeline stages
- **Lead management** — create and edit leads with full contact info
- **Interaction log** — track calls, emails, meetings, and notes per lead
- **Real-time updates** — status changes persist instantly to Supabase
- **Server Actions** — all database calls are server-side (no client-exposed credentials)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Backend | Supabase (PostgreSQL) |
| UI | Tailwind CSS + shadcn/ui |
| Drag & Drop | @dnd-kit/core |
| Forms | react-hook-form + zod |
| Dates | date-fns |
| Deploy | Vercel |

---

## Setup

### 1. Clone & Install

```bash
git clone <your-repo>
cd crm-app
npm install
```

### 2. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once created, go to **Settings → API**
3. Copy your **Project URL** and **anon/public key**

### 3. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run the Database Schema

1. In your Supabase project, go to **SQL Editor**
2. Open and paste the contents of `supabase/schema.sql`
3. Click **Run**

This creates:
- `leads` table with status check constraint
- `interactions` table with cascade delete
- Auto-updating `updated_at` trigger
- Row Level Security policies (open for prototype)
- Optional seed data with 5 sample leads

### 5. Start Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set the same environment variables in **Vercel Dashboard → Settings → Environment Variables**.

---

## Project Structure

```
crm-app/
├── app/
│   ├── layout.tsx           # Root layout + nav
│   ├── page.tsx             # Kanban board page
│   ├── globals.css
│   └── leads/
│       └── [id]/
│           └── page.tsx     # Lead detail + interaction timeline
├── components/
│   ├── kanban/
│   │   ├── KanbanBoard.tsx  # DnD context + state management
│   │   └── KanbanColumn.tsx # Droppable column + sortable cards
│   ├── leads/
│   │   ├── LeadCard.tsx     # Card shown in Kanban
│   │   └── LeadModal.tsx    # Create/edit dialog form
│   ├── interactions/
│   │   └── InteractionTimeline.tsx
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── actions.ts           # All Server Actions (CRUD)
│   ├── supabase.ts          # Supabase client
│   └── utils.ts             # cn() helper
├── types/
│   └── index.ts             # TypeScript types + constants
└── supabase/
    └── schema.sql           # Database schema + seed
```

---

## Usage Guide (for salespeople)

### Adding a Lead
Click **Add Lead** in the top-right. Fill in name, company, and contact details. Choose where the lead came from (source) and their current status.

### Moving Leads
Drag a lead card from one column to another. The status updates automatically — no save button needed.

### Viewing a Lead
Click the lead's name on any card. You'll see their full contact info and interaction history.

### Logging an Interaction
On the lead detail page, click **Log Interaction**. Choose the type (call, email, meeting, or note), write your notes, and save. This builds a full history of every touchpoint.

---

## Extending for Production

- **Auth**: Add Supabase Auth + row-level security per salesperson
- **Assignments**: Add `assigned_to` field on leads
- **Notifications**: Use Supabase realtime subscriptions for follow-up reminders
- **Search**: Add full-text search across leads using Supabase's `fts` column
- **Metrics**: Add a dashboard page using the existing `leads` + `interactions` data
