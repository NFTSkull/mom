import { NextResponse } from "next/server";
import { z } from "zod";
import { clinicalAccess, newToken, tokenHash } from "@/lib/clinical/server";
import { FORM_VERSION, notesSchema } from "@/lib/clinical/anamnesis";
import { applyPrivacyHeaders, isAllowedOrigin, readJsonBody } from "@/lib/nom035/server/api-helpers";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(data:Record<string,unknown>,status=200)=>applyPrivacyHeaders(NextResponse.json(data,{status}));
const fail=(message:string,status=500)=>reply({ok:false,message},status);
const uuid=z.uuid();
const actions=z.discriminatedUnion("action",[
  z.strictObject({action:z.literal("create")}),
  z.strictObject({action:z.literal("revoke"),id:uuid}),
  z.strictObject({action:z.literal("notes"),id:uuid,notes:notesSchema}),
]);
export async function GET(req: Request) {
  try {
    const a=await clinicalAccess(); if(!a.ok)return fail(a.message,a.status);
    const id=new URL(req.url).searchParams.get("id");
    if(id){
      if(!uuid.safeParse(id).success)return fail("Folio inválido.",400);
      const {data,error}=await a.db.from("clinical_anamnesis").select("id,created_at,expires_at,submitted_at,revoked_at,answers,clinician_notes,reviewed_at,consent_at,consent_version,notice_url").eq("owner_id",a.owner).eq("id",id).maybeSingle();
      if(error)return fail("No se pudo cargar el expediente.");
      if(!data)return fail("Expediente no disponible.",404);
      return reply({ok:true,record:data});
    }
    const {data,error,count}=await a.db.from("clinical_anamnesis").select("id,created_at,expires_at,submitted_at,revoked_at,patient_name,reviewed_at",{count:"exact"}).eq("owner_id",a.owner).order("created_at",{ascending:false}).limit(100);
    if(error)return fail("No se pudieron cargar los cuestionarios.");
    return reply({ok:true,records:data??[],total:count??0});
  }catch{return fail("No se pudo completar la consulta.");}
}
export async function POST(req:Request){
  if(!isAllowedOrigin(req))return fail("Origen no permitido.",403);
  try{
    const a=await clinicalAccess();if(!a.ok)return fail(a.message,a.status);
    const body=await readJsonBody(req);if(!body.ok)return fail("Solicitud inválida.",400);
    const p=actions.safeParse(body.value);if(!p.success)return fail("Solicitud inválida.",400);
    const now=new Date().toISOString();
    if(p.data.action==="create"){
      const token=newToken(), expires=new Date(Date.now()+7*86400000).toISOString();
      const {data,error}=await a.db.from("clinical_anamnesis").insert({owner_id:a.owner,token_hash:tokenHash(token),form_version:FORM_VERSION,expires_at:expires}).select("id").single();
      if(error||!data)return fail("No se pudo crear el enlace.");
      return reply({ok:true,token,id:data.id,expiresAt:expires},201);
    }
    const q=a.db.from("clinical_anamnesis");
    const {data,error}=p.data.action==="revoke"?
      await q.update({revoked_at:now}).eq("owner_id",a.owner).eq("id",p.data.id).is("submitted_at",null).is("revoked_at",null).select("id").maybeSingle():
      await q.update({clinician_notes:p.data.notes,reviewed_at:now}).eq("owner_id",a.owner).eq("id",p.data.id).not("submitted_at","is",null).select("id").maybeSingle();
    if(error)return fail("No se pudo guardar.");
    if(!data)return fail("Expediente no disponible.",404);
    return reply({ok:true});
  }catch{return fail("No se pudo completar la operación.");}
}
