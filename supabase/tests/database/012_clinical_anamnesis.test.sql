-- Clinical intake: database isolation and integrity. Synthetic fixtures only.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

select has_table('public','clinical_anamnesis','Independent clinical table exists');
select ok((select relrowsecurity and relforcerowsecurity from pg_class
  where oid='public.clinical_anamnesis'::regclass),'RLS enabled and forced');

select ok(not has_table_privilege(r,'public.clinical_anamnesis',p),
  r||' has no direct '||p)
from unnest(array['anon','authenticated']) r
cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p;

select ok(has_table_privilege('service_role','public.clinical_anamnesis',p),
  'Backend may '||p)
from unnest(array['SELECT','INSERT','UPDATE']) p;
select ok(not has_table_privilege('service_role','public.clinical_anamnesis','DELETE'),
  'Backend does not have direct DELETE');
select is((select count(*)::int from pg_policies
  where schemaname='public' and tablename='clinical_anamnesis'),0,
  'No permissive direct-access policies');
select is((select count(*)::int from pg_constraint
  where conrelid='public.clinical_anamnesis'::regclass and contype='f'
  and confrelid<>'auth.users'::regclass),0,
  'No foreign keys to worker or evaluation data');

-- Local test fixtures; no patient data.
insert into auth.users (
  instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,
  raw_app_meta_data,raw_user_meta_data,created_at,updated_at
) values (
  '00000000-0000-0000-0000-000000000000',
  'a0180000-0000-4000-8000-000000000001',
  'authenticated','authenticated','clinical-fixture@pgtap.nom035.local',
  '',now(),'{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,now(),now()
);
insert into public.clinical_anamnesis(id,owner_id,token_hash,form_version,expires_at)
values ('a0180000-0000-4000-8000-000000000002',
  'a0180000-0000-4000-8000-000000000001',repeat('a',64),
  'anamnesis-adulto-v1',now()+interval '7 days');

select throws_ok($$update public.clinical_anamnesis set submitted_at=now()
  where id='a0180000-0000-4000-8000-000000000002'$$,
  '23514',null,'Cannot submit without answers and recorded consent');
select throws_ok($$update public.clinical_anamnesis set reviewed_at=now()
  where id='a0180000-0000-4000-8000-000000000002'$$,
  '23514',null,'Cannot review an unsubmitted invitation');
select throws_ok($$update public.clinical_anamnesis set token_hash='raw-token'
  where id='a0180000-0000-4000-8000-000000000002'$$,
  '23514',null,'Rejects unhashed invitation tokens');

select lives_ok($$update public.clinical_anamnesis
  set submitted_at=now(),patient_name='Fixture',answers='{"name":"Fixture"}'::jsonb,
  consent_at=now(),consent_version='test',consent_text='Test',disclaimer_text='Test',
  notice_url='https://example.invalid/privacy'
  where id='a0180000-0000-4000-8000-000000000002'
    and submitted_at is null and revoked_at is null and expires_at>now()$$,
  'Valid consented submission accepted');

with updated as (update public.clinical_anamnesis
    set patient_name='Second attempt'
    where id='a0180000-0000-4000-8000-000000000002'
      and submitted_at is null and revoked_at is null and expires_at>now()
    returning id)
select is((select count(*)::int from updated),0,'One-use conditional update rejects replay');

select throws_ok($$update public.clinical_anamnesis set revoked_at=now()
  where id='a0180000-0000-4000-8000-000000000002'$$,
  '23514',null,'Submitted record cannot be revoked');
select has_table('public','clinical_notice_versions','Independent notice table exists');
select ok((select relrowsecurity and relforcerowsecurity from pg_class
  where oid='public.clinical_notice_versions'::regclass),'Notice RLS enabled and forced');
select ok(not has_table_privilege(r,'public.clinical_notice_versions',p),
  r||' has no direct notice '||p)
from unnest(array['anon','authenticated']) r
cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p;
select ok(has_table_privilege('service_role','public.clinical_notice_versions','SELECT')
  and has_table_privilege('service_role','public.clinical_notice_versions','INSERT')
  and not has_table_privilege('service_role','public.clinical_notice_versions','UPDATE')
  and not has_table_privilege('service_role','public.clinical_notice_versions','DELETE'),
  'Notice versions are append-only through backend grants');

select * from finish();
rollback;
