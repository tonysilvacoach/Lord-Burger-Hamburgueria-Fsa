-- Keep profile reads for session hydration, but prevent clients from
-- inserting, modifying, or deleting authorization profiles directly.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.users FROM authenticated;
