import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminAuth, getFreshAuthenticatedUser } from "@/lib/nom035/server/require-admin-auth";

export function clinicalConfig() {
  if (process.env.ANAMNESIS_ENABLED !== "true") return null;
  const ids=(process.env.ANAMNESIS_CLINICIAN_IDS ?? "").split(",").map(v=>v.trim()).filter(v=>/^[0-9a-f-]{36}$/i.test(v));
  const noticeVersion=process.env.ANAMNESIS_PRIVACY_NOTICE_VERSION?.trim();
  try {
    const notice=new URL(process.env.ANAMNESIS_PRIVACY_NOTICE_URL ?? "");
    if (notice.protocol!=="https:" || notice.username || notice.password || !ids.length || !noticeVersion || noticeVersion.length>100) return null;
    return { ids, noticeUrl:notice.href, noticeVersion };
  } catch { return null; }
}
export function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function newToken() { return randomBytes(32).toString("hex"); }
export async function clinicalAccess() {
  const config=clinicalConfig();
  if (!config) return {ok:false as const, status:503, message:"Módulo clínico aún no habilitado."};
  const auth=await requireAdminAuth();
  if (!auth.ok) return {ok:false as const,status:401,message:"Inicia sesión."};
  const c=auth.ctx;
  const user=await getFreshAuthenticatedUser();
  if (!user || user.id!==c.userId || !c.active || c.mustChangePassword || !config.ids.includes(c.userId) || !["admin","psicologo"].includes(c.role) || !c.canViewSensitiveCases) return {ok:false as const,status:403,message:"Acceso clínico no autorizado."};
  if (c.aal!=="aal2") return {ok:false as const,status:403,message:"La información clínica requiere verificación en dos pasos."};
  return {ok:true as const,owner:c.userId,db:createSupabaseAdminClient(),config};
}
