"use client";
import { useActionState } from "react";
import { activateClinicalInbox } from "./setup-actions";

export default function SetupForm() {
  const [state, action, pending] = useActionState(activateClinicalInbox, { message: "" });
  const input = "mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900";
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-medium">Nombre profesional de la responsable
        <input name="name" defaultValue="María Estrella" required minLength={3} maxLength={200} className={input}/>
      </label>
      <label className="block text-sm font-medium">Domicilio profesional de consulta
        <textarea name="address" required minLength={10} maxLength={600} rows={2} className={input} placeholder="Domicilio profesional que se mostrará al consultante"/>
      </label>
      <label className="block text-sm font-medium">Medio de contacto para solicitudes de privacidad
        <input name="contact" required minLength={5} maxLength={500} className={input} placeholder="Teléfono, WhatsApp o medio de contacto profesional"/>
      </label>
      <p className="text-xs leading-relaxed text-slate-600">Estos datos profesionales se mostrarán en el aviso integrado al cuestionario. No se envían respuestas por correo ni por WhatsApp: todas se guardan en esta bandeja.</p>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="confirm" value="yes" required className="mt-1"/>Confirmo que estos datos profesionales son correctos y que se pueden mostrar a mis consultantes.</label>
      {state.message && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{state.message}</p>}
      <button type="submit" disabled={pending} className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Activando…" : "Activar bandeja de respuestas"}</button>
    </form>
  );
}
