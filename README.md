# Harvest Tracker

**Why I built this:** I grow produce in my San Diego garden to donate to local food banks. I wanted a simple way to log each harvest and see how much actually reaches the people who need it, and to build the kind of dependable tool small community organizations often can't afford to commission.

**Live demo:** https://your-app.vercel.app
Harvest Tracker screens: login, harvests, food banks, and totals(docs/screenshots.png)

A small web app for logging garden harvests and tracking what gets donated to local food banks.

**Stack:** React, TypeScript, Vite, Supabase (Postgres + Auth + row-level security)

## Features
- Log harvests (date, crop, weight, notes)
- Keep a list of food banks with drop-off hours and accepted items
- Log donations against a harvest and a food bank
- Totals dashboard: lbs harvested, lbs donated, and a breakdown by crop

## Setup
1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and fill in your project URL and anon key
   (Project Settings → API).
4. Install and run:
   ```bash
   npm install
   npm run dev
   ```

## Deploy
Push to GitHub, import the repo in Vercel or Netlify, and add the two
`VITE_SUPABASE_*` environment variables.

## Roadmap
- CSV export for food bank reporting
- Public impact page
- Multi-user and multi-organization support
