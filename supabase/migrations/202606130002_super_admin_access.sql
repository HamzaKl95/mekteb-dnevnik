create policy "Samo super administrator pristupa djeci"
on public.children
as restrictive
for all
to authenticated
using (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
);

create policy "Samo super administrator pristupa napretku"
on public.progress_entries
as restrictive
for all
to authenticated
using (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
);

create policy "Samo super administrator pristupa casovima"
on public.lessons
as restrictive
for all
to authenticated
using (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
);

create policy "Samo super administrator pristupa prisustvu"
on public.attendance
as restrictive
for all
to authenticated
using (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'super_admin'
);
