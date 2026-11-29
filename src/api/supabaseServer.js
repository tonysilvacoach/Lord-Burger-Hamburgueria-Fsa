import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const serviceRoleKey = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = import.meta.env.SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || (!serviceRoleKey && !anonKey)) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY/SUPABASE_ANON_KEY in env");
}

// Prefer the service role key on the server (bypasses RLS for server functions).
// Falls back to anon if the service role key is not configured.
export const supabaseServer = createClient(supabaseUrl, serviceRoleKey || anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export default supabaseServer;
