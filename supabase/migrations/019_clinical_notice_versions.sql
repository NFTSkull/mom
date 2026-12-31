-- Immutable professional privacy information; no patient answers.
begin;
create table public.clinical_notice_versions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  responsible_name text not null check (char_length(trim(responsible_name)) between 3 and 200),
  professional_address text not null check (char_length(trim(professional_address)) between 10 and 600),
  contact_channel text not null check (char_length(trim(contact_channel)) between 5 and 500),
  created_at timestamptz not null default now()
);
create index clinical_notice_versions_owner_created_idx on public.clinical_notice_versions(owner_id,created_at desc);
alter table public.clinical_notice_versions enable row level security;
alter table public.clinical_notice_versions force row level security;
revoke all on table public.clinical_notice_versions from public, anon, authenticated, service_role;
grant select, insert on table public.clinical_notice_versions to service_role;
commit;
