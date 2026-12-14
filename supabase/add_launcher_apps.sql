-- SK Launcher remote apps: which catalog apps each phone should install.
-- Edited only through /api/launcher/apps (admin login); the table stays service-role only.
alter table public.launcher_devices add column if not exists apps jsonb not null default '[]'::jsonb;
