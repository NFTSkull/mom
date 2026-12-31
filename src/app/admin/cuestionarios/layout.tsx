import type { ReactNode } from "react";
import Link from "next/link";
import { clinicalAccess } from "@/lib/clinical/server";

export const dynamic = "force-dynamic";

export default async function ClinicalLayout({ children }: { children: ReactNode }) {
  const access = await clinicalAccess();
  if (!access.ok) {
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
