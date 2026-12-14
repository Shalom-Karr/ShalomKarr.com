-- SK Launcher: remote uninstall list + phone details (IMEI, serial, battery...) per phone.
alter table public.launcher_devices add column if not exists uninstall jsonb not null default '[]'::jsonb;
alter table public.launcher_devices add column if not exists details jsonb not null default '{}'::jsonb;
