import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

function getDataDir() {
  return join(process.cwd(), "data");
}

function ensureDir() {
  const d = getDataDir();
  if (!existsSync(d)) mkdirSync(d, { recursive: true });
}

function filePath(name: string): string {
  return join(getDataDir(), `${name}.json`);
}

function load<T>(name: string): { data: T[]; nextId: number } {
  ensureDir();
  const fp = filePath(name);
  if (!existsSync(fp)) return { data: [], nextId: 1 };
  try {
    return JSON.parse(readFileSync(fp, "utf-8"));
  } catch {
    return { data: [], nextId: 1 };
  }
}

function save<T>(name: string, store: { data: T[]; nextId: number }): void {
  ensureDir();
  writeFileSync(filePath(name), JSON.stringify(store, null, 2), "utf-8");
}

export function createRepo<T extends { id: number | string }>(name: string) {
  async function findAll(): Promise<T[]> {
    return load<T>(name).data;
  }

  async function findById(id: number | string): Promise<T | null> {
    return load<T>(name).data.find((e: any) => e.id === id) ?? null;
  }

  async function findFirst(predicate: Partial<T>): Promise<T | null> {
    return load<T>(name).data.find((e: any) =>
      Object.entries(predicate).every(([k, v]) => (e as any)[k] === v)
    ) ?? null;
  }

  async function findMany(predicate?: Partial<T>): Promise<T[]> {
    const all = load<T>(name).data;
    if (!predicate) return all;
    return all.filter((e: any) =>
      Object.entries(predicate).every(([k, v]) => (e as any)[k] === v)
    );
  }

  async function count(predicate?: Partial<T>): Promise<number> {
    return (await findMany(predicate)).length;
  }

  async function create(data: Partial<T>): Promise<T> {
    const store = load<T>(name);
    const id = (typeof store.nextId === "number" ? store.nextId : String(Date.now())) as any;
    const newId = typeof id === "number" ? store.nextId++ : String(Date.now());
    const next = store.nextId;
    const entry = { ...data, id: newId } as unknown as T;
    store.data.push(entry);
    store.nextId = next;
    save(name, store);
    return entry;
  }

  async function update(id: number | string, data: Partial<T>): Promise<T | null> {
    const store = load<T>(name);
    const idx = store.data.findIndex((e: any) => e.id === id);
    if (idx === -1) return null;
    store.data[idx] = { ...store.data[idx], ...data };
    save(name, store);
    return store.data[idx];
  }

  async function remove(id: number | string): Promise<void> {
    const store = load<T>(name);
    store.data = store.data.filter((e: any) => e.id !== id);
    save(name, store);
  }

  async function upsert(query: Partial<T>, data: Partial<T>): Promise<T> {
    const existing = await findFirst(query);
    if (existing) {
      await update(existing.id as any, data);
      return { ...existing, ...data };
    }
    return create(data as any);
  }

  return { findAll, findById, findFirst, findMany, count, create, update, remove, upsert };
}

export type Repo<T extends { id: number | string }> = ReturnType<typeof createRepo<T>>;

export interface UserFields {
  id: string;
  name?: string | null;
  email?: string | null;
  emailVerified?: string | null;
  image?: string | null;
  password?: string | null;
  role: string;
}

export interface AccountFields {
  id: string;
  userId: string;
  type: string;
  provider: string;
  providerAccountId: string;
  refresh_token?: string | null;
  access_token?: string | null;
  expires_at?: number | null;
  token_type?: string | null;
  scope?: string | null;
  id_token?: string | null;
  session_state?: string | null;
}

export interface CategoriaFields {
  id: number;
  nombre: string;
  icono?: string | null;
  color?: string | null;
  descripcion?: string | null;
}

export interface RutaFields {
  id: number;
  titulo: string;
  slug: string;
  descripcion?: string | null;
  icono?: string | null;
  color?: string | null;
  categoriaIds: number[];
}

export interface ModuloFields {
  id: number;
  rutaId: number;
  titulo: string;
  descripcion?: string | null;
  orden: number;
  nivel: string;
}

export interface VideoFields {
  id: number;
  moduloId: number;
  youtubeId: string;
  tituloPersonalizado?: string | null;
  descripcion?: string | null;
  canalNombre?: string | null;
  canalUrl?: string | null;
  thumbnailUrl?: string | null;
  duracion: number;
  resumen?: string | null;
  notasTecnicas?: string | null;
  scoreAlexandria?: number | null;
  orden: number;
  activo: boolean;
}

export interface VideoConceptFields {
  id: number;
  videoId: number;
  conceptName: string;
  pointsValue: number;
}

export interface UserProgressFields {
  id: number;
  userId: string;
  videoId: number;
  completado: boolean;
  rating?: number | null;
}

export interface UserStatsFields {
  id: number;
  userId: string;
  totalVistos: number;
  totalRatings: number;
  totalScore: number;
  puntosTotales: number;
}

export interface ChatHistoryFields {
  id: number;
  userId: string;
  role: string;
  content: string;
  moduloId?: number | null;
  videoId?: number | null;
}

export const db = {
  users: createRepo<UserFields>("users"),
  accounts: createRepo<AccountFields>("accounts"),
  categorias: createRepo<CategoriaFields>("categorias"),
  rutas: createRepo<RutaFields>("rutas"),
  modulos: createRepo<ModuloFields>("modulos"),
  videos: createRepo<VideoFields>("videos"),
  videoConcepts: createRepo<VideoConceptFields>("videoConcepts"),
  userProgress: createRepo<UserProgressFields>("userProgress"),
  userStats: createRepo<UserStatsFields>("userStats"),
  chatHistory: createRepo<ChatHistoryFields>("chatHistory"),
};

export function getRutasConCategorias() {
  const rutas = load<RutaFields>("rutas").data;
  const categorias = load<CategoriaFields>("categorias").data;
  return rutas.map((r) => ({
    ...r,
    categorias: (r.categoriaIds ?? []).map((cid) => ({
      categoria: categorias.find((c) => c.id === cid) ?? null,
    })),
  }));
}
