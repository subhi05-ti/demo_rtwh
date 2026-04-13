Supabase integration notes

1) Add env vars to your .env file (Vite expects VITE_ prefix):

VITE_USE_SUPABASE=true
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-public-key>

2) Create a bucket named `rooftops` (public) to store uploaded rooftop images.

3) Create a `projects` table with at least these columns:
- id (uuid, primary key, default: gen_random_uuid())
- name (text)
- primary_uses (jsonb)
- roof_area (numeric)
- rooftop_image_url (text)
- created_at (timestamp with time zone, default: now())

4) Example usage from components:

import { saveProject, uploadRooftopImage, useSupabase } from '../lib/apiClient'

// upload before saving
const result = await uploadRooftopImage(file)
const project = { name, primary_uses, roof_area: confirmedArea, rooftop_image_url: result.url }
await saveProject(project)

5) Notes:
- For auth flows, use the `supabase` client exported by `src/lib/supabaseClient.js`.
- Keep anon key and url in env and avoid committing them.
- If you don't want to use Supabase, set VITE_USE_SUPABASE=false and implement server endpoints `/api/projects` and `/api/uploads`.
