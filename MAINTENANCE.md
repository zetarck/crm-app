1. Run Locally & Redeploy
## Run locally
```bash
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm install
npm run dev                  # opens at http://localhost:3000
```
Requires Node.js 18+. Get your Supabase credentials from supabase.com → your project → Settings → API.

## Redeploy after a change
```bash
git add .
git commit -m "describe your change"
git push
```
Vercel detects the push and redeploys automatically. No other steps needed.

## Adding a new feature.
Example: Add priority field to each lead
1. Database — run in Supabase SQL Editor:

ALTER TABLE leads ADD COLUMN priority TEXT DEFAULT 'medium'
     CHECK (priority IN ('high', 'medium', 'low'));

2. Types — add 'high' | 'medium' | 'low' to the Lead type in types/index.ts and a PRIORITIES constant.
3. Form — add a <Select> field for priority in components/leads/LeadModal.tsx (same pattern as the existing status field).
4. Action — add priority to the Zod schema and the insert/update payload in lib/actions.ts.

You can use the MAPS framework initial used in the prompt to generate the new feature. The steps I wrote above are just an example of how you can do it.
## Prompt format for new features
MISSION:
[Short description of the feature]
ACTION:
[Detailed description of the feature]
PARTS:
[List of components/files to modify]
SCOPE:
[List of constraints and limitations]

## Risks and limitations
1. No login - Consider adding a login with supabase which is quite straightforward to implement.
2. Supabase currently in free tier mode - Consider upgrading to a paid plan if you need more features.
3. No automated backups - Consider setting up automated backups for your database.
4. Single shared workspaces, no per user view - it can be implemented as a feature

## Handoff
- Pay the Vercel and Supabase bills (both have free tiers that cover this app).
- Never delete the GitHub repo
- If the app goes offline, check the Supabase dashboard first — the free-tier project may be paused. 
- For Vercel errors, check the Deployments tab 
- Do not change environment variables unless a developer instructs you to.

## Who to hire if something breaks
A Next.js / React freelancer for front-end changes, or a Supabase / PostgreSQL developer for database work. 

## Access and credentials to hand over:
1. GitHub repository URL
2. Vercel account login
3. Supabase project credentials
4. .env.local file
5. Supabase dashboard access
6. This file


