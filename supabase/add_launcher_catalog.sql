-- SK Launcher: apps added from the dashboard (on top of the built-in catalog) + APK storage.
create table if not exists public.launcher_catalog (
  package_name text primary key,
  name         text not null,
  version_code bigint not null default 0,
  apk_url      text not null,
  description  text,
  created_at   timestamptz not null default now()
);
alter table public.launcher_catalog enable row level security;
-- No policies: only the server functions (service role) read/write it.
revoke all on public.launcher_catalog from anon, authenticated;

-- Public bucket for uploaded APKs (phones download them; uploads go through the server only).
insert into storage.buckets (id, name, public, file_size_limit)
values ('launcher-apks', 'launcher-apks', true, 209715200)
on conflict (id) do update set public = true, file_size_limit = 209715200;
