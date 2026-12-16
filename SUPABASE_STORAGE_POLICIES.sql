-- ============================================================================
-- Avengers Holidays — Supabase Storage policies
-- Buckets: happyclient, gallery, photos
--
-- RUN ORDER (Dashboard → SQL Editor):
--   0. Create the three buckets first and mark them PUBLIC (public read).
--   1. Run this whole file.
--   2. Bootstrap the writer allow-list (see STEP 3 at the bottom) with the
--      email addresses of the Supabase accounts used by Admin and Staff.
--
-- SECURITY MODEL
--   • Anyone (including anonymous visitors) may READ images: the site uses
--     public object URLs. This matches the existing behaviour and is required
--     by the public Gallery / Happy Clients / Packages / Destinations pages.
--   • Only explicitly authorised Supabase accounts (Admin / Staff) may
--     INSERT, UPDATE or DELETE objects.
--   • Anonymous callers are denied every write (no `TO anon` write policies).
--   • Testers are a FIREBASE-ONLY role. AdminAuthContext never creates a
--     Supabase session for a tester, and testers must never be added to
--     `public.storage_writers`. Even if a tester somehow obtained a Supabase
--     session, these policies deny the write because the email is not in the
--     allow-list. Tester = read-only, exactly like the Firebase rules.
--
-- The `photos` bucket is shared by four folders:
--     photos/packages/*
--     photos/destinations/*
--     photos/reviews/*
--     photos/route-destinations/*
-- The bucket-level policies below cover all four prefixes.
-- ============================================================================

-- ── Writer allow-list ──────────────────────────────────────────────────────
-- Service-role managed: RLS is enabled and NO policies are created, so the
-- table is invisible/immutable to anon and authenticated clients. The
-- SECURITY DEFINER function can still read it inside the storage policies.

create table if not exists public.storage_writers (
  email text primary key,
  note  text
);

alter table public.storage_writers enable row level security;
revoke all on public.storage_writers from anon, authenticated;

create or replace function public.is_storage_writer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    -- Preferred: explicit role claim on the Supabase user.
    coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'), false)
    -- Fallback: email explicitly allow-listed for storage writes.
    or exists (
      select 1
      from public.storage_writers w
      where lower(w.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

revoke all on function public.is_storage_writer() from public;
grant execute on function public.is_storage_writer() to anon, authenticated;

-- ── Reset old policies (idempotent re-runs) ────────────────────────────────

drop policy if exists "Public read happyclient" on storage.objects;
drop policy if exists "Public read gallery" on storage.objects;
drop policy if exists "Public read photos" on storage.objects;

drop policy if exists "Authorised upload happyclient" on storage.objects;
drop policy if exists "Authorised upload gallery" on storage.objects;
drop policy if exists "Authorised upload photos" on storage.objects;

drop policy if exists "Authorised update happyclient" on storage.objects;
drop policy if exists "Authorised update gallery" on storage.objects;
drop policy if exists "Authorised update photos" on storage.objects;

drop policy if exists "Authorised delete happyclient" on storage.objects;
drop policy if exists "Authorised delete gallery" on storage.objects;
drop policy if exists "Authorised delete photos" on storage.objects;

-- Remove legacy broad policies from earlier deployments if they still exist.
drop policy if exists "Authenticated upload happyclient" on storage.objects;
drop policy if exists "Authenticated upload gallery" on storage.objects;
drop policy if exists "Authenticated update happyclient" on storage.objects;
drop policy if exists "Authenticated update gallery" on storage.objects;
drop policy if exists "Authenticated delete happyclient" on storage.objects;
drop policy if exists "Authenticated delete gallery" on storage.objects;

-- ── Public read (required for public image URLs) ───────────────────────────

create policy "Public read happyclient"
on storage.objects for select
using (bucket_id = 'happyclient');

create policy "Public read gallery"
on storage.objects for select
using (bucket_id = 'gallery');

create policy "Public read photos"
on storage.objects for select
using (bucket_id = 'photos');

-- ── Authorised writes (Admin / Staff only) ─────────────────────────────────
-- No TO anon/authenticated clause means the policy applies to every role, but
-- `is_storage_writer()` is false for anonymous requests (auth.jwt() is null).
-- Adding `TO authenticated` would be equivalent; the explicit function check
-- is what keeps testers read-only.

create policy "Authorised upload happyclient"
on storage.objects for insert
with check (bucket_id = 'happyclient' and public.is_storage_writer());

create policy "Authorised upload gallery"
on storage.objects for insert
with check (bucket_id = 'gallery' and public.is_storage_writer());

create policy "Authorised upload photos"
on storage.objects for insert
with check (bucket_id = 'photos' and public.is_storage_writer());

create policy "Authorised update happyclient"
on storage.objects for update
using (bucket_id = 'happyclient' and public.is_storage_writer())
with check (bucket_id = 'happyclient' and public.is_storage_writer());

create policy "Authorised update gallery"
on storage.objects for update
using (bucket_id = 'gallery' and public.is_storage_writer())
with check (bucket_id = 'gallery' and public.is_storage_writer());

create policy "Authorised update photos"
on storage.objects for update
using (bucket_id = 'photos' and public.is_storage_writer())
with check (bucket_id = 'photos' and public.is_storage_writer());

create policy "Authorised delete happyclient"
on storage.objects for delete
using (bucket_id = 'happyclient' and public.is_storage_writer());

create policy "Authorised delete gallery"
on storage.objects for delete
using (bucket_id = 'gallery' and public.is_storage_writer());

create policy "Authorised delete photos"
on storage.objects for delete
using (bucket_id = 'photos' and public.is_storage_writer());

-- ============================================================================
-- STEP 3 — BOOTSTRAP THE ALLOW-LIST (run once, then review)
--
-- Option A (recommended): add the specific Supabase accounts used by Admin
-- and Staff. Testers must NEVER be added here.
--
--   insert into public.storage_writers (email, note)
--   values
--     ('admin@avengersholidays.in', 'Admin — full write'),
--     ('staff@avengersholidays.in', 'Staff — full write')
--   on conflict (email) do nothing;
--
-- Option B (one-time migration): preserve every Supabase account that can
-- already upload today, then remove any testers manually.
--
--   insert into public.storage_writers (email, note)
--   select email, 'bootstrapped from auth.users'
--   from auth.users
--   where email is not null
--   on conflict (email) do nothing;
--
-- Option C: set `app_metadata.role` to "admin" or "staff" on the Supabase
-- user (Authentication → Users → Edit). The function accepts that claim even
-- when the email is not in storage_writers.
--
-- Verify:
--   select * from public.storage_writers;
--   -- must NOT contain any tester address.
-- ============================================================================
