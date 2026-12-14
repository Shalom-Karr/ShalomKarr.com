-- SK Launcher: phone number, installed apps and blocked apps per phone (website control).
alter table public.launcher_devices add column if not exists phone text;
alter table public.launcher_devices add column if not exists installed jsonb not null default '[]'::jsonb;
alter table public.launcher_devices add column if not exists blocked jsonb not null default '[]'::jsonb;
