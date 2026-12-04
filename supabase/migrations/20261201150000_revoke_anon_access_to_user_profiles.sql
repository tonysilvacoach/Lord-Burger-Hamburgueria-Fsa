-- Anonymous visitors must not be able to create or modify authorization profiles.
-- Authenticated profile access remains unchanged pending the RLS/CRUD migration.
REVOKE ALL PRIVILEGES ON TABLE public.users FROM anon;
