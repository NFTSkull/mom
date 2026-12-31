import type { ReactNode } from "react";
import Link from "next/link";
import { clinicalAccess, clinicalPreviewVisible } from "@/lib/clinical/server";
import { requireAdminAuth } from "@/lib/nom035/server/require-admin-auth";
import { SECTIONS, NOTES } from "@/lib/clinical/anamnesis";

export const dynamic = "force-dynamic";

function EmptyClinicalPreview() {
  const input = "mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500";
  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Área clínica independiente</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Ficha de anamnesis</h1>
        <p className="mt-2 text-sm text-slate-600">Entrevista inicial de adultos · María Estrella</p>
        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
          <p className="font-semibold">Vista previa del módulo</p>
          <p className="mt-1">Puedes revisar todas las preguntas y el formato profesional. La creación de invitaciones y la recepción de respuestas están desactivadas hasta completar la configuración clínica. No se consultan ni almacenan expedientes en esta vista.</p>
        </div>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {["Total", "Pendientes", "Recibidas", "Revisadas"].map(label => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-400">—</p>
          </div>
        ))}
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Invitaciones y respuestas</h2>
        <p className="mt-2 text-sm text-slate-600">Aquí aparecerán los enlaces individuales y las fichas recibidas al activar la operación clínica.</p>
        <button disabled className="mt-4 rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white opacity-50">+ Crear enlace individual</button>
      </section>
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Vista previa del cuestionario</h2>
        <p className="text-sm text-slate-600">Así se presentan las secciones de la ficha. Los campos son únicamente visuales.</p>
        {SECTIONS.map((section, index) => (
          <details key={section.id} open={index === 0} className="rounded-xl border border-slate-200 p-4 sm:p-5">
            <summary className="cursor-pointer font-semibold text-slate-900">{section.title}</summary>
            <p className="mt-2 text-sm text-slate-500">{section.description}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {section.fields.map(field => (
                <label key={field.id} className={"block text-sm font-medium text-slate-800 " + (field.type === "area" ? "sm:col-span-2" : "")}>
                  {field.label}{field.required ? " *" : ""}
                  {field.type === "area" ? <textarea disabled className={input} rows={3} /> :
                    field.type === "choice" ? <select disabled defaultValue="" className={input}><option value="">Selecciona una opción</option>{field.options?.map(option => <option key={option}>{option}</option>)}</select> :
                    <input disabled type={field.type} className={input} />}
                </label>
              ))}
            </div>
          </details>
        ))}
        <details className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <summary className="cursor-pointer font-semibold">Observaciones y acuerdos iniciales · uso profesional</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {NOTES.map(field => <label key={field.id} className="block text-sm font-medium">{field.label}<textarea disabled rows={3} className={input}/></label>)}
          </div>
        </details>
      </section>
    </section>
  );
}

export default async function ClinicalLayout({ children }: { children: ReactNode }) {
  const access = await clinicalAccess();
  if (!access.ok) {
    if (access.status === 503) {
      const auth = await requireAdminAuth();
      if (auth.ok && await clinicalPreviewVisible(auth.ctx)) return <EmptyClinicalPreview />;
    }
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Área clínica · Acceso restringido</p>
        <h1 className="mt-2 text-2xl font-semibold">Cuestionarios</h1>
        <p className="mt-3 text-sm text-slate-600">{access.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/admin" className="rounded-lg border px-4 py-2 text-sm">Volver al inicio</Link>
          {access.status === 403 && access.message.includes("dos pasos") && (
            <Link href="/admin/seguridad/mfa" className="rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white">Verificar identidad</Link>
          )}
        </div>
      </section>
    );
  }
  return <>{children}</>;
}
