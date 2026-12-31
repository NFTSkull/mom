import { test, expect } from "@playwright/test";

test.describe("Anamnesis: independent public flow (synthetic data)", () => {
  test("an invited adult can complete every section and confirm consent without signing in", async ({ page }) => {
    const token = "a".repeat(64);
    let submitted: Record<string, unknown> | null = null;
    // UI contract only: no real patient data, external notice, or production database.
    await page.route("**/api/public/anamnesis", async (route) => {
      const payload = route.request().postDataJSON();
      if (payload.action === "check") {
        expect(payload.token).toBe(token);
        await route.fulfill({ json: { ok: true, noticeUrl: "https://example.com/privacy", noticeVersion: "test-v1" } });
      } else {
        submitted = payload;
        await route.fulfill({ status: 201, json: { ok: true, folio: "11111111-1111-4111-8111-111111111111" } });
      }
    });

    const response = await page.goto("/cuestionarios/anamnesis#" + token);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
    await expect(page.getByRole("heading", { name: "Identificación" })).toBeVisible();
    await page.getByLabel(/^Nombre/).fill("Paciente ficticio");
    await page.getByLabel("Edad", { exact: true }).fill("35");
    await page.getByLabel("Fecha de nacimiento").fill("1990-01-15");
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByRole("heading", { name: "Motivo de consulta", exact: true })).toBeVisible();
    await page.getByLabel(/^Motivo de consulta/).fill("Prueba de interfaz sin datos clínicos reales");
    for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByRole("heading", { name: "Revisa y envía" })).toBeVisible();
    const send = page.getByRole("button", { name: "Enviar ficha" });
    await expect(send).toBeDisabled();
    await page.getByRole("checkbox").nth(0).check();
    await expect(send).toBeDisabled();
    await page.getByRole("checkbox").nth(1).check();
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.getByText("Envío confirmado")).toBeVisible();
    expect(submitted).toMatchObject({ token, consent: true, disclaimer: true, noticeVersion: "test-v1", answers: { name: "Paciente ficticio", age: "35", email: "test@example.com" } });
    await expect(page).toHaveURL(/\/cuestionarios\/anamnesis$/);
  });

  test("an absent or invalid invitation does not display the form", async ({ page }) => {
    await page.goto("/cuestionarios/anamnesis");
    await expect(page.getByText("Solicita un enlace individual a tu psicóloga.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continuar" })).toHaveCount(0);
    await page.route("**/api/public/anamnesis", route => route.fulfill({status: 404, json: {ok: false}}));
    await page.goto("/cuestionarios/anamnesis#" + "b".repeat(64));
    await expect(page.getByText("Este enlace no está disponible. Solicita uno nuevo.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continuar" })).toHaveCount(0);
  });

  test("the management route requires administrative authentication", async ({ page }) => {
    await page.goto("/admin/cuestionarios");
    await expect(page).toHaveURL(/\/login\?next=/);
    await expect(page.getByRole("heading", {name: "Acceso administrativo"})).toBeVisible();
  });
});
