import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clinicalNoticeById } from "@/lib/clinical/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Información sobre el tratamiento de datos de la ficha", robots: {index:false,follow:false}, referrer:"no-referrer" };

export default async function Page({ params }: { params: Promise<{ version: string }> }) {
  const { version } = await params;
  const notice = await clinicalNoticeById(version);
  if (!notice) notFound();
  return (
    <main className="min-h-screen bg-[#f3f6f5] px-4 py-10">
      <article className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 leading-relaxed sm:p-9">
        <header><p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Ficha de anamnesis</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Aviso de privacidad</h1>
          <p className="mt-2 text-sm text-slate-500">Versión del {new Date(notice.created_at).toLocaleDateString("es-MX",{timeZone:"America/Mexico_City"})}</p>
        </header>
        <section><h2 className="font-semibold">Responsable</h2>
          <p className="mt-2 text-sm whitespace-pre-wrap break-words">{notice.responsible_name}</p>
          {notice.professional_address && <p className="text-sm whitespace-pre-wrap break-words">{notice.professional_address}</p>}
        </section>
        <section><h2 className="font-semibold">Información y finalidad</h2>
          <p className="mt-2 text-sm">La ficha recopila datos de identificación, datos de contacto opcionales y datos sensibles sobre salud, antecedentes, entorno familiar y motivo de consulta que decidas compartir. Se utilizan exclusivamente para preparar la entrevista inicial, comprender tu situación y apoyar el seguimiento de la consulta. No se utilizan para evaluar trabajadores ni para publicidad.</p>
        </section>
        <section><h2 className="font-semibold">Entrega y resguardo</h2>
          <p className="mt-2 text-sm">Las respuestas se guardan en el sistema de consulta y no se envían automáticamente por correo ni por mensajería. El acceso clínico se limita a la cuenta profesional autorizada, mediante autenticación y verificación en dos pasos. Los proveedores de infraestructura prestan servicios de alojamiento y almacenamiento sujetos a las medidas y obligaciones aplicables. No se publica tu expediente. Cualquier comunicación exigida por la ley se atenderá conforme a los requisitos aplicables.</p>
        </section>
        <section><h2 className="font-semibold">Control de tus datos</h2>
          <p className="mt-2 text-sm">Puedes omitir campos opcionales, solicitar limitar el uso de tus datos, revocar el consentimiento y ejercer tus derechos de acceso, rectificación, cancelación y oposición. Contacta a la responsable por el medio indicado a continuación, identificando tu solicitud y, cuando corresponda, aportando información para verificar tu identidad. La responsable atenderá las solicitudes y los plazos de conservación conforme a las obligaciones legales y profesionales aplicables.</p>
          <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm font-medium whitespace-pre-wrap break-words">{notice.contact_channel}</p>
        </section>
        <section><h2 className="font-semibold">Cambios y consentimiento</h2>
          <p className="mt-2 text-sm">La versión vigente se muestra en el enlace de la ficha. Si se modifica la finalidad o el tratamiento de tus datos que requiera nuevo consentimiento, la responsable te lo comunicará antes del nuevo tratamiento. La autorización se solicita de forma expresa al finalizar la ficha. No uses este formulario para emergencias.</p>
        </section>
      </article>
    </main>
  );
}
