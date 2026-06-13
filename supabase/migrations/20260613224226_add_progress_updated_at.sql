alter table public.progress_entries
add column if not exists updated_at timestamptz not null default now();

drop trigger if exists progress_entries_set_updated_at on public.progress_entries;

create trigger progress_entries_set_updated_at
before update on public.progress_entries
for each row execute function public.set_updated_at();
