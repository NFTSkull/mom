-- Ejecutar una sola vez en nom035-production (agblifmcnhfvyrfvkubf).
-- Idempotente; no borra ni crea expedientes y no toca NOM-035 laboral.
begin;
create table if not exists public.clinical_anamnesis (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  form_version text not null check (form_version = 'anamnesis-adulto-v1'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  submitted_at timestamptz,
  patient_name text check (char_length(patient_name) <= 300),
  answers jsonb,
  consent_at timestamptz,
  consent_version text,
  consent_text text,
  disclaimer_text text,
  notice_url text,
  clinician_notes jsonb not null default '{}'::jsonb check (jsonb_typeof(clinician_notes)='object' and octet_length(clinician_notes::text)<=20000),
  reviewed_at timestamptz,
  check (expires_at > created_at),
  check (not (revoked_at is not null and submitted_at is not null)),
  check ((submitted_at is null and answers is null and patient_name is null and consent_at is null and consent_version is null and consent_text is null and disclaimer_text is null and notice_url is null) or
    (submitted_at is not null and answers is not null and jsonb_typeof(answers)='object' and octet_length(answers::text)<=65536 and patient_name is not null and consent_at is not null and consent_version is not null and consent_text is not null and disclaimer_text is not null and notice_url is not null)),
  check (reviewed_at is null or submitted_at is not null)
);
create index if not exists clinical_anamnesis_owner_created_idx on public.clinical_anamnesis(owner_id,created_at desc);
alter table public.clinical_anamnesis enable row level security;
alter table public.clinical_anamnesis force row level security;
revoke all on table public.clinical_anamnesis from public, anon, authenticated, service_role;
grant select, insert, update on table public.clinical_anamnesis to service_role;
create table if not exists public.clinical_notice_versions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  responsible_name text not null check (char_length(trim(responsible_name)) between 3 and 200),
  professional_address text not null check (char_length(trim(professional_address)) between 10 and 600),
  contact_channel text not null check (char_length(trim(contact_channel)) between 5 and 500),
  created_at timestamptz not null default now()
);
create index if not exists clinical_notice_versions_owner_created_idx on public.clinical_notice_versions(owner_id,created_at desc);
alter table public.clinical_notice_versions enable row level security;
alter table public.clinical_notice_versions force row level security;
revoke all on table public.clinical_notice_versions from public, anon, authenticated, service_role;
grant select, insert on table public.clinical_notice_versions to service_role;
commit;
SELECT c.relname AS tabla,
       c.relrowsecurity AS rls,
       c.relforcerowsecurity AS rls_forzada,
       has_table_privilege('anon', c.oid, 'SELECT') AS lectura_anon,
       has_table_privilege('authenticated', c.oid, 'SELECT') AS lectura_autenticado
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('clinical_anamnesis', 'clinical_notice_versions')
ORDER BY c.relname;
