import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

function write(name, data, nextId) {
  writeFileSync(
    join(DATA_DIR, `${name}.json`),
    JSON.stringify({ data, nextId }, null, 2),
    "utf-8"
  );
}

// ── Categorías ──────────────────────────────────────────────
const categorias = [
  { id: 1, nombre: "Dominio Mental y Productividad Extrema", icono: "brain", color: "#a855f7", descripcion: "Psicología, estoicismo y enfoque láser para dominar tu mente" },
  { id: 2, nombre: "Biohacking y Alto Rendimiento Humano", icono: "heart-pulse", color: "#ef4444", descripcion: "Optimiza tu cuerpo, sueño y energía para rendir al máximo" },
  { id: 3, nombre: "Comunicación Fluida e Idiomas Globales", icono: "globe", color: "#22d3ee", descripcion: "Domina idiomas y comunicate con impacto en cualquier cultura" },
  { id: 4, nombre: "Persuasión, Carisma y Marca Personal", icono: "mic-2", color: "#eab308", descripcion: "Oratoria, lenguaje corporal y storytelling para influir" },
  { id: 5, nombre: "Ingeniería del Futuro y Energías de Vanguardia", icono: "zap", color: "#fbbf24", descripcion: "Energía libre, baterías de estado sólido y sistemas off-grid" },
  { id: 6, nombre: "Hackeo Automotriz y Tecnologías Prácticas", icono: "car", color: "#3b82f6", descripcion: "Retrofitting, domótica, robótica e IoT para creadores" },
  { id: 7, nombre: "Finanzas Modernas y Control de Capital", icono: "bitcoin", color: "#f97316", descripcion: "Blockchain, DeFi, tokenización y protección de activos" },
  { id: 8, nombre: "Inteligencia Artificial y Modelos Digitales", icono: "cpu", color: "#06b6d4", descripcion: "IA, prompts, SaaS y ciberseguridad para emprendedores digitales" },
  { id: 9, nombre: "Asombro, Naturaleza y Relajación", icono: "sparkles", color: "#22c55e", descripcion: "Maravillas del mundo, ilusionismo y paisajes sonoros" },
];
write("categorias", categorias, 10);

// ── Rutas (una por categoría) ───────────────────────────────
const rutas = [
  { id: 1, titulo: "Dominio Mental y Productividad Extrema", slug: "dominio-mental-y-productividad-extrema", descripcion: "Psicología, estoicismo y enfoque láser para dominar tu mente", icono: "brain", color: "#a855f7", categoriaIds: [1] },
  { id: 2, titulo: "Biohacking y Alto Rendimiento Humano", slug: "biohacking-y-alto-rendimiento-humano", descripcion: "Optimiza tu cuerpo, sueño y energía para rendir al máximo", icono: "heart-pulse", color: "#ef4444", categoriaIds: [2] },
  { id: 3, titulo: "Comunicación Fluida e Idiomas Globales", slug: "comunicacion-fluida-e-idiomas-globales", descripcion: "Domina idiomas y comunicate con impacto en cualquier cultura", icono: "globe", color: "#22d3ee", categoriaIds: [3] },
  { id: 4, titulo: "Persuasión, Carisma y Marca Personal", slug: "persuasion-carisma-y-marca-personal", descripcion: "Oratoria, lenguaje corporal y storytelling para influir", icono: "mic-2", color: "#eab308", categoriaIds: [4] },
  { id: 5, titulo: "Ingeniería del Futuro y Energías de Vanguardia", slug: "ingenieria-del-futuro-y-energias-de-vanguardia", descripcion: "Energía libre, baterías de estado sólido y sistemas off-grid", icono: "zap", color: "#fbbf24", categoriaIds: [5] },
  { id: 6, titulo: "Hackeo Automotriz y Tecnologías Prácticas", slug: "hackeo-automotriz-y-tecnologias-practicas", descripcion: "Retrofitting, domótica, robótica e IoT para creadores", icono: "car", color: "#3b82f6", categoriaIds: [6] },
  { id: 7, titulo: "Finanzas Modernas y Control de Capital", slug: "finanzas-modernas-y-control-de-capital", descripcion: "Blockchain, DeFi, tokenización y protección de activos", icono: "bitcoin", color: "#f97316", categoriaIds: [7] },
  { id: 8, titulo: "Inteligencia Artificial y Modelos Digitales", slug: "inteligencia-artificial-y-modelos-digitales", descripcion: "IA, prompts, SaaS y ciberseguridad para emprendedores digitales", icono: "cpu", color: "#06b6d4", categoriaIds: [8] },
  { id: 9, titulo: "Asombro, Naturaleza y Relajación", slug: "asombro-naturaleza-y-relajacion", descripcion: "Maravillas del mundo, ilusionismo y paisajes sonoros", icono: "sparkles", color: "#22c55e", categoriaIds: [9] },
];
write("rutas", rutas, 10);

// ── Módulos ─────────────────────────────────────────────────
const modulos = [
  // Ruta 1 – Dominio Mental
  { id: 1, rutaId: 1, titulo: "Psicología de la Abundancia y Desbloqueo del Éxito", orden: 1, nivel: "principiante" },
  { id: 2, rutaId: 1, titulo: "Filosofía Estoica y Control Emocional ante la Crisis", orden: 2, nivel: "intermedio" },
  { id: 3, rutaId: 1, titulo: "Hackeo de la Atención Digital y Enfoque Láser (Deep Work)", orden: 3, nivel: "avanzado" },
  // Ruta 2 – Biohacking
  { id: 4, rutaId: 2, titulo: "Arquitectura del Sueño Reparador y Energía Matutina", orden: 1, nivel: "principiante" },
  { id: 5, rutaId: 2, titulo: "Nutrición Cerebral, Ayuno Inteligente y Enfoque", orden: 2, nivel: "intermedio" },
  { id: 6, rutaId: 2, titulo: "Rutinas de Desconexión y Longevidad Funcional", orden: 3, nivel: "avanzado" },
  // Ruta 3 – Comunicación
  { id: 7, rutaId: 3, titulo: "Inglés de Alta Esfera y Negociación Internacional", orden: 1, nivel: "principiante" },
  { id: 8, rutaId: 3, titulo: "Inmersión Cultural y Comprensión de Acentos del Mundo", orden: 2, nivel: "intermedio" },
  { id: 9, rutaId: 3, titulo: "Vocabulario Clave para el Comercio y Startups Globales", orden: 3, nivel: "avanzado" },
  // Ruta 4 – Persuasión
  { id: 10, rutaId: 4, titulo: "Lenguaje Corporal de Poder y Presencia Ejecutiva", orden: 1, nivel: "principiante" },
  { id: 11, rutaId: 4, titulo: "El Arte de Hablar en Público y Storytelling Persuasivo", orden: 2, nivel: "intermedio" },
  { id: 12, rutaId: 4, titulo: "Copywriting y Redacción Estratégica para Enamorar Audiencias", orden: 3, nivel: "avanzado" },
  // Ruta 5 – Ingeniería
  { id: 13, rutaId: 5, titulo: "Principios de Motores Magnéticos y Energía Auto-sustentable", orden: 1, nivel: "principiante" },
  { id: 14, rutaId: 5, titulo: "Avances en Baterías de Estado Sólido y Celdas de Hidrógeno", orden: 2, nivel: "intermedio" },
  { id: 15, rutaId: 5, titulo: "Sistemas de Energía Renovable e Independencia de la Red (Off-Grid)", orden: 3, nivel: "avanzado" },
  // Ruta 6 – Tecnologías
  { id: 16, rutaId: 6, titulo: "Conversión de Motores Térmicos a Eléctricos (DIY Retrofitting)", orden: 1, nivel: "principiante" },
  { id: 17, rutaId: 6, titulo: "Domótica, Automatización de Espacios e Internet de las Cosas", orden: 2, nivel: "intermedio" },
  { id: 18, rutaId: 6, titulo: "Robótica Aplicada e Impresión de Componentes Mecánicos", orden: 3, nivel: "avanzado" },
  // Ruta 7 – Finanzas
  { id: 19, rutaId: 7, titulo: "Ecosistema Cripto, Contratos Inteligentes y Web3 Básica", orden: 1, nivel: "principiante" },
  { id: 20, rutaId: 7, titulo: "Tokenización de Propiedades y Nuevos Modelos Inmobiliarios", orden: 2, nivel: "intermedio" },
  { id: 21, rutaId: 7, titulo: "Estrategias de Inversión Asimétrica y Protección de Activos", orden: 3, nivel: "avanzado" },
  // Ruta 8 – IA
  { id: 22, rutaId: 8, titulo: "Ingeniería de Prompts y Automatización con Agentes de IA", orden: 1, nivel: "principiante" },
  { id: 23, rutaId: 8, titulo: "Creación y Arquitectura de Negocios Escalables (SaaS / Apps)", orden: 2, nivel: "intermedio" },
  { id: 24, rutaId: 8, titulo: "Ciberseguridad Básica y Privacidad Digital para Emprendedores", orden: 3, nivel: "avanzado" },
  // Ruta 9 – Asombro
  { id: 25, rutaId: 9, titulo: "Maravillas Ocultas del Planeta y Paisajes Visuales 4K", orden: 1, nivel: "principiante" },
  { id: 26, rutaId: 9, titulo: "Ilusionismo, Geometría Sagrada y Misterios del Cosmos", orden: 2, nivel: "intermedio" },
  { id: 27, rutaId: 9, titulo: "Humor Inteligente, Experimentos Sociales y Paisajes Sonoros (ASMR)", orden: 3, nivel: "avanzado" },
];
write("modulos", modulos, 28);

// ── Videos ───────────────────────────────────────────────────
const videos = [
  // Ruta 1, Módulo 0 – Dominio Mental / Abundancia
  { id: 1, moduloId: 1, youtubeId: "X3n3bP3s0YU", tituloPersonalizado: "Asymmetric Risk: The Psychology of Extreme Wealth", canalNombre: "Wealth Mindset Lab", canalUrl: "https://youtube.com/@wealthmindsetlab", thumbnailUrl: "https://i.ytimg.com/vi/X3n3bP3s0YU/hqdefault.jpg", duracion: 900, orden: 1, activo: true, scoreAlexandria: 12.5 },
  { id: 2, moduloId: 1, youtubeId: "KfLx1J7i3pY", tituloPersonalizado: "Breaking Generational Scarcity Patterns Forever", canalNombre: "Abundance Academy", canalUrl: "https://youtube.com/@abundanceacademy", thumbnailUrl: "https://i.ytimg.com/vi/KfLx1J7i3pY/hqdefault.jpg", duracion: 1500, orden: 2, activo: true, scoreAlexandria: 9.4 },
  // Ruta 3, Módulo 0 – Inglés
  { id: 3, moduloId: 7, youtubeId: "4xhcABwu3Gw", tituloPersonalizado: "El Abecedario en Inglés + Pronunciación", canalNombre: "Learn English with Camille", canalUrl: "https://youtube.com/@learnenglishwithcamille", thumbnailUrl: "https://i.ytimg.com/vi/4xhcABwu3Gw/hqdefault.jpg", duracion: 280, orden: 1, activo: true },
  { id: 4, moduloId: 7, youtubeId: "6lE4O6fXpgs", tituloPersonalizado: "Saludos y Presentaciones", canalNombre: "Simple-ESL", canalUrl: "https://youtube.com/@simple-esl", thumbnailUrl: "https://i.ytimg.com/vi/6lE4O6fXpgs/hqdefault.jpg", duracion: 600, orden: 2, activo: true },
  // Ruta 3, Módulo 1 – Acentos
  { id: 5, moduloId: 8, youtubeId: "H7Xz8J3k2L1", tituloPersonalizado: "Global Accent Comprehension for Business", canalNombre: "Business English Pro", canalUrl: "https://youtube.com/@businessenglishpro", thumbnailUrl: "https://i.ytimg.com/vi/H7Xz8J3k2L1/hqdefault.jpg", duracion: 720, orden: 1, activo: true, scoreAlexandria: 8.7 },
  // Ruta 5, Módulo 0 – Motores Magnéticos
  { id: 6, moduloId: 13, youtubeId: "M8C8dHQE2Ro", tituloPersonalizado: "Magnetic Motor Prototypes: High Efficiency Overunity Test", canalNombre: "Free Energy Research", canalUrl: "https://youtube.com/@freeenergyresearch", thumbnailUrl: "https://i.ytimg.com/vi/M8C8dHQE2Ro/hqdefault.jpg", duracion: 1200, orden: 1, activo: true, scoreAlexandria: 15.2 },
  // Ruta 5, Módulo 2 – Off-grid
  { id: 7, moduloId: 15, youtubeId: "0elhIcPVtKE", tituloPersonalizado: "Cómo funcionan los paneles solares", canalNombre: "U.S. Department of Energy", canalUrl: "https://youtube.com/@energy", thumbnailUrl: "https://i.ytimg.com/vi/0elhIcPVtKE/hqdefault.jpg", duracion: 150, orden: 1, activo: true },
  // Ruta 8, Módulo 0 – IA
  { id: 8, moduloId: 22, youtubeId: "eYoe2pKgZhs", tituloPersonalizado: "Tu primer script de automatización en Python", canalNombre: "Dr Python", canalUrl: "https://youtube.com/@drpython", thumbnailUrl: "https://i.ytimg.com/vi/eYoe2pKgZhs/hqdefault.jpg", duracion: 1200, orden: 1, activo: true },
  // Ruta 9, Módulo 0 – Naturaleza
  { id: 9, moduloId: 25, youtubeId: "9Qn9W1yT2qM", tituloPersonalizado: "Deep Ocean Secrets: Extreme Bioluminescence Documentary", canalNombre: "Planet Earth 4K", canalUrl: "https://youtube.com/@planetearth4k", thumbnailUrl: "https://i.ytimg.com/vi/9Qn9W1yT2qM/hqdefault.jpg", duracion: 1800, orden: 1, activo: true, scoreAlexandria: 22.1 },
  // Ruta 9, Módulo 1 – Ilusionismo
  { id: 10, moduloId: 26, youtubeId: "6K7KjFh2lp0", tituloPersonalizado: "Close-Up Magic That Defies Logic: Expert Tutorial", canalNombre: "Magic Revealed", canalUrl: "https://youtube.com/@magicrevealed", thumbnailUrl: "https://i.ytimg.com/vi/6K7KjFh2lp0/hqdefault.jpg", duracion: 600, orden: 1, activo: true, scoreAlexandria: 18.3 },
];
write("videos", videos, 11);

// ── Video Concepts ──────────────────────────────────────────
const videoConcepts = [
  { id: 1, videoId: 1, conceptName: "Riesgo Asimétrico", pointsValue: 50 },
  { id: 2, videoId: 2, conceptName: "Mentalidad de Abundancia", pointsValue: 50 },
  { id: 3, videoId: 3, conceptName: "Pronunciación Maestra", pointsValue: 50 },
  { id: 4, videoId: 4, conceptName: "Confianza Conversacional", pointsValue: 50 },
  { id: 5, videoId: 5, conceptName: "Escucha Global", pointsValue: 50 },
  { id: 6, videoId: 6, conceptName: "Leyes Magnéticas Avanzadas", pointsValue: 100 },
  { id: 7, videoId: 7, conceptName: "Energía Fotovoltaica", pointsValue: 50 },
  { id: 8, videoId: 8, conceptName: "Automatización con IA", pointsValue: 50 },
  { id: 9, videoId: 9, conceptName: "Asombro Natural", pointsValue: 30 },
  { id: 10, videoId: 10, conceptName: "Ilusionismo Avanzado", pointsValue: 50 },
];
write("videoConcepts", videoConcepts, 11);

// ── Users ───────────────────────────────────────────────────
const adminPassword = bcrypt.hashSync("admin123", 12);
const users = [
  { id: "admin-1", name: "Admin Alexandria", email: "admin@alexandria.app", password: adminPassword, role: "admin" },
];
write("users", users, 2);
write("accounts", [], 1);
write("userProgress", [], 1);
write("userStats", [], 1);
write("chatHistory", [], 1);

console.log("✅ Seed completado — 9 categorías, 9 rutas, 27 módulos, 10 videos");
