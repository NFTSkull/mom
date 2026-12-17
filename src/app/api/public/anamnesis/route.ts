import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { clinicalConfig, tokenHash } from "@/lib/clinical/server";
import { TOKEN, submissionSchema, FORM_VERSION, CONSENT_TEXT, DISCLAIMER } from "@/lib/clinical/anamnesis";
import { jsonOk, jsonError, newRequestId, isAllowedOrigin, deriveRateLimitKey, readJsonBody } from "@/lib/nom035/server/api-helpers";
import { consumeRateLimit } from "@/lib/nom035/server/public-rate-limit";
export const runtime="nodejs";
export async function POST(req: Request) {
  const id=newRequestId();
  if (!isAllowedOrigin(req)) return jsonError("forbidden_origin",id);
  const cfg=clinicalConfig();
  if (!cfg) return jsonError("not_found",id);
  try {
    const rate=await consumeRateLimit({rawKey:deriveRateLimitKey(req),action:"clinical_anamnesis",limit:25,windowSeconds:600});
    if (!rate.allowed) return jsonError("rate_limited",id,{"Retry-After":String(rate.retryAfter)});
    const body=await readJsonBody(req);
    if (!body.ok) return jsonError(body.code,id);
    const db=createSupabaseAdminClient();
    if (body.value.action==="check") {
      const t=body.value.token;
      if (typeof t!=="string"||!TOKEN.test(t)) return jsonError("not_found",id);
      const {data,error}=await db.from("clinical_anamnesis").select("id,owner_id").eq("token_hash",tokenHash(t)).eq("form_version",FORM_VERSION).is("submitted_at",null).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
      if(error) return jsonError("internal_error",id);
      if(!data||!cfg.ids.includes(data.owner_id)) return jsonError("not_found",id);
      return jsonOk({noticeUrl:cfg.noticeUrl,noticeVersion:cfg.noticeVersion});
    }
    const p=submissionSchema.safeParse(body.value);
    if (!p.success||p.data.noticeVersion!==cfg.noticeVersion) return jsonError("invalid_payload",id);
    const now=new Date().toISOString();
    // One conditional UPDATE is atomic: only an active, unused invitation can be consumed.
    const {data,error}=await db.from("clinical_anamnesis").update({answers:p.data.answers,patient_name:p.data.answers.name,submitted_at:now,consent_at:now,consent_version:cfg.noticeVersion,consent_text:CONSENT_TEXT,disclaimer_text:DISCLAIMER,notice_url:cfg.noticeUrl}).eq("token_hash",tokenHash(p.data.token)).eq("form_version",FORM_VERSION).in("owner_id",cfg.ids).is("submitted_at",null).is("revoked_at",null).gt("expires_at",now).select("id").maybeSingle();
    if(error) return jsonError("internal_error",id);
    if(!data) return jsonError("not_found",id);
    return jsonOk({folio:data.id},201);
  } catch { return jsonError("internal_error",id); }
}
