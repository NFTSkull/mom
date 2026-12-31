import { describe, expect, it } from "vitest";
import { parseClinicalOwner, isClinicalOwner, mayReadClinical } from "./access-policy";

const owner = "a0180000-0000-4000-8000-000000000001";
const other = "a0180000-0000-4000-8000-000000000002";
const ctx = { userId: owner, active: true, role: "admin" as const, mustChangePassword: false, canViewSensitiveCases: true, aal: "aal2" as const };

describe("Single clinical owner authorization", () => {
  it("requires one exact UUID and fails closed for multiple or invalid values", () => {
    expect(parseClinicalOwner(owner)).toBe(owner);
    expect(parseClinicalOwner(owner + "," + other)).toBeNull();
    expect(parseClinicalOwner("Estrella")).toBeNull();
    expect(parseClinicalOwner(undefined)).toBeNull();
  });
  it("allows only the designated active professional, never another admin", () => {
    expect(mayReadClinical(ctx, owner)).toBe(true);
    expect(mayReadClinical({...ctx, userId: other}, owner)).toBe(false);
    expect(mayReadClinical({...ctx, role: "rh"}, owner)).toBe(false);
    expect(mayReadClinical({...ctx, role: "direccion"}, owner)).toBe(false);
    expect(mayReadClinical({...ctx, active: false}, owner)).toBe(false);
    expect(mayReadClinical({...ctx, canViewSensitiveCases: false}, owner)).toBe(false);
    expect(mayReadClinical({...ctx, mustChangePassword: true}, owner)).toBe(false);
  });
  it("may show the owner the menu before MFA but never return clinical records", () => {
    expect(isClinicalOwner({...ctx, aal:"aal1"}, owner)).toBe(true);
    expect(mayReadClinical({...ctx, aal:"aal1"}, owner)).toBe(false);
  });
});
