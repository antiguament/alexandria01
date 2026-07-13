import {
  Brain,
  Dna,
  Globe,
  Mic,
  Atom,
  Car,
  Bitcoin,
  Bot,
  Mountain,
} from "lucide-react";

export const COLUMN_ICONS: Record<string, React.ReactNode> = {
  "Dominio Mental y Productividad Extrema": <Brain size={28} className="drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />,
  "Biohacking y Alto Rendimiento Humano": <Dna size={28} className="drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />,
  "Comunicación Fluida e Idiomas Globales": <Globe size={28} className="drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />,
  "Persuasión, Carisma y Marca Personal": <Mic size={28} className="drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" />,
  "Ingeniería del Futuro y Energías de Vanguardia": <Atom size={28} className="drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" />,
  "Hackeo Automotriz y Tecnologías Prácticas": <Car size={28} className="drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />,
  "Finanzas Modernas y Control de Capital": <Bitcoin size={28} className="drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]" />,
  "Inteligencia Artificial y Modelos Digitales": <Bot size={28} className="drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />,
  "Asombro, Naturaleza y Relajación": <Mountain size={28} className="drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" />,
};
