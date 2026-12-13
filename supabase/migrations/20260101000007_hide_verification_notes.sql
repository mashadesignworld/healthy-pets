-- =====================================================================
-- Healthy Pets, migration 7: keep internal breeder verification notes private
-- Row Level Security works per row, not per column, so logged-out visitors could otherwise
-- read `verification_notes` through the API. Column privileges close that gap.
-- (Staff are logged in, so they keep full access.)
-- =====================================================================
revoke select on public.breeders from anon;
grant select (id, name, location, description, is_verified, verified_at, is_active, created_at, updated_at)
  on public.breeders to anon;
