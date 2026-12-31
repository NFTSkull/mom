import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPublicSupabaseEnv } from "@/lib/env";
import { requireAdminAuth, getFreshAuthenticatedUser } from "@/lib/nom035/server/require-admin-auth";
import type { AdminAuthContext } from "@/lib/nom035/server/auth-context";
import { parseClinicalOwner, isClinicalOwner, mayReadClinical } from "./access-policy";

export function clinicianOwnerId() {
  return parseClinicalOwner(process.env.ANAMNESIS_CLINICIAN_IDS);
}
export function clinicalFeatureEnabled() {
  return process.env.ANAMNESIS_ENABLED === "true";
}
const BUILTIN_NOTICE_ID = "informacion-v1";
export type NoticeRecord = { id: string; responsible_name: string; professional_address: string; contact_channel: string; created_at: string };
type ClinicalConfig = { ownerId: string; ids: string[]; noticeUrl: string; noticeVersion: string };

/** Read immutable published notice metadata, never responses or patient identifiers. */
export async function clinicalConfig(): Promise<ClinicalConfig | null> {
  const ownerId = clinicianOwnerId();
  if (!clinicalFeatureEnabled() || !ownerId) return null;
  try {
    const externalVersion = process.env.ANAMNESIS_PRIVACY_NOTICE_VERSION?.trim();
    const externalUrl = process.env.ANAMNESIS_PRIVACY_NOTICE_URL;
    if (externalVersion && externalUrl) {
      const url = new URL(externalUrl);
      if (url.protocol === "https:" && !url.username && !url.password && externalVersion.length <= 100)
        return { ownerId, ids: [ownerId], noticeUrl: url.href, noticeVersion: externalVersion };
    }
    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("clinical_notice_versions").select("id").eq("owner_id", ownerId).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(1).maybeSingle();
    if (error) return null;
    const noticeId = data?.id ?? BUILTIN_NOTICE_ID;
    const url = new URL("/cuestionarios/anamnesis/aviso/" + encodeURIComponent(noticeId), getPublicSupabaseEnv().appUrl);
    if (url.protocol !== "https:" && process.env.NODE_ENV === "production") return null;
    return { ownerId, ids: [ownerId], noticeUrl: url.href, noticeVersion: "interno-" + noticeId };
  } catch { return null; }
}

export async function clinicalNoticeById(id: string): Promise<NoticeRecord | null> {
  const ownerId = clinicianOwnerId();
  if (!clinicalFeatureEnabled() || !ownerId) return null;
  // The built-in information remains readable for prior consent versions.
  if (id === BUILTIN_NOTICE_ID) return {
    id: BUILTIN_NOTICE_ID,
    responsible_name: "María Estrella",
    professional_address: "",
    contact_channel: "Contacta directamente a María Estrella por el mismo medio por el que recibiste tu invitación individual.",
    created_at: "2026-12-31T00:00:00-06:00",
  };
  if (!parseClinicalOwner(id)) return null;
  try {
    const { data, error } = await createSupabaseAdminClient().from("clinical_notice_versions")
      .select("id,responsible_name,professional_address,contact_channel,created_at")
      .eq("owner_id", ownerId).eq("id", id).maybeSingle();
    return error || !data ? null : data as NoticeRecord;
  } catch { return null; }
}

/** Server-only DB access for invitation checks. Callers still validate token and owner. */
export async function clinicalPublicAccess() {
  const config = await clinicalConfig();
  return config ? { config, db: createSupabaseAdminClient() } : null;
}

/** Only the UUID configured for Estrella can see the menu; no API privilege is granted here. */
export function clinicalPreviewVisible(ctx: AdminAuthContext) {
  const ownerId = clinicianOwnerId();
  return Boolean(ownerId && isClinicalOwner(ctx, ownerId));
}
export function clinicalMenuVisible(ctx: AdminAuthContext) {
  return clinicalPreviewVisible(ctx);
}
export function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function newToken() { return randomBytes(32).toString("hex"); }

/** A fresh authenticated, authorized owner with AAL2 is required even for initial configuration. */
export async function clinicalIdentityAccess() {
  const ownerId = clinicianOwnerId();
  if (!ownerId) return {ok:false as const,status:503,message:"Cuenta clínica no configurada."};
  const auth = await requireAdminAuth();
  if (!auth.ok) return {ok:false as const,status:401,message:"Inicia sesión."};
  const c = auth.ctx;
  const user = await getFreshAuthenticatedUser();
  if (!user || user.id !== c.userId || !isClinicalOwner(c, ownerId))
    return {ok:false as const,status:403,message:"Acceso clínico no autorizado."};
  if (!mayReadClinical(c, ownerId))
    return {ok:false as const,status:403,message:"La información clínica requiere verificación en dos pasos."};
  return {ok:true as const,owner:c.userId,db:createSupabaseAdminClient()};
}

/** Verifies both tables without selecting even one patient row. */
export async function clinicalSetupStatus(db: ReturnType<typeof createSupabaseAdminClient>) {
  const [forms, notices] = await Promise.all([
    db.from("clinical_anamnesis").select("id").limit(0),
    db.from("clinical_notice_versions").select("id").limit(0),
  ]);
  return { forms: !forms.error, notices: !notices.error };
}

export async function clinicalAccess() {
  const identity = await clinicalIdentityAccess();
  if (!identity.ok) return identity;
  const config = await clinicalConfig();
  if (!config || identity.owner !== config.ownerId)
    return {ok:false as const,status:503,message:"La recepción clínica no está disponible. Comprueba el estado del servicio y recarga."};
  return { ...identity, config };
}
