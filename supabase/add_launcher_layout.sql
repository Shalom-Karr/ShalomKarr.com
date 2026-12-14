-- SK Launcher: home menu + "All apps" list set from the dashboard.
alter table public.launcher_devices add column if not exists layout jsonb;
