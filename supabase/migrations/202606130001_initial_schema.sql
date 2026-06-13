create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.children (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ime_prezime text not null check (char_length(trim(ime_prezime)) > 0),
  grupa text not null check (char_length(trim(grupa)) > 0),
  status text not null default 'aktivan' check (status in ('aktivan', 'pauzira', 'neaktivan')),
  datum_upisa date not null default current_date,
  kontakt_roditelja text not null default '',
  opsta_napomena text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.progress_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  child_id uuid not null,
  datum date not null default current_date,
  oblast text not null check (oblast in ('Sufara', 'Sure', 'Dove', 'Namaz', 'Ilmihal', 'Ahlak', 'Ostalo')),
  trenutno_gradivo text not null check (char_length(trim(trenutno_gradivo)) > 0),
  sta_je_preslo text not null default '',
  sljedece_za_nauciti text not null default '',
  ocjena_napomena text not null default '',
  posebna_napomena text not null default '',
  created_at timestamptz not null default now(),
  constraint progress_child_owner_fk foreign key (child_id, user_id)
    references public.children(id, user_id) on delete cascade
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  datum date not null default current_date,
  grupa text not null check (char_length(trim(grupa)) > 0),
  tema_casa text not null check (char_length(trim(tema_casa)) > 0),
  domaci_zadatak text not null default '',
  opsta_napomena text not null default '',
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null,
  child_id uuid not null,
  status text not null default 'prisutan' check (status in ('prisutan', 'odsutan', 'kasnio', 'opravdano')),
  napomena text not null default '',
  created_at timestamptz not null default now(),
  constraint attendance_lesson_owner_fk foreign key (lesson_id, user_id)
    references public.lessons(id, user_id) on delete cascade,
  constraint attendance_child_owner_fk foreign key (child_id, user_id)
    references public.children(id, user_id) on delete cascade,
  unique (lesson_id, child_id)
);

create index children_user_id_idx on public.children(user_id);
create index children_group_status_idx on public.children(user_id, grupa, status);
create index progress_child_date_idx on public.progress_entries(child_id, datum desc);
create index progress_user_date_idx on public.progress_entries(user_id, datum desc);
create index lessons_user_date_idx on public.lessons(user_id, datum desc);
create index attendance_lesson_idx on public.attendance(lesson_id);
create index attendance_child_idx on public.attendance(child_id);

create trigger children_set_updated_at
before update on public.children
for each row execute function public.set_updated_at();

alter table public.children enable row level security;
alter table public.progress_entries enable row level security;
alter table public.lessons enable row level security;
alter table public.attendance enable row level security;

create policy "Korisnik upravlja svojom djecom"
on public.children for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Korisnik upravlja svojim napretkom"
on public.progress_entries for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Korisnik upravlja svojim casovima"
on public.lessons for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Korisnik upravlja svojim prisustvom"
on public.attendance for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create or replace function public.replace_lesson_attendance(
  p_lesson_id uuid,
  p_entries jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.lessons
    where id = p_lesson_id
      and user_id = (select auth.uid())
  ) then
    raise exception 'Cas nije dostupan.' using errcode = '42501';
  end if;

  delete from public.attendance
  where lesson_id = p_lesson_id
    and user_id = (select auth.uid());

  insert into public.attendance (user_id, lesson_id, child_id, status, napomena)
  select
    (select auth.uid()),
    p_lesson_id,
    (entry ->> 'child_id')::uuid,
    entry ->> 'status',
    coalesce(entry ->> 'napomena', '')
  from jsonb_array_elements(coalesce(p_entries, '[]'::jsonb)) as entry;
end;
$$;

revoke all on public.children from anon;
revoke all on public.progress_entries from anon;
revoke all on public.lessons from anon;
revoke all on public.attendance from anon;

grant select, insert, update, delete on public.children to authenticated;
grant select, insert, update, delete on public.progress_entries to authenticated;
grant select, insert, update, delete on public.lessons to authenticated;
grant select, insert, update, delete on public.attendance to authenticated;

revoke all on function public.replace_lesson_attendance(uuid, jsonb) from public;
grant execute on function public.replace_lesson_attendance(uuid, jsonb) to authenticated;
