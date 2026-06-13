# Mekteb Dnevnik

Mobilno optimizovana PWA aplikacija za privatnu evidenciju mektebske djece, napretka, časova i prisustva.

## Stack

- React 18, Vite i TypeScript
- Tailwind CSS
- Supabase Auth, Postgres i Row Level Security
- React Router
- `vite-plugin-pwa` i Workbox service worker

## Preduslovi

- Node.js 20 ili noviji
- npm
- Supabase projekat za stvarni rad
- Docker Desktop samo ako želite kompletan Supabase stack pokretati lokalno

## Brzi lokalni pregled

Iz direktorija projekta instalirajte zavisnosti:

```powershell
cd .\mekteb-dnevnik
npm install
Copy-Item .env.example .env
```

Za demo bez Supabase projekta u `.env` postavite:

```env
VITE_DEMO_MODE=true
```

Zatim pokrenite aplikaciju:

```powershell
npm run dev
```

Otvorite adresu koju Vite ispiše, obično `http://localhost:5173`. Demo prijava prihvata bilo koji ispravno formatiran email i nepraznu lozinku. Demo podaci ostaju samo u `localStorage` trenutnog preglednika.

Za macOS ili Linux kopiranje env datoteke je:

```bash
cp .env.example .env
```

## Supabase cloud setup

### 1. Kreirajte projekat

Kreirajte projekat na [Supabase Dashboardu](https://supabase.com/dashboard). Sačuvajte:

- Project Reference ID
- Project URL
- Publishable key iz **Project Settings > API Keys**

Novi projekti trebaju koristiti `sb_publishable_...` ključ. Legacy `anon` ključ je i dalje podržan kroz `VITE_SUPABASE_ANON_KEY`.

Nikada ne stavljajte `secret` ili `service_role` ključ u `.env` ove frontend aplikacije. Ti ključevi zaobilaze RLS i ne smiju biti izloženi pregledniku.

### 2. Primijenite migraciju - preporučeni CLI način

Supabase CLI se može pokretati preko `npx`; globalna instalacija putem `npm install -g supabase` nije podržana.

```powershell
npx supabase init
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

`supabase init` kreira lokalni `supabase/config.toml` i ne treba mijenjati postojeću migraciju. `db push` primjenjuje fajl:

```text
supabase/migrations/202606130001_initial_schema.sql
```

Migracija kreira tabele, indekse, strane ključeve, RLS politike i transakcijsku funkciju za čuvanje prisustva.

### 3. SQL Editor alternativa

Za jednokratni početni setup možete otvoriti **SQL Editor** u Dashboardu i izvršiti kompletan sadržaj migracijskog fajla.

Nemojte kasnije miješati ručne remote izmjene i `supabase db push` bez usklađivanja migration history tabele. Preporučeni dugoročni tok je da sve promjene baze idu kroz fajlove u `supabase/migrations`.

### 4. Kreirajte korisnika

Aplikacija nema javnu registraciju. U Supabase Dashboardu otvorite **Authentication > Users** i dodajte korisnika sa email adresom i lozinkom.

Pošto je aplikacija interna i koristi je jedan korisnik:

1. Otvorite **Authentication > Providers > Email**.
2. Isključite opciju za kreiranje novih korisnika ako ne želite javni signup.
3. U **Authentication > URL Configuration** postavite produkcijski Site URL kada aplikaciju objavite.

### 5. Podesite `.env`

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
VITE_DEMO_MODE=false
```

Za legacy projekat možete izostaviti publishable ključ i koristiti:

```env
VITE_SUPABASE_ANON_KEY=your-legacy-anon-key
```

Nakon izmjene `.env` ponovo pokrenite Vite dev server.

## Potpuno lokalni Supabase

Ovaj način zahtijeva Docker Desktop:

```powershell
npx supabase init
npx supabase start
npx supabase db reset
npx supabase status
```

Komanda `supabase status` ispisuje lokalni Project URL i publishable/anon ključ. Te vrijednosti unesite u `.env`. Lokalni Supabase Studio je obično dostupan na `http://127.0.0.1:54323`.

Za zaustavljanje servisa bez brisanja podataka:

```powershell
npx supabase stop
```

## Provjera i produkcijski build

```powershell
npm run typecheck
npm run lint
npm run build
npm run preview
```

Build generiše:

- `dist/manifest.webmanifest`
- `dist/sw.js`
- keširane statičke resurse potrebne za PWA shell

PWA instalacija radi na `localhost` ili preko HTTPS-a. Produkcijski hosting mora vraćati `index.html` za nepoznate putanje kako bi direktni React Router URL-ovi radili nakon osvježavanja stranice.

## Struktura projekta

```text
src/
  components/       zajedničke mobilne UI komponente
  contexts/         autentikacija i CRUD podatkovni sloj
  hooks/            PWA install prompt
  lib/              Supabase klijent, demo podaci i pomoćne funkcije
  pages/            ekrani i forme aplikacije
  types/            domenski i Supabase TypeScript tipovi
supabase/
  migrations/       schema, indeksi, funkcije i RLS politike
public/icons/       PWA ikonica
```

## Model sigurnosti

- Svaki red ima `user_id` vezan za `auth.users`.
- RLS dozvoljava pristup samo kada je `user_id = auth.uid()`.
- Složeni strani ključevi sprječavaju povezivanje zapisa različitih korisnika.
- Brisanjem korisnika brišu se njegovi podaci.
- Brisanjem djeteta brišu se njegov napredak i prisustvo.
- Brisanjem časa briše se povezano prisustvo.
- Zamjena prisustva radi u jednoj PostgreSQL transakciji, pa parcijalno čuvanje ne može ostaviti polovične podatke.
- Supabase API odgovori sa privatnim podacima nisu spremljeni u PWA runtime cache.

## Najčešći problemi

### Poruka "Supabase nije konfigurisan"

Provjerite da `.env` postoji u korijenu projekta, da sadrži URL i publishable ili anon ključ, te ponovo pokrenite `npm run dev`.

### Login ne uspijeva

Provjerite da korisnik postoji u **Authentication > Users**, da koristi email/password prijavu i da lozinka odgovara.

### Greška da tabela ili funkcija ne postoji

Migracija nije primijenjena ili nije završila. Pokrenite:

```powershell
npx supabase db push
```

Zatim u Dashboardu provjerite da postoje tabele `children`, `progress_entries`, `lessons`, `attendance` i funkcija `replace_lesson_attendance`.

### Aplikacija radi lokalno, ali direktni URL vraća 404

Na hostingu uključite SPA fallback/rewrite svih aplikacijskih ruta na `/index.html`.

## Službena dokumentacija

- [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)
- [Database migrations](https://supabase.com/docs/guides/deployment/database-migrations)
- [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
