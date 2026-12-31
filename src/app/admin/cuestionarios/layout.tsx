import type { ReactNode } from "react";
import Link from "next/link";
import { clinicalAccess, clinicalIdentityAccess, clinicalFeatureEnabled, clinicalSetupStatus } from "@/lib/clinical/server";
import { SECTIONS, NOTES } from "@/lib/clinical/anamnesis";

export const dynamic = "force-dynamic";

function EmptyClinicalPreview({ forms, notices, enabled }: { forms: boolean; notices: boolean; enabled: boolean }) {
  const input = "mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500";
  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Área clínica independiente</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Ficha de anamnesis</h1>
        <p className="mt-2 text-sm text-slate-600">Entrevista inicial de adultos · María Estrella</p>
        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
          <p className="font-semibold">Bandeja de respuestas privada</p>
          <p className="mt-1">Crea un enlace individual y compártelo con tu consultante. Cuando lo envíe, la respuesta llegará aquí, sin correo ni cuenta del trabajador.</p>
        </div>
      </header>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-4">
        <h2 className="text-xl font-semibold">Estado de la bandeja</h2>
        {!forms || !notices ? (
          <div role="status" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">Instalación de base de datos pendiente</p>
            <p className="mt-1">Fichas: {forms ? "Lista" : "Pendiente"}. Configuración clínica: {notices ? "Lista" : "Pendiente"}.</p>
            <p className="mt-2">Ejecuta una sola vez el SQL de instalación del módulo en el proyecto NOM-035 y recarga esta página.</p>
            <a className="mt-3 inline-block font-semibold underline" href="https://github.com/NFTSkull/mom/blob/release/nom035-staging-rc1/docs/activar-bandeja-clinica.sql" target="_blank" rel="noreferrer">Abrir SQL de instalación</a>
          </div>
        ) : !enabled ? <p className="text-sm text-slate-600">El despliegue aún no permite la activación.</p> : <p role="status" className="text-sm text-slate-600">No se pudo conectar a la recepción clínica. Recarga la página o verifica el estado del servicio.</p>}
      </section>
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
        <p className="mt-2 text-sm text-slate-600">Aquí aparecerán los enlaces individuales y las fichas recibidas cuando esté disponible el servicio clínico.</p>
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
      const identity = await clinicalIdentityAccess();
      if (identity.ok) {
        let status = { forms: false, notices: false };
        try { status = await clinicalSetupStatus(identity.db); } catch { /* fail closed */ }
        return <EmptyClinicalPreview {...status} enabled={clinicalFeatureEnabled()} />;
      }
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
