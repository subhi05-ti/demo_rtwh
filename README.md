# RWH Prototype

This is the rainwater-harvesting (RWH) prototype frontend built with React + Vite + Tailwind.

Quick start (Windows / PowerShell):

1. Install dependencies

```powershell
pnpm install
```

2. Run dev server

```powershell
pnpm run dev
# open http://localhost:5173 or the port shown by Vite (it may pick a different port)
```

3. Build for production and preview locally

```powershell
pnpm run build
pnpm run preview
# preview will serve the built app (default port 4173 or what Vite prints)
```

Environment

Create a `.env` file in the project root if you want to enable Supabase or other integrations. See `.env.example`.

Notes

- The project includes a lightweight `src/lib/apiClient.js` that will use Supabase when `VITE_USE_SUPABASE=true` and a valid `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` are present. Otherwise it falls back to REST endpoints `/api/uploads` and `/api/projects`.
- To run a local Supabase integration, set the Vite env variables and create the `rooftops` bucket and `projects` table as described in `SUPABASE.md`.

Prototype purpose and alignment

This prototype demonstrates an on-spot assessment tool for rooftop rainwater harvesting (RTRWH) and artificial recharge (AR). It focuses on UI/UX, data flow, and example outputs (feasibility indicators, suggested system types, and size estimates) rather than a fully production backend. The following non-functional areas are documented in `PROTOTYPE_NOTES.md`.

SIH Demo Quick Notes (for jury/mentor):

- Who we are: Team RWH — this prototype is built for Smart India Hackathon to demonstrate rapid site assessments and system suggestions.
- Key demo flow to show:
	1. Start -> Project Details -> Location -> Rooftop Upload (photo or satellite)
	2. Confirm detected roof area -> View harvestable volume card -> System Recommendations
	3. Explain anonymized pricing and next steps (local engineering review, procurement)
- Things to highlight during presentation:
	- Deferred roof measurement (user-first UX) and editable detected area.
	- Demo-only outputs (harvestable volume and recharge sizing) are illustrative; we show methodology not final design.
	- Supabase integration is ready to enable with env variables; backend tasks are listed in `SUPABASE.md`.

Use this README as your runbook for the live demo; keep `.env` values handy if you want to show Supabase-backed saves.
