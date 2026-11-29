# Project memory

## Product intent & audience

- App originally generated/exported from Base44; being migrated to a self-managed Supabase backend.
- Audience: developer owner setting up the project for manual Supabase integration.

## Brand personality & voice

- Communication in Portuguese (pt-BR).
- Tone: direct, technical, task-oriented.

## Visual design & UX direction

- Stack: Vite + React.
- No UI/design specifics inferred yet.

## Decisions, constraints & rationale

- Remove all Base44 dependencies and API calls.
- Use `@supabase/supabase-js` directly (manual client setup).
- Env vars must use `VITE_` prefix (e.g. `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- `.env` to hold Supabase URL and anon key.
- Need to analyze existing code to infer and generate full SQL schema for Supabase tables.

## Open questions & assumptions

- Supabase credentials not yet provided (placeholder was pasted); migration blocked until supplied.
- Existing Base44 data model/schema not yet inspected; SQL script generation pending.
- Auth strategy (Supabase Auth vs. custom) unspecified.
- RLS policies and storage buckets needs not yet discussed.