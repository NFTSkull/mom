-- Proposed production migration; validate against live function definitions before applying.
-- Only administrator read access; at AAL1 restrict all three RPCs to anonymous complaints.
-- No report data, worker data, or evaluation data changes.
begin;
CREATE OR REPLACE FUNCTION public.admin_list_complaints(p_status text DEFAULT NULL::text, p_complaint_type text DEFAULT NULL::text, p_folio text DEFAULT NULL::text, p_page integer DEFAULT 1, p_page_size integer DEFAULT 20)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_page int := greatest(coalesce(p_page, 1), 1);
  v_size int := least(greatest(coalesce(p_page_size, 20), 1), 100);
  v_folio text := public.nom035_nullif_blank(p_folio);
  v_total int;
  v_items jsonb;
begin
  perform public.require_admin_permission('complaints.list'::public.app_permission);

  select count(*) into v_total
  from public.confidential_complaints c
  where (auth.uid() is null or public.nom035_current_aal() = 'aal2' or c.is_anonymous = true)
    and (p_status is null or c.status::text = p_status)
    and (p_complaint_type is null or c.complaint_type::text = p_complaint_type)
    and (v_folio is null or c.folio ilike '%' || v_folio || '%');

  select coalesce(jsonb_agg(public.admin_complaint_list_to_json(t) order by t.created_at desc, t.id), '[]'::jsonb)
  into v_items
  from (
    select c.*
    from public.confidential_complaints c
    where (auth.uid() is null or public.nom035_current_aal() = 'aal2' or c.is_anonymous = true)
    and (p_status is null or c.status::text = p_status)
      and (p_complaint_type is null or c.complaint_type::text = p_complaint_type)
      and (v_folio is null or c.folio ilike '%' || v_folio || '%')
    order by c.created_at desc, c.id
    offset (v_page - 1) * v_size
    limit v_size
  ) t;

  return jsonb_build_object('ok', true, 'page', v_page, 'pageSize', v_size, 'total', v_total, 'items', v_items);
end;
$function$;

CREATE OR REPLACE FUNCTION public.admin_get_complaint_detail(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v public.confidential_complaints%rowtype;
begin
  perform public.require_admin_permission('complaints.detail'::public.app_permission);

  select * into v from public.confidential_complaints where id = p_id
    and (auth.uid() is null or public.nom035_current_aal() = 'aal2' or is_anonymous = true);
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found');
  end if;

  return jsonb_build_object(
    'ok', true,
    'confidentialityNotice',
      'Información confidencial. Uso reservado exclusivamente por personal autorizado.',
    'complaint', jsonb_build_object(
      'id', v.id,
      'folio', v.folio,
      'complaintType', v.complaint_type,
      'description', v.description,
      'isAnonymous', v.is_anonymous,
      'reporterName', case when v.is_anonymous then null else v.reporter_name end,
      'reporterContact', case when v.is_anonymous then null else v.reporter_contact end,
      'status', v.status,
      'assignedLabel', v.assigned_label,
      'assignedAt', v.assigned_at,
      'resolutionCategory', v.resolution_category,
      'resolutionNotes', v.resolution_notes,
      'closedAt', v.closed_at,
      'createdAt', v.created_at,
      'updatedAt', v.updated_at
    )
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.admin_complaint_summary()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v jsonb;
begin
  perform public.require_admin_permission('complaints.list'::public.app_permission);

  select jsonb_build_object(
    'total', count(*),
    'recibidas', count(*) filter (where status = 'recibida'),
    'enRevision', count(*) filter (where status = 'en_revision'),
    'resueltas', count(*) filter (where status = 'resuelta'),
    'cerradas', count(*) filter (where status = 'cerrada')
  )
  into v
  from public.confidential_complaints
  where auth.uid() is null or public.nom035_current_aal() = 'aal2' or is_anonymous = true;

  return jsonb_build_object('ok', true, 'summary', v);
end;
$function$;

update public.role_permissions
set requires_aal2 = false
where role = 'admin' and permission in ('complaints.list', 'complaints.detail')
  and requires_sensitive_access = true;

commit;
