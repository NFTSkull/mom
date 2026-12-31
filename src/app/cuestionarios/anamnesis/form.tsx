"use client";
import { useEffect,useState,useRef } from "react";
import { SECTIONS,DISCLAIMER,CONSENT_TEXT,TOKEN,answersSchema } from "@/lib/clinical/anamnesis";
const API="/api/public/anamnesis";
export default function AnamnesisForm(){
 const [token,setToken]=useState(""),[ready,setReady]=useState(false),[notice,setNotice]=useState({url:"",version:""}),[step,setStep]=useState(0),[answers,setAnswers]=useState<Record<string,string>>({}),[consent,setConsent]=useState(false),[disclaimer,setDisclaimer]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false),[folio,setFolio]=useState("");
 const sending=useRef(false);
 useEffect(()=>{
  let controller: AbortController | null=null;
  function checkInvitation(){
    controller?.abort();
    const current=new AbortController();
    controller=current;
    const t=window.location.hash.slice(1);
    // Hash changes are external navigation: discard the prior form and validate the new invitation.
    queueMicrotask(()=>{
      if(current.signal.aborted)return;
      setToken("");setReady(false);setNotice({url:"",version:""});setStep(0);
      setAnswers({});setConsent(false);setDisclaimer(false);setError("");setFolio("");
      if(!TOKEN.test(t)){setError("Solicita un enlace individual a tu psicóloga.");return;}
      fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"check",token:t}),cache:"no-store",credentials:"omit",signal:current.signal})
        .then(r=>r.json()).then(d=>{
          if(current.signal.aborted)return;
          if(d.ok){setToken(t);setNotice({url:d.noticeUrl,version:d.noticeVersion});setReady(true);}
          else setError("Este enlace no está disponible. Solicita uno nuevo.");
        }).catch(()=>{if(!current.signal.aborted)setError("No se pudo comprobar el enlace.");});
    });
  }
  checkInvitation();
  window.addEventListener("hashchange",checkInvitation);
  return()=>{controller?.abort();window.removeEventListener("hashchange",checkInvitation);};
 },[]);
 const section=SECTIONS[step];const review=step===SECTIONS.length;
 function next(){setError("");if(section?.fields.some(f=>f.required&&!answers[f.id]?.trim())){setError("Completa los campos obligatorios de esta sección.");return;}setStep(s=>s+1);window.scrollTo({top:0,behavior:"smooth"});}
 async function submit(){if(sending.current)return;const p=answersSchema.safeParse(answers);if(!p.success){setError("Revisa las respuestas y confirma que tienes 18 años o más.");return;}if(!consent||!disclaimer){setError("Confirma el consentimiento y la lectura de la información.");return;}sending.current=true;setBusy(true);setError("");try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token,answers:p.data,consent:true,disclaimer:true,noticeVersion:notice.version,website:""}),credentials:"omit",cache:"no-store"});const d=await r.json();if(!r.ok||!d.ok){setError("No se pudo enviar. El enlace puede haber vencido o ya haberse utilizado. Contacta a tu psicóloga antes de reenviar.");return;}setFolio(d.folio);setAnswers({});setToken("");window.history.replaceState(null,"",window.location.pathname);}catch{setError("No se pudo confirmar el envío. Contacta a tu psicóloga antes de repetirlo.");}finally{sending.current=false;setBusy(false);}}
 const input="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100";
 return <main className="min-h-screen bg-[#f3f6f5] px-4 py-8 font-sans sm:py-14"><div className="mx-auto max-w-2xl">
 <header className="mb-6 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#214c49] text-lg font-semibold text-white">ME</div><div><p className="font-semibold text-[#214c49]">María Estrella · Psicología</p><p className="text-xs text-slate-500">Entrevista inicial · Adultos</p></div></header>
 <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
 {folio?<div className="space-y-4"><p className="text-sm font-semibold text-teal-700">Envío confirmado</p><h1 className="text-3xl font-semibold">Gracias por compartir tu información</h1><p className="text-sm text-slate-600">Tu ficha fue recibida. Conserva este folio si necesitas consultar con tu psicóloga.</p><p className="break-all rounded-xl bg-slate-50 p-3 font-mono text-xs">{folio}</p></div>:!ready?<div className="space-y-4"><h1 className="text-2xl font-semibold">Ficha de anamnesis</h1><p role="status" className="text-slate-600">{error||"Comprobando tu enlace individual…"}</p></div>:<>
 <div className="mb-6"><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-700">Paso {step+1} de {SECTIONS.length+1}</p><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-700 transition-all" style={{width:((step+1)/(SECTIONS.length+1)*100)+"%"}}/></div></div>
 <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{review?"Revisa y envía":section.title}</h1><p className="mt-2 text-sm leading-relaxed text-slate-600">{review?"Confirma que tu información es correcta.":section.description}</p>
 {step===0&&<div className="mt-4 rounded-xl bg-teal-50 p-4 text-sm leading-relaxed text-teal-950">Tu información incluye datos sensibles. Lee el <a className="font-semibold underline" href={notice.url} target="_blank" rel="noreferrer">aviso de privacidad</a> antes de responder. Los campos opcionales pueden dejarse en blanco. No uses este formulario para emergencias.</div>}
 {!review?<form className="mt-7 space-y-5" onSubmit={e=>{e.preventDefault();next();}}>{section.fields.map(f=><label key={f.id} className="block text-sm font-medium text-slate-800">{f.label}{f.required?" *":""}{f.type==="area"?<textarea className={input} rows={4} maxLength={2500} value={answers[f.id]??""} onChange={e=>setAnswers(a=>({...a,[f.id]:e.target.value}))}/>:f.type==="choice"?<select className={input} value={answers[f.id]??""} onChange={e=>setAnswers(a=>({...a,[f.id]:e.target.value}))}><option value="">Selecciona una opción</option>{f.options?.map(o=><option key={o}>{o}</option>)}</select>:<input className={input} type={f.type} required={f.required} min={f.type==="number"?18:undefined} max={f.type==="number"?125:undefined} maxLength={300} autoComplete="off" value={answers[f.id]??""} onChange={e=>setAnswers(a=>({...a,[f.id]:e.target.value}))}/>}</label>)}{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}<div className="flex gap-3 border-t border-slate-100 pt-5">{step>0&&<button type="button" className="rounded-xl border border-slate-300 px-5 py-3 text-sm" onClick={()=>{setStep(s=>s-1);setError("");}}>Anterior</button>}<button className="ml-auto rounded-xl bg-[#214c49] px-6 py-3 text-sm font-semibold text-white">Continuar</button></div></form>:<div className="mt-6 space-y-5">
 {SECTIONS.map((s,i)=><details key={s.id} className="rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer font-medium">{s.title}</summary><dl className="mt-3 space-y-3">{s.fields.map(f=><div key={f.id}><dt className="text-xs text-slate-500">{f.label}</dt><dd className="whitespace-pre-wrap break-words text-sm">{answers[f.id]||"Sin respuesta"}</dd></div>)}</dl><button type="button" className="mt-3 text-sm font-medium text-teal-700 underline" onClick={()=>setStep(i)}>Editar sección</button></details>)}
 <div className="rounded-xl bg-slate-50 p-4"><h2 className="mb-2 font-semibold">Renuncia de responsabilidad</h2><p className="text-xs leading-relaxed text-slate-600">{DISCLAIMER}</p></div>
 <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={disclaimer} onChange={e=>setDisclaimer(e.target.checked)} className="mt-1"/>He leído la información anterior.</label>
 <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1"/><span>{CONSENT_TEXT} <a href={notice.url} className="underline" target="_blank" rel="noreferrer">Aviso de privacidad</a></span></label>
 {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
 <div className="flex gap-3"><button type="button" className="rounded-xl border px-4 py-3 text-sm" onClick={()=>setStep(s=>s-1)} disabled={busy}>Anterior</button><button type="button" disabled={busy||!consent||!disclaimer} onClick={()=>void submit()} className="ml-auto rounded-xl bg-[#214c49] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?"Enviando…":"Enviar ficha"}</button></div></div>}
 </>}</section><p className="mt-4 text-center text-xs text-slate-500">Enlace individual · No compartas tu invitación con otras personas.</p></div></main>;
}
