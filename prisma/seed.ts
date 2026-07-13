import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const COLUMNAS = [
  {
    nombre: "Dominio Mental y Productividad Extrema",
    icono: "brain",
    color: "#a855f7",
    descripcion: "Psicología, estoicismo y enfoque láser para dominar tu mente",
    modulos: [
      { titulo: "Psicología de la Abundancia y Desbloqueo del Éxito", nivel: "principiante" },
      { titulo: "Filosofía Estoica y Control Emocional ante la Crisis", nivel: "intermedio" },
      { titulo: "Hackeo de la Atención Digital y Enfoque Láser (Deep Work)", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Biohacking y Alto Rendimiento Humano",
    icono: "heart-pulse",
    color: "#ef4444",
    descripcion: "Optimiza tu cuerpo, sueño y energía para rendir al máximo",
    modulos: [
      { titulo: "Arquitectura del Sueño Reparador y Energía Matutina", nivel: "principiante" },
      { titulo: "Nutrición Cerebral, Ayuno Inteligente y Enfoque", nivel: "intermedio" },
      { titulo: "Rutinas de Desconexión y Longevidad Funcional", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Comunicación Fluida e Idiomas Globales",
    icono: "globe",
    color: "#22d3ee",
    descripcion: "Domina idiomas y comunicate con impacto en cualquier cultura",
    modulos: [
      { titulo: "Inglés de Alta Esfera y Negociación Internacional", nivel: "principiante" },
      { titulo: "Inmersión Cultural y Comprensión de Acentos del Mundo", nivel: "intermedio" },
      { titulo: "Vocabulario Clave para el Comercio y Startups Globales", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Persuasión, Carisma y Marca Personal",
    icono: "mic-2",
    color: "#eab308",
    descripcion: "Oratoria, lenguaje corporal y storytelling para influir",
    modulos: [
      { titulo: "Lenguaje Corporal de Poder y Presencia Ejecutiva", nivel: "principiante" },
      { titulo: "El Arte de Hablar en Público y Storytelling Persuasivo", nivel: "intermedio" },
      { titulo: "Copywriting y Redacción Estratégica para Enamorar Audiencias", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Ingeniería del Futuro y Energías de Vanguardia",
    icono: "zap",
    color: "#fbbf24",
    descripcion: "Energía libre, baterías de estado sólido y sistemas off-grid",
    modulos: [
      { titulo: "Principios de Motores Magnéticos y Energía Auto-sustentable", nivel: "principiante" },
      { titulo: "Avances en Baterías de Estado Sólido y Celdas de Hidrógeno", nivel: "intermedio" },
      { titulo: "Sistemas de Energía Renovable e Independencia de la Red (Off-Grid)", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Hackeo Automotriz y Tecnologías Prácticas",
    icono: "car",
    color: "#3b82f6",
    descripcion: "Retrofitting, domótica, robótica e IoT para creadores",
    modulos: [
      { titulo: "Conversión de Motores Térmicos a Eléctricos (DIY Retrofitting)", nivel: "principiante" },
      { titulo: "Domótica, Automatización de Espacios e Internet de las Cosas", nivel: "intermedio" },
      { titulo: "Robótica Aplicada e Impresión de Componentes Mecánicos", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Finanzas Modernas y Control de Capital",
    icono: "bitcoin",
    color: "#f97316",
    descripcion: "Blockchain, DeFi, tokenización y protección de activos",
    modulos: [
      { titulo: "Ecosistema Cripto, Contratos Inteligentes y Web3 Básica", nivel: "principiante" },
      { titulo: "Tokenización de Propiedades y Nuevos Modelos Inmobiliarios", nivel: "intermedio" },
      { titulo: "Estrategias de Inversión Asimétrica y Protección de Activos", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Inteligencia Artificial y Modelos Digitales",
    icono: "cpu",
    color: "#06b6d4",
    descripcion: "IA, prompts, SaaS y ciberseguridad para emprendedores digitales",
    modulos: [
      { titulo: "Ingeniería de Prompts y Automatización con Agentes de IA", nivel: "principiante" },
      { titulo: "Creación y Arquitectura de Negocios Escalables (SaaS / Apps)", nivel: "intermedio" },
      { titulo: "Ciberseguridad Básica y Privacidad Digital para Emprendedores", nivel: "avanzado" },
    ],
  },
  {
    nombre: "Asombro, Naturaleza y Relajación",
    icono: "sparkles",
    color: "#22c55e",
    descripcion: "Maravillas del mundo, ilusionismo y paisajes sonoros",
    modulos: [
      { titulo: "Maravillas Ocultas del Planeta y Paisajes Visuales 4K", nivel: "principiante" },
      { titulo: "Ilusionismo, Geometría Sagrada y Misterios del Cosmos", nivel: "intermedio" },
      { titulo: "Humor Inteligente, Experimentos Sociales y Paisajes Sonoros (ASMR)", nivel: "avanzado" },
    ],
  },
] as const;

async function main() {
  console.log("🧹 Limpiando datos existentes...");
  await prisma.chatHistory.deleteMany();
  await prisma.userProgress.deleteMany();
  await prisma.videoConcept.deleteMany();
  await prisma.video.deleteMany();
  await prisma.modulo.deleteMany();
  await prisma.rutaCategoria.deleteMany();
  await prisma.ruta.deleteMany();
  await prisma.categoria.deleteMany();
  console.log("✅ Datos limpiados");

  const createdRutas: { id: number; modulos: { id: number; titulo: string }[] }[] = [];

  for (const col of COLUMNAS) {
    const categoria = await prisma.categoria.create({
      data: {
        nombre: col.nombre,
        icono: col.icono,
        color: col.color,
        descripcion: col.descripcion,
      },
    });

    const ruta = await prisma.ruta.create({
      data: {
        titulo: col.nombre,
        slug: slugify(col.nombre),
        descripcion: col.descripcion,
        icono: col.icono,
        color: col.color,
      },
    });

    await prisma.rutaCategoria.create({
      data: { rutaId: ruta.id, categoriaId: categoria.id },
    });

    const modulos = [];
    for (let i = 0; i < col.modulos.length; i++) {
      const m = col.modulos[i];
      const modulo = await prisma.modulo.create({
        data: {
          rutaId: ruta.id,
          titulo: m.titulo,
          orden: i + 1,
          nivel: m.nivel,
        },
      });
      modulos.push(modulo);
    }

    createdRutas.push({ id: ruta.id, modulos });
  }

  console.log("✅ 9 columnas creadas con 27 módulos");

  // ─── Videos ──────────────────────────────────────────────────────────────

  type VideoDef = {
    moduloIdx: number; // index into createdRutas[n].modulos
    rutaIdx: number;   // index into createdRutas
    youtubeId: string;
    titulo: string;
    canalNombre: string;
    canalUrl: string;
    duracion: number;
    orden: number;
    scoreAlexandria?: number;
    conceptos: { name: string; points: number }[];
  };

  const videos: VideoDef[] = [
    // Columna 1 – Dominio Mental
    {
      rutaIdx: 0, moduloIdx: 0,
      youtubeId: "X3n3bP3s0YU",
      titulo: "Asymmetric Risk: The Psychology of Extreme Wealth",
      canalNombre: "Wealth Mindset Lab",
      canalUrl: "https://youtube.com/@wealthmindsetlab",
      duracion: 900, orden: 1, scoreAlexandria: 12.5,
      conceptos: [{ name: "Riesgo Asimétrico", points: 50 }],
    },
    {
      rutaIdx: 0, moduloIdx: 0,
      youtubeId: "KfLx1J7i3pY",
      titulo: "Breaking Generational Scarcity Patterns Forever",
      canalNombre: "Abundance Academy",
      canalUrl: "https://youtube.com/@abundanceacademy",
      duracion: 1500, orden: 2, scoreAlexandria: 9.4,
      conceptos: [{ name: "Mentalidad de Abundancia", points: 50 }],
    },

    // Columna 3 – Comunicación / Idiomas
    {
      rutaIdx: 2, moduloIdx: 0,
      youtubeId: "4xhcABwu3Gw",
      titulo: "El Abecedario en Inglés + Pronunciación",
      canalNombre: "Learn English with Camille",
      canalUrl: "https://youtube.com/@learnenglishwithcamille",
      duracion: 280, orden: 1,
      conceptos: [{ name: "Pronunciación Maestra", points: 50 }],
    },
    {
      rutaIdx: 2, moduloIdx: 0,
      youtubeId: "6lE4O6fXpgs",
      titulo: "Saludos y Presentaciones",
      canalNombre: "Simple-ESL",
      canalUrl: "https://youtube.com/@simple-esl",
      duracion: 600, orden: 2,
      conceptos: [{ name: "Confianza Conversacional", points: 50 }],
    },
    {
      rutaIdx: 2, moduloIdx: 1,
      youtubeId: "H7Xz8J3k2L1",
      titulo: "Global Accent Comprehension for Business",
      canalNombre: "Business English Pro",
      canalUrl: "https://youtube.com/@businessenglishpro",
      duracion: 720, orden: 1, scoreAlexandria: 8.7,
      conceptos: [{ name: "Escucha Global", points: 50 }],
    },

    // Columna 5 – Ingeniería Futuro
    {
      rutaIdx: 4, moduloIdx: 0,
      youtubeId: "M8C8dHQE2Ro",
      titulo: "Magnetic Motor Prototypes: High Efficiency Overunity Test",
      canalNombre: "Free Energy Research",
      canalUrl: "https://youtube.com/@freeenergyresearch",
      duracion: 1200, orden: 1, scoreAlexandria: 15.2,
      conceptos: [{ name: "Leyes Magnéticas Avanzadas", points: 100 }],
    },
    {
      rutaIdx: 4, moduloIdx: 2,
      youtubeId: "0elhIcPVtKE",
      titulo: "Cómo funcionan los paneles solares",
      canalNombre: "U.S. Department of Energy",
      canalUrl: "https://youtube.com/@energy",
      duracion: 150, orden: 1,
      conceptos: [{ name: "Energía Fotovoltaica", points: 50 }],
    },

    // Columna 8 – IA
    {
      rutaIdx: 7, moduloIdx: 0,
      youtubeId: "eYoe2pKgZhs",
      titulo: "Tu primer script de automatización en Python",
      canalNombre: "Dr Python",
      canalUrl: "https://youtube.com/@drpython",
      duracion: 1200, orden: 1,
      conceptos: [{ name: "Automatización con IA", points: 50 }],
    },

    // Columna 9 – Asombro
    {
      rutaIdx: 8, moduloIdx: 0,
      youtubeId: "9Qn9W1yT2qM",
      titulo: "Deep Ocean Secrets: Extreme Bioluminescence Documentary",
      canalNombre: "Planet Earth 4K",
      canalUrl: "https://youtube.com/@planetearth4k",
      duracion: 1800, orden: 1, scoreAlexandria: 22.1,
      conceptos: [{ name: "Asombro Natural", points: 30 }],
    },
    {
      rutaIdx: 8, moduloIdx: 1,
      youtubeId: "6K7KjFh2lp0",
      titulo: "Close-Up Magic That Defies Logic: Expert Tutorial",
      canalNombre: "Magic Revealed",
      canalUrl: "https://youtube.com/@magicrevealed",
      duracion: 600, orden: 1, scoreAlexandria: 18.3,
      conceptos: [{ name: "Ilusionismo Avanzado", points: 50 }],
    },
  ];

  for (const v of videos) {
    const modulo = createdRutas[v.rutaIdx].modulos[v.moduloIdx];
    const video = await prisma.video.create({
      data: {
        moduloId: modulo.id,
        youtubeId: v.youtubeId,
        tituloPersonalizado: v.titulo,
        canalNombre: v.canalNombre,
        canalUrl: v.canalUrl,
        duracion: v.duracion,
        thumbnailUrl: `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
        orden: v.orden,
        scoreAlexandria: v.scoreAlexandria ?? null,
      },
    });
    for (const c of v.conceptos) {
      await prisma.videoConcept.create({
        data: { videoId: video.id, conceptName: c.name, pointsValue: c.points },
      });
    }
  }

  console.log("✅ 10 videos creados con conceptos");

  // ─── Admin user ──────────────────────────────────────────────────────────

  const adminPassword = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@alexandria.app" },
    update: {},
    create: {
      email: "admin@alexandria.app",
      name: "Admin",
      password: adminPassword,
      role: "admin",
    },
  });

  console.log("✅ Seed completado exitosamente");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Error durante el seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
