import { describe,it,expect } from "vitest";
import { SECTIONS, answersSchema, submissionSchema, notesSchema } from "@/lib/clinical/anamnesis";
describe("Clinical intake v1",()=>{
 it("preserves five patient sections and unique field ids",()=>{const ids=SECTIONS.flatMap(s=>s.fields.map(f=>f.id));expect(SECTIONS).toHaveLength(5);expect(ids).toHaveLength(33);expect(new Set(ids).size).toBe(ids.length);});
 it("requires name and reason; rejects additional fields and invalid choices",()=>{expect(answersSchema.safeParse({name:"Paciente de prueba",reason:"Consulta"}).success).toBe(true);expect(answersSchema.safeParse({name:"",reason:"Consulta"}).success).toBe(false);expect(answersSchema.safeParse({name:"Paciente",reason:"Consulta",age:"17"}).success).toBe(false);expect(answersSchema.safeParse({name:"Paciente",reason:"Consulta",owner_id:"x"}).success).toBe(false);expect(answersSchema.safeParse({name:"Paciente",reason:"Consulta",laterality:"otro"}).success).toBe(false);});
 it("accepts valid adult age, email and date; rejects malformed or underage values",()=>{
  const adult={name:"Paciente ficticio",reason:"Prueba sintética",age:"35",email:"test@example.com",birth:"1990-01-15"};
  expect(answersSchema.safeParse(adult).success).toBe(true);
  for(const invalid of [{age:"17"},{age:"abc"},{email:"invalid address@example.com"},{birth:"2020-01-01"},{birth:"1990-02-30"}]){
   expect(answersSchema.safeParse({...adult,...invalid}).success).toBe(false);
  }
 });
 it("requires explicit consent and disclaimer; forbids clinical notes in public payload",()=>{const data={token:"a".repeat(64),answers:{name:"Paciente",reason:"Consulta"},consent:true,disclaimer:true,noticeVersion:"v1"};expect(submissionSchema.safeParse(data).success).toBe(true);expect(submissionSchema.safeParse({...data,consent:false}).success).toBe(false);expect(submissionSchema.safeParse({...data,website:"bot"}).success).toBe(false);expect(notesSchema.safeParse({observations:"Nota de prueba"}).success).toBe(true);});
});
