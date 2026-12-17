import type { Metadata } from "next";
import AnamnesisForm from "./form";
export const metadata: Metadata={title:"Ficha de anamnesis | Entrevista inicial",robots:{index:false,follow:false},referrer:"no-referrer"};
export default function Page(){return <AnamnesisForm/>;}
