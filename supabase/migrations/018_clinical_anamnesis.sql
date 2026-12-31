-- Additive clinical workspace. No NOM-035 rows, scores, roles or grants changed.
-- Reviewed by CI in a disposable database before production activation.
-- This migration does not enable the clinical feature or change NOM-035 data.
begin;
create table public.clinical_anamnesis (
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
create index clinical_anamnesis_owner_created_idx on public.clinical_anamnesis(owner_id,created_at desc);
alter table public.clinical_anamnesis enable row level security;
alter table public.clinical_anamnesis force row level security;
revoke all on table public.clinical_anamnesis from public, anon, authenticated, service_role;
grant select, insert, update on table public.clinical_anamnesis to service_role;
commit;
