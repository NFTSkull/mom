"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clinicalConfig, clinicalFeatureEnabled, clinicalIdentityAccess, clinicalSetupStatus } from "@/lib/clinical/server";

const schema = z.object({
  name: z.string().trim().min(3).max(200),
  address: z.string().trim().min(10).max(600),
  contact: z.string().trim().min(5).max(500),
  confirm: z.literal("yes"),
});
type State = { message: string };

export async function activateClinicalInbox(_state: State, formData: FormData): Promise<State> {
  const parsed = schema.safeParse({
    name: formData.get("name"), address: formData.get("address"),
    contact: formData.get("contact"), confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { message: "Completa los tres datos y confirma que son correctos." };
  try {
    const a = await clinicalIdentityAccess();
    if (!a.ok) return { message: a.message };
    if (!clinicalFeatureEnabled()) return { message: "El despliegue todavía no permite la activación." };
    if (!(await clinicalConfig())) {
      const status = await clinicalSetupStatus(a.db);
      if (!status.forms || !status.notices) return { message: "La instalación de las tablas clínicas aún no está completa." };
      const { error } = await a.db.from("clinical_notice_versions").insert({
        owner_id: a.owner,
        responsible_name: parsed.data.name,
        professional_address: parsed.data.address,
        contact_channel: parsed.data.contact,
      });
      if (error) return { message: "No se pudo guardar la configuración. No se activó la recepción." };
      if (!(await clinicalConfig())) return { message: "No se pudo verificar la configuración. Recarga antes de intentar nuevamente." };
    }
  } catch { return { message: "No se pudo completar la configuración." }; }
  revalidatePath("/admin/cuestionarios", "layout");
  redirect("/admin/cuestionarios");
}
