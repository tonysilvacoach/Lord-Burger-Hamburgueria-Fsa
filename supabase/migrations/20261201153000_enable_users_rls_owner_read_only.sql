-- Enable row-level security on authorization profiles.
-- A signed-in user may read only their own profile. Client-side writes are denied.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_anon_select ON public.users;
DROP POLICY IF EXISTS users_delete_admin ON public.users;
DROP POLICY IF EXISTS users_insert ON public.users;
DROP POLICY IF EXISTS users_select ON public.users;
DROP POLICY IF EXISTS users_update ON public.users;
DROP POLICY IF EXISTS users_select_own ON public.users;

CREATE POLICY users_select_own
  ON public.users
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()::text) = id);

REVOKE ALL PRIVILEGES ON TABLE public.users FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.users FROM authenticated;
GRANT SELECT ON TABLE public.users TO authenticated;
