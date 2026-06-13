alter policy "Samo super administrator pristupa djeci"
on public.children
using (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
);

alter policy "Samo super administrator pristupa napretku"
on public.progress_entries
using (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
);

alter policy "Samo super administrator pristupa casovima"
on public.lessons
using (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
);

alter policy "Samo super administrator pristupa prisustvu"
on public.attendance
using (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
)
with check (
  lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'hamza_klopic@hotmail.com'
  and coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'super_admin'
);
