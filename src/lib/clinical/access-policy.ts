import type { AdminAuthContext } from "@/lib/nom035/server/auth-context";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Exactly one explicitly configured clinical owner. No name/role-only fallback. */
export function parseClinicalOwner(value: string | undefined): string | null {
  const id = value?.trim();
  return id && UUID.test(id) ? id.toLowerCase() : null;
}

type ClinicalIdentity = Pick<AdminAuthContext, "userId" | "active" | "role" | "mustChangePassword" | "canViewSensitiveCases" | "aal">;

export function isClinicalOwner(ctx: ClinicalIdentity, ownerId: string): boolean {
  return ctx.userId.toLowerCase() === ownerId &&
    ctx.active && !ctx.mustChangePassword &&
    (ctx.role === "admin" || ctx.role === "psicologo") &&
    ctx.canViewSensitiveCases;
}

export function mayReadClinical(ctx: ClinicalIdentity, ownerId: string): boolean {
  return isClinicalOwner(ctx, ownerId) && ctx.aal === "aal2";
}
