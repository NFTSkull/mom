import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdminAuth, getFreshAuthenticatedUser } from "@/lib/nom035/server/require-admin-auth";
import type { AdminAuthContext } from "@/lib/nom035/server/auth-context";
import { parseClinicalOwner, isClinicalOwner, mayReadClinical } from "./access-policy";

export function clinicalConfig() {
  if (process.env.ANAMNESIS_ENABLED !== "true") return null;
  const ownerId = parseClinicalOwner(process.env.ANAMNESIS_CLINICIAN_IDS);
  const noticeVersion=process.env.ANAMNESIS_PRIVACY_NOTICE_VERSION?.trim();
  try {
    const notice=new URL(process.env.ANAMNESIS_PRIVACY_NOTICE_URL ?? "");
    if (notice.protocol!=="https:" || notice.username || notice.password || !ownerId || !noticeVersion || noticeVersion.length>100) return null;
    return { ownerId, ids: [ownerId], noticeUrl:notice.href, noticeVersion };
  } catch { return null; }
}
/** Server-only database access for invitation checks; callers must validate the token and owner. */
export function clinicalPublicAccess() {
  const config = clinicalConfig();
  return config ? { config, db: createSupabaseAdminClient() } : null;
}
/** Preview only: no invitation API or clinical data access is granted here.
 * The existing sole active administrator verified as Estrella may inspect the
 * empty UI even before the clinical capture configuration is installed.
 */
export async function clinicalPreviewVisible(ctx: AdminAuthContext) {
  if (clinicalConfig() || !ctx.active || ctx.mustChangePassword ||
      ctx.role !== "admin" || !ctx.canViewSensitiveCases ||
      ctx.nombre.trim().toLocaleLowerCase("es-MX") !== "estrella") return false;
  try {
    const { data, error } = await createSupabaseAdminClient()
      .from("admin_profiles").select("id").eq("role", "admin").eq("active", true).limit(2);
    return !error && data?.length === 1 && data[0].id === ctx.userId;
  } catch { return false; }
}

export async function clinicalMenuVisible(ctx: AdminAuthContext) {
  const config = clinicalConfig();
  return config ? isClinicalOwner(ctx, config.ownerId) : clinicalPreviewVisible(ctx);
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
  if (!user || user.id!==c.userId || !isClinicalOwner(c, config.ownerId)) return {ok:false as const,status:403,message:"Acceso clínico no autorizado."};
  if (!mayReadClinical(c, config.ownerId)) return {ok:false as const,status:403,message:"La información clínica requiere verificación en dos pasos."};
  return {ok:true as const,owner:c.userId,db:createSupabaseAdminClient(),config};
}
