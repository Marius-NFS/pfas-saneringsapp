-- PFAS-saneringsapp — databaseskjema for Supabase
-- Kjør denne i Supabase-prosjektets SQL Editor (Database > SQL Editor > New query).
-- Trygt å kjøre på nytt (bruker "if not exists" / "or replace" der det er mulig).

-- ---------------------------------------------------------------------------
-- Prosjekter (ett saneringsoppdrag = ett prosjekt)
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,                 -- f.eks. "MS Nordlys – hovedtank"
  vessel text,                        -- Kunde / fartøy
  project_code text,                  -- Prosjekt-ID
  technicians text,                   -- Tekniker(e), fritekst
  project_date date,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Avkrysning + notat per sjekkpunkt.
-- item_id refererer til id-feltene i src/lib/checklist.ts (ikke en egen tabell,
-- så sjekklisten kan endres i kode uten migrering).
-- ---------------------------------------------------------------------------
create table if not exists public.checklist_state (
  project_id uuid not null references public.projects(id) on delete cascade,
  item_id text not null,
  checked boolean not null default false,
  note text not null default '',
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  primary key (project_id, item_id)
);

-- ---------------------------------------------------------------------------
-- Bilder knyttet til et sjekkpunkt. Selve filen ligger i Storage-bucketen
-- "photos"; denne raden peker til filen (storage_path) og hvem/når.
-- ---------------------------------------------------------------------------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  item_id text not null,
  storage_path text not null,
  caption text,
  uploaded_by uuid references auth.users(id),
  uploaded_at timestamptz not null default now()
);

create index if not exists photos_project_item_idx on public.photos (project_id, item_id);
create index if not exists checklist_state_project_idx on public.checklist_state (project_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Alle innloggede teknikere deler full tilgang til alle prosjekter — dette er
-- et internt verktøy for ett firma, ikke et multi-tenant produkt. Justér disse
-- policyene hvis dere senere vil begrense per tekniker/team.
-- ---------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.checklist_state enable row level security;
alter table public.photos enable row level security;

drop policy if exists "authenticated full access" on public.projects;
create policy "authenticated full access" on public.projects
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "authenticated full access" on public.checklist_state;
create policy "authenticated full access" on public.checklist_state
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "authenticated full access" on public.photos;
create policy "authenticated full access" on public.photos
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Storage: privat bucket for bilder. Filer lastes opp med sti
-- "<project_id>/<item_id>/<uuid>.jpg" og hentes ut igjen med signerte URL-er
-- (se src/lib/photos.ts), siden bucketen ikke er offentlig.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "authenticated read photos" on storage.objects;
create policy "authenticated read photos" on storage.objects
  for select
  to authenticated
  using (bucket_id = 'photos');

drop policy if exists "authenticated upload photos" on storage.objects;
create policy "authenticated upload photos" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'photos');

drop policy if exists "authenticated delete photos" on storage.objects;
create policy "authenticated delete photos" on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'photos');

-- ---------------------------------------------------------------------------
-- Begrens nye kontoer til firmaets e-postdomene. Håndheves i databasen (ikke
-- bare i appen) fordi den offentlige anon-nøkkelen alltid kan brukes til å
-- kalle Supabase sitt signup-API direkte, forbi appens eget skjema.
-- Eksisterende kontoer med annet domene påvirkes ikke, kun nye registreringer.
-- ---------------------------------------------------------------------------
create or replace function public.restrict_signup_domain()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email !~* '^[^@]+@nordicfs\.no$' then
    raise exception 'Kun e-postadresser fra @nordicfs.no kan opprette konto.';
  end if;
  return new;
end;
$$;

drop trigger if exists restrict_signup_domain_trigger on auth.users;
create trigger restrict_signup_domain_trigger
  before insert on auth.users
  for each row execute function public.restrict_signup_domain();
