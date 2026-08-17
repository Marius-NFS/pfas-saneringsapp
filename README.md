# PFAS Saneringslogg

Nettbasert feltverktøy for PFAS-saneringsoppdrag. Dekker hele oppdraget i seks
faner — Planlegging, Logistikk, Utstyr, Tanker, Rørsystemer, Dokumentasjon —
hentet fra `PFAS_Sjekkliste_Saneringsoppdrag.docx`. Teknikere krysser av,
skriver notater og laster opp bilder per sjekkpunkt; alt lagres sentralt i
Supabase og er tilgjengelig for alle innloggede teknikere og kontoret.

Bygget med Next.js (App Router) + Supabase (database, autentisering,
bildelagring), driftet på Vercel.

## Slik setter du det i drift

### 1. Opprett Supabase-prosjekt

1. Gå til [supabase.com](https://supabase.com) → **New project**.
2. Noter **Project URL** og **anon public key** (Project Settings → API) —
   disse trengs i steg 3.
3. Åpne **SQL Editor** → **New query**, lim inn hele innholdet av
   [`supabase/schema.sql`](supabase/schema.sql) og kjør den. Dette oppretter:
   - tabellene `projects`, `checklist_state`, `photos`
   - Row Level Security-policyer (alle innloggede teknikere har full tilgang)
   - en privat Storage-bucket kalt `photos` med policyer for opplasting/lesing

4. (Valgfritt, anbefalt for et internt firmaverktøy) Under **Authentication →
   Providers → Email**, vurder å skru av "Confirm email" slik at nye
   teknikere kan logge inn med én gang uten å måtte bekrefte e-post — eller
   sett opp egen SMTP under **Authentication → Emails** hvis dere vil beholde
   bekreftelse.

### 2. Kjør lokalt (valgfritt, for testing før driftsetting)

```bash
cp .env.local.example .env.local
# fyll inn NEXT_PUBLIC_SUPABASE_URL og NEXT_PUBLIC_SUPABASE_ANON_KEY fra steg 1
npm install
npm run dev
```

Åpne [http://localhost:3000](http://localhost:3000) — du blir sendt til
`/login`. Opprett en tekniker-konto der.

### 3. Deploy til Vercel

1. Push prosjektet til et GitHub-repo (eller last opp mappen direkte via
   Vercel CLI: `npx vercel`).
2. Gå til [vercel.com/new](https://vercel.com/new) og importer repoet.
3. Under **Environment Variables**, legg inn:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klikk **Deploy**. Vercel gir dere en `https://….vercel.app`-adresse teknikerne kan åpne på mobil/nettbrett i felt.

### 4. Inviter teknikere

Det finnes ingen egen admin-invitasjon i denne versjonen — hver tekniker
oppretter sin egen konto på `/login` med e-post + passord (lenken "Ny
tekniker? Opprett konto"). Alle innloggede teknikere ser og kan redigere alle
prosjekter (se merknad om RLS i `supabase/schema.sql` dersom dere senere vil
begrense dette per team).

## Struktur

- `src/lib/checklist.ts` — hele sjekklisten (alle 6 deler). Endre sjekklisten
  ved å redigere denne filen og re-deploye — ingen databasemigrering trengs,
  siden avkrysning/notater lagres på fritekst-id (`item_id`), ikke en egen
  sjekkpunkt-tabell.
- `supabase/schema.sql` — hele databaseskjemaet, kjørbart på nytt.
- `src/app/prosjekt/[id]/page.tsx` + `src/components/checklist/` — selve
  sjekklistesiden (faner, avkrysning, notater, bildeopplasting).
- Bilder komprimeres til maks 1600px bredde i nettleseren før opplasting for
  å spare lagringsplass og båndbredde, og lagres i en privat Storage-bucket.
  De vises igjen via midlertidige signerte URL-er (gyldige i 1 time).

## Begrense hvem som kan opprette konto

Nye kontoer er begrenset til e-postadresser på `@nordicfs.no` — håndhevet to
steder:

- I appen (`src/app/login/page.tsx`, konstanten `ALLOWED_SIGNUP_DOMAIN`) for
  en tydelig feilmelding med én gang.
- I databasen (`restrict_signup_domain_trigger` i `supabase/schema.sql`) som
  den faktiske sperren — nødvendig fordi den offentlige anon-nøkkelen alltid
  kan brukes til å kalle Supabase sitt signup-API direkte, uavhengig av
  appens skjema.

For å endre domenet: oppdater `ALLOWED_SIGNUP_DOMAIN` i login-siden **og**
domenet i trigger-funksjonen i `schema.sql`, kjør den oppdaterte SQL-en på
nytt i Supabase sin SQL Editor, og re-deploy appen.

## Kjente begrensninger / naturlige neste steg

- Ingen admin-rolle eller prosjekt-tilgangsstyring per tekniker/team ennå —
  alle innloggede teknikere har full tilgang til alle prosjekter.
- Ingen PDF-eksport av utfylt sjekkliste ennå (kan legges til ved behov, f.eks.
  for å sende ferdig dokumentasjon til kunde).
- Ingen offline-støtte — krever nettforbindelse i felt. Vurder dette hvis
  teknikerne ofte jobber uten dekning om bord.
