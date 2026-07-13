"use client";

import { useEffect, useState, useRef } from "react";
import { Loader2, Sparkles, Search, RotateCw, Plus, X, Pencil } from "lucide-react";

const LS_KEY = "alexandria_preset_keywords";
const SLOT_COUNT = 10;
const EMPTY_SLOTS = Array<string>(SLOT_COUNT).fill("");

interface Categoria {
  id: number;
  nombre: string;
}

interface Modulo {
  id: number;
  titulo: string;
  nivel: string;
}

interface Ruta {
  id: number;
  titulo: string;
  categorias: { categoria: Categoria }[];
  modulos: Modulo[];
}

interface DynamicMissionGeneratorProps {
  onTriggerSearch: (query: string) => void;
}

export function DynamicMissionGenerator({ onTriggerSearch }: DynamicMissionGeneratorProps) {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [selectedCat, setSelectedCat] = useState("");
  const [selectedMod, setSelectedMod] = useState("");
  const [availableMods, setAvailableMods] = useState<Modulo[]>([]);
  const [prompts, setPrompts] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [selectedLang, setSelectedLang] = useState("en");
  const [error, setError] = useState("");
  const [keywords, setKeywords] = useState<string[]>(EMPTY_SLOTS);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editingVal, setEditingVal] = useState("");
  const [selectedFixed, setSelectedFixed] = useState<Set<number>>(new Set());
  const [extraKeywords, setExtraKeywords] = useState<string[]>([]);
  const [selectedExtra, setSelectedExtra] = useState<Set<number>>(new Set());
  const [extraInput, setExtraInput] = useState("");
  const extraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === SLOT_COUNT && parsed.some((k: string) => k)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setKeywords(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(keywords));
  }, [keywords]);

  useEffect(() => {
    fetch("/api/rutas")
      .then((r) => r.json())
      .then(setRutas)
      .catch(() => {});
  }, []);

  const handleCatChange = (catId: string) => {
    setSelectedCat(catId);
    setSelectedMod("");
    setPrompts([]);
    setEditingIdx(null);
    setExtraKeywords([]);
    setSelectedExtra(new Set());
    setSelectedFixed(new Set());
    const ruta = rutas.find((r) => String(r.id) === catId);
    setAvailableMods(ruta?.modulos ?? []);
  };

  const toggleFixed = (idx: number) => {
    const next = new Set(selectedFixed);
    if (next.has(idx)) next.delete(idx); else next.add(idx);
    setSelectedFixed(next);
  };

  const toggleExtra = (idx: number) => {
    const next = new Set(selectedExtra);
    if (next.has(idx)) next.delete(idx); else next.add(idx);
    setSelectedExtra(next);
  };

  const clearSlot = (idx: number) => {
    const next = new Set(selectedFixed);
    next.delete(idx);
    setSelectedFixed(next);
    const updated = [...keywords];
    updated[idx] = "";
    setKeywords(updated);
    if (editingIdx === idx) setEditingIdx(null);
  };

  const startEdit = (idx: number) => {
    setEditingIdx(idx);
    setEditingVal(keywords[idx]);
  };

  const saveEdit = (idx: number) => {
    const updated = [...keywords];
    updated[idx] = editingVal.trim();
    setKeywords(updated);
    setEditingIdx(null);
  };

  const addExtra = () => {
    const trimmed = extraInput.trim();
    if (trimmed && !extraKeywords.includes(trimmed) && !keywords.includes(trimmed)) {
      setExtraKeywords([...extraKeywords, trimmed]);
      setExtraInput("");
    }
    extraRef.current?.focus();
  };

  const removeExtra = (idx: number) => {
    const next = new Set(selectedExtra);
    next.delete(idx);
    setSelectedExtra(next);
    setExtraKeywords(extraKeywords.filter((_, i) => i !== idx));
  };

  const getActiveKeywords = (): string[] => {
    const fixed = keywords.filter((_, i) => selectedFixed.has(i) && keywords[i]);
    const extra = extraKeywords.filter((_, i) => selectedExtra.has(i));
    return [...fixed, ...extra];
  };

  const handleGenerate = async () => {
    if (!selectedCat || !selectedMod) return;
    setGenerating(true);
    setError("");

    const ruta = rutas.find((r) => String(r.id) === selectedCat);
    const modulo = ruta?.modulos.find((m) => String(m.id) === selectedMod);
    if (!ruta || !modulo) {
      setError("Error al obtener datos");
      setGenerating(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/generate-keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoria: ruta.titulo,
          modulo: modulo.titulo,
          idioma: selectedLang,
          keywords: getActiveKeywords(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.prompts) {
        setPrompts(data.prompts);
      } else {
        setError(data.error || "No se pudo generar el prompt");
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="rounded-xl border border-yellow-800/30 bg-gradient-to-br from-yellow-950/20 to-zinc-900/50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles size={16} className="text-yellow-400" />
        <h2 className="text-sm font-bold text-yellow-400">
          Generador Inteligente de Búsqueda
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Categoría</label>
          <select
            value={selectedCat}
            onChange={(e) => handleCatChange(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-yellow-500/50"
          >
            <option value="">Seleccionar</option>
            {rutas.map((r) => (
              <option key={r.id} value={r.id}>
                {r.titulo}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Módulo</label>
          <select
            value={selectedMod}
            onChange={(e) => setSelectedMod(e.target.value)}
            disabled={!selectedCat}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-yellow-500/50 disabled:opacity-40"
          >
            <option value="">Seleccionar</option>
            {availableMods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.titulo}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        <label className="text-xs font-medium text-zinc-400">
          10 palabras clave fijas
          <span className="ml-1 text-zinc-600">(click para activar, ✏️ editar, ✕ borrar)</span>
        </label>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-5">
          {keywords.map((kw, i) => {
            const isSelected = selectedFixed.has(i);
            return (
              <div
                key={i}
                className={`group flex items-center gap-0.5 rounded-lg border px-1.5 py-1 text-xs transition-all ${
                  editingIdx === i
                    ? "border-yellow-600/50 bg-zinc-800"
                    : kw
                      ? isSelected
                        ? "border-yellow-500/60 bg-yellow-900/20"
                        : "border-zinc-700/60 bg-zinc-800/80"
                      : "border-zinc-800/40 bg-zinc-900/30"
                }`}
              >
                {editingIdx === i ? (
                  <input
                    value={editingVal}
                    onChange={(e) => setEditingVal(e.target.value)}
                    onBlur={() => saveEdit(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(i);
                      if (e.key === "Escape") setEditingIdx(null);
                    }}
                    className="w-full bg-transparent text-center text-[11px] text-zinc-200 outline-none"
                    autoFocus
                  />
                ) : (
                  <>
                    {kw ? (
                      <>
                        <button
                          onClick={() => toggleFixed(i)}
                          className={`flex-1 truncate text-center font-medium transition-all ${
                            isSelected
                              ? "text-yellow-300"
                              : "text-zinc-300 hover:text-zinc-100"
                          }`}
                          title={`${kw}${isSelected ? " (activa)" : " (clic para activar)"}`}
                        >
                          {kw}
                        </button>
                        <button
                          onClick={() => startEdit(i)}
                          className="shrink-0 text-zinc-600 opacity-0 transition-all hover:text-yellow-400 group-hover:opacity-100"
                        >
                          <Pencil size={10} />
                        </button>
                        <button
                          onClick={() => clearSlot(i)}
                          className="shrink-0 text-zinc-600 opacity-0 transition-all hover:text-red-400 group-hover:opacity-100"
                        >
                          <X size={10} />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEdit(i)}
                        className="flex w-full items-center justify-center gap-0.5 text-zinc-600 hover:text-zinc-400"
                      >
                        <Plus size={10} />
                        <span className="text-[11px]">vacío</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        <label className="text-xs font-medium text-zinc-400">Extras <span className="text-zinc-600">(no guardadas)</span></label>
        <div className="flex flex-wrap gap-1.5">
          {extraKeywords.map((kw, i) => {
            const isSelected = selectedExtra.has(i);
            return (
              <div
                key={i}
                className={`group flex items-center gap-1 rounded-lg border px-2 py-1 text-xs transition-all ${
                  isSelected
                    ? "border-yellow-500/60 bg-yellow-900/20"
                    : "border-zinc-700/50 bg-zinc-800/60"
                }`}
              >
                <button
                  onClick={() => toggleExtra(i)}
                  className={`transition-all ${isSelected ? "text-yellow-300" : "text-zinc-300 hover:text-zinc-100"}`}
                >
                  {kw}
                </button>
                <button
                  onClick={() => removeExtra(i)}
                  className="text-zinc-600 transition-all hover:text-red-400"
                >
                  <X size={10} />
                </button>
              </div>
            );
          })}
          <div className="flex items-center gap-1">
            <input
              ref={extraRef}
              value={extraInput}
              onChange={(e) => setExtraInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addExtra(); }}
              placeholder="Añadir extra..."
              className="w-24 rounded-lg border border-zinc-700/60 bg-zinc-800/40 px-2 py-1 text-[11px] text-zinc-400 outline-none placeholder:text-zinc-600 focus:border-yellow-500/40"
            />
            <button
              onClick={addExtra}
              disabled={!extraInput.trim()}
              className="flex items-center gap-1 rounded-lg bg-zinc-800/60 px-2 py-1 text-xs text-zinc-400 transition-all hover:text-zinc-200 disabled:opacity-30"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        <label className="text-xs font-medium text-zinc-400">Idioma de búsqueda</label>
        <div className="flex flex-wrap gap-1.5">
          {[
            { code: "en", label: "🇬🇧 EN" },
            { code: "es", label: "🇪🇸 ES" },
            { code: "de", label: "🇩🇪 DE" },
            { code: "ja", label: "🇯🇵 JA" },
            { code: "hi", label: "🇮🇳 HI" },
            { code: "zh", label: "🇨🇳 ZH" },
            { code: "pt", label: "🇧🇷 PT" },
            { code: "fr", label: "🇫🇷 FR" },
            { code: "ko", label: "🇰🇷 KO" },
            { code: "ar", label: "🇸🇦 AR" },
          ].map((lang) => (
            <button
              key={lang.code}
              onClick={() => { setSelectedLang(lang.code); setPrompts([]); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold tracking-wide transition-all ${
                selectedLang === lang.code
                  ? "bg-yellow-600/30 text-yellow-300 ring-1 ring-yellow-500/40"
                  : "border border-zinc-700 bg-zinc-800/60 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={!selectedCat || !selectedMod || generating}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-yellow-700/40 bg-yellow-600/20 px-4 py-2.5 text-sm font-medium text-yellow-300 transition-all hover:bg-yellow-600/30 hover:text-yellow-200 disabled:opacity-40"
      >
        {generating ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Sparkles size={16} />
        )}
        {generating ? "Generando prompt..." : "🤖 Idear Prompt"}
      </button>

      {error && (
        <div className="mt-2 rounded-lg border border-red-900/40 bg-red-950/20 px-3 py-2 text-xs text-red-400">
          {error}
        </div>
      )}

      {prompts.length > 0 && (
        <div className="mt-3 space-y-3">
          <label className="text-xs font-medium text-zinc-500">
            Prompt generado — <span className="text-zinc-600">selecciona una opción o edítala libremente</span>
          </label>
          {prompts.map((p, i) => (
            <div key={i} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-yellow-600">
                  Opción {i + 1}
                </span>
                <button
                  onClick={() => onTriggerSearch(prompts[i])}
                  className="flex items-center gap-1 rounded-md bg-yellow-600/20 px-2.5 py-1 text-[11px] font-medium text-yellow-400 transition-all hover:bg-yellow-600/30"
                >
                  <Search size={10} />
                  Buscar
                </button>
              </div>
              <textarea
                value={prompts[i]}
                onChange={(e) => {
                  const next = [...prompts];
                  next[i] = e.target.value;
                  setPrompts(next);
                }}
                rows={2}
                className="w-full rounded-lg border border-zinc-700/60 bg-zinc-800/40 px-2.5 py-1.5 text-xs text-zinc-300 outline-none focus:border-yellow-500/40 resize-none"
              />
            </div>
          ))}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 py-2 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-600 hover:text-zinc-100 disabled:opacity-40"
          >
            <RotateCw size={12} />
            Generar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}
