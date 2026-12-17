import { z } from "zod";

export type Field = { id: string; label: string; type: "text" | "area" | "choice" | "date" | "number" | "tel" | "email"; required: boolean; options?: string[] };
export type Section = { id: string; title: string; description: string; fields: Field[] };
export const SECTIONS: Section[] = [
  {
    "id": "identificacion",
    "title": "Identificación",
    "description": "Tus datos de contacto e identificación.",
    "fields": [
      {
        "id": "name",
        "label": "Nombre",
        "type": "text",
        "required": true
      },
      {
        "id": "birth",
        "label": "Fecha de nacimiento",
        "type": "date",
        "required": false
      },
      {
        "id": "age",
        "label": "Edad",
        "type": "number",
        "required": false
      },
      {
        "id": "civil",
        "label": "Estado civil",
        "type": "text",
        "required": false
      },
      {
        "id": "occupation",
        "label": "Profesión / ocupación",
        "type": "text",
        "required": false
      },
      {
        "id": "education",
        "label": "Nivel educativo",
        "type": "text",
        "required": false
      },
      {
        "id": "living",
        "label": "Con quién vive",
        "type": "text",
        "required": false
      },
      {
        "id": "phone",
        "label": "Teléfono de contacto (WhatsApp)",
        "type": "tel",
        "required": false
      },
      {
        "id": "email",
        "label": "Email",
        "type": "email",
        "required": false
      },
      {
        "id": "emergency",
        "label": "Contacto de emergencia",
        "type": "text",
        "required": false
      },
      {
        "id": "laterality",
        "label": "Lateralidad biológica (según la ficha: aplaude y observa qué mano queda arriba)",
        "type": "choice",
        "required": false,
        "options": [
          "Zurdo/a",
          "Diestro/a",
          "No sé / prefiero no responder"
        ]
      }
    ]
  },
  {
    "id": "demanda",
    "title": "Motivo de consulta",
    "description": "Responde con tus propias palabras.",
    "fields": [
      {
        "id": "reason",
        "label": "Motivo de consulta",
        "type": "area",
        "required": true
      },
      {
        "id": "duration",
        "label": "Desde hace cuánto tiempo",
        "type": "text",
        "required": false
      },
      {
        "id": "onset",
        "label": "Fecha de inicio de tu sintomatología (puede ser aproximada)",
        "type": "text",
        "required": false
      },
      {
        "id": "goal",
        "label": "¿Qué es lo que quisieras?",
        "type": "choice",
        "required": false,
        "options": [
          "Alcanzar un objetivo",
          "Resolver un problema",
          "Ambos / prefiero explicarlo"
        ]
      }
    ]
  },
  {
    "id": "historia",
    "title": "Historia del motivo de consulta",
    "description": "Describe tu objetivo, situación o problema a resolver.",
    "fields": [
      {
        "id": "history",
        "label": "Historia del motivo de consulta, objetivo, situación o problema a resolver",
        "type": "area",
        "required": false
      }
    ]
  },
  {
    "id": "contexto",
    "title": "Contexto de vida",
    "description": "Comparte lo que consideres relevante.",
    "fields": [
      {
        "id": "family",
        "label": "Familia y vínculos",
        "type": "area",
        "required": false
      },
      {
        "id": "work",
        "label": "Trabajo o estudios",
        "type": "area",
        "required": false
      },
      {
        "id": "sleep",
        "label": "Rutina y sueño",
        "type": "area",
        "required": false
      },
      {
        "id": "support",
        "label": "Red de apoyo",
        "type": "area",
        "required": false
      },
      {
        "id": "leisure",
        "label": "Actividades de ocio",
        "type": "area",
        "required": false
      }
    ]
  },
  {
    "id": "antecedentes",
    "title": "Antecedentes de atención",
    "description": "Indica fechas junto a los síntomas o diagnósticos cuando sea posible. Si no aplica, puedes indicarlo.",
    "fields": [
      {
        "id": "therapy",
        "label": "¿Has realizado psicoterapia? Indica sí/no y fecha",
        "type": "area",
        "required": false
      },
      {
        "id": "medical",
        "label": "¿Tienes seguimiento médico actual? Indica sí/no y especialidad",
        "type": "area",
        "required": false
      },
      {
        "id": "medication",
        "label": "Uso de medicación: indica sí/no, quién la prescribió y desde cuándo",
        "type": "area",
        "required": false
      },
      {
        "id": "psychiatry",
        "label": "¿Estás bajo algún tratamiento psiquiátrico? ¿Cuál?",
        "type": "area",
        "required": false
      },
      {
        "id": "psychiatric_medication",
        "label": "¿Tomas medicación de tipo psiquiátrico? ¿Desde cuándo?",
        "type": "area",
        "required": false
      },
      {
        "id": "cardiac",
        "label": "¿Has tenido algún diagnóstico cardíaco a lo largo de tu vida?",
        "type": "area",
        "required": false
      },
      {
        "id": "hormonal",
        "label": "¿Has tomado o tomas alguna medicación hormonal (pastillas anticonceptivas, DIU hormonal u otro)? ¿De qué fecha a qué fecha?",
        "type": "area",
        "required": false
      },
      {
        "id": "pregnancy",
        "label": "¿Estás embarazada o has tenido algún tipo de alteración de tu ciclo menstrual?",
        "type": "area",
        "required": false
      },
      {
        "id": "swelling",
        "label": "¿Percibes hinchazón, inflamación o retención de líquidos en pies, manos o alrededor de tus ojos?",
        "type": "area",
        "required": false
      },
      {
        "id": "gestation",
        "label": "Diagnósticos médicos durante tu gestación",
        "type": "area",
        "required": false
      },
      {
        "id": "childhood",
        "label": "Diagnósticos médicos durante tu infancia (desde el nacimiento hasta el desarrollo sexual)",
        "type": "area",
        "required": false
      },
      {
        "id": "adulthood",
        "label": "Diagnósticos médicos desde tu desarrollo sexual hasta hoy",
        "type": "area",
        "required": false
      }
    ]
  }
];
export const FORM_VERSION = "anamnesis-adulto-v1";
export const DISCLAIMER = "A través de estos encuentros el consultante, recibirá información a modo de asesoría y de uso particular para él mismo. Esta propuesta, No pretende ser, ni funciona como sustitución del consejo médico profesional, ni de tratamiento alguno. Todo lo que se charle en las sesiones privadas no deberá considerarse como un diagnóstico, tratamiento o prescripción médica. La consulta se remite únicamente a la asesoría. Todo accionar después de cada ‘sesión’ es completa responsabilidad del consultante.";
export const CONSENT_TEXT = "He leído el aviso de privacidad y autorizo expresamente el tratamiento de los datos personales y sensibles que decido proporcionar para mi atención psicológica. Confirmo que soy mayor de edad.";
export const TOKEN = /^[a-f0-9]{64}$/;
export const NOTES = [
  { id: "observations", label: "Observaciones del primer contacto" },
  { id: "frequency", label: "Frecuencia" },
  { id: "modality", label: "Modalidad" },
  { id: "initial_goals", label: "Objetivos iniciales" },
  { id: "city_date", label: "Ciudad y fecha de la entrevista" },
];
export const notesSchema = z.strictObject(Object.fromEntries(NOTES.map(f => [f.id,z.string().trim().max(3000).optional()])));
const shape = Object.fromEntries(SECTIONS.flatMap(s=>s.fields).map(f=>{
  let validator = z.string().trim().max(f.type === "area" ? 2500 : 300);
  if (f.required) validator=validator.min(1);
  const checked=validator.refine(v=>{
    if (!v) return !f.required;
    if (f.type==="choice") return Boolean(f.options?.includes(v));
    if (f.type==="email") return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v);
    if (f.type==="number") return /^\\d{1,3}$/.test(v) && Number(v)>=18 && Number(v)<=125;
    if (f.type==="date") { const d=new Date(v+"T00:00:00Z"); if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(v)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v)return false; const today=new Date(); const limit=new Date(Date.UTC(today.getUTCFullYear()-18,today.getUTCMonth(),today.getUTCDate())); return d<=limit; }
    return true;
  });
  return [f.id, f.required ? checked : checked.optional()];
}));
export const answersSchema = z.strictObject(shape);
export const submissionSchema = z.strictObject({
  token: z.string().regex(TOKEN), answers: answersSchema, consent: z.literal(true),
  disclaimer: z.literal(true), noticeVersion: z.string().min(1).max(100), website: z.literal("").optional(),
}).refine(v=>new TextEncoder().encode(JSON.stringify(v)).length <= 60000);
