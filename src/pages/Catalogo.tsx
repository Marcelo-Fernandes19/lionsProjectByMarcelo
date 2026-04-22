import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Fuel,
  Gauge,
  Search,
  SlidersHorizontal,
  X,
  ArrowRight,
  Shield,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { WHATSAPP_URL } from "@/data/lions";
import { LIONS_VEHICLES_SNAPSHOT, type Vehicle } from "@/data/veiculos";

const VEHICLES: Array<Vehicle & { tag?: string }> = LIONS_VEHICLES_SNAPSHOT;

// ─── CONSTANTES DE FILTRO ─────────────────────────────────────────────────────
const CARROCERIAS = Array.from(new Set(VEHICLES.map((v) => v.carroceria))).sort() as string[];
const FUELS = Array.from(new Set(VEHICLES.map((v) => v.fuel))).sort() as string[];
const TRANS = Array.from(new Set(VEHICLES.map((v) => v.transmission))).sort() as string[];
const CORES = Array.from(new Set(VEHICLES.map((v) => v.cor))).sort() as string[];

const POR_PAGINA = 9;

const MIN_KM   = 0;
const MAX_KM   = 150000;
const MIN_YEAR = 2014;
const MAX_YEAR = new Date().getFullYear() + 1;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmtKm = (n: number) => n.toLocaleString("pt-BR") + " km";

// ─── COMPONENTE PRINCIPAL ────────────────────────────────────────────────────
const Catalogo = () => {
  // Texto
  const [query, setQuery] = useState("");

  // Blindado
  const [blindado, setBlindado] = useState<"Todos" | "Blindado" | "Sem blindagem">("Todos");

  // Carroceria (multi-select)
  const [carrocerias, setCarrocerias] = useState<string[]>([]);

  // Combustível (multi-select)
  const [fuels, setFuels] = useState<string[]>([]);

  // Câmbio (multi-select)
  const [transmissions, setTransmissions] = useState<string[]>([]);

  // Cores (multi-select)
  const [cores, setCores] = useState<string[]>([]);

  // Ano range
  const [anoMin, setAnoMin] = useState(MIN_YEAR);
  const [anoMax, setAnoMax] = useState(MAX_YEAR);

  // KM range
  const [kmMin, setKmMin] = useState(MIN_KM);
  const [kmMax, setKmMax] = useState(MAX_KM);

  // UI
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pagina, setPagina]           = useState(1);

  // ── TOGGLE helpers ──────────────────────────────────────────────────────
  const toggle = (arr: string[], set: (v: string[]) => void, val: string) => {
    set(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
    setPagina(1);
  };

  const reset = () => {
    setQuery("");
    setBlindado("Todos");
    setCarrocerias([]);
    setFuels([]);
    setTransmissions([]);
    setCores([]);
    setAnoMin(MIN_YEAR);
    setAnoMax(MAX_YEAR);
    setKmMin(MIN_KM);
    setKmMax(MAX_KM);
    setPagina(1);
  };

  const activeCount =
    (blindado !== "Todos" ? 1 : 0) +
    carrocerias.length +
    fuels.length +
    transmissions.length +
    cores.length +
    (anoMin !== MIN_YEAR || anoMax !== MAX_YEAR ? 1 : 0) +
    (kmMin !== MIN_KM || kmMax !== MAX_KM ? 1 : 0);

  // ── FILTRO ──────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return VEHICLES.filter((v) => {
      if (query && !v.name.toLowerCase().includes(query.toLowerCase()) &&
          !v.brand.toLowerCase().includes(query.toLowerCase())) return false;
      if (blindado === "Blindado" && !v.blindado) return false;
      if (blindado === "Sem blindagem" && v.blindado) return false;
      if (carrocerias.length && !carrocerias.includes(v.carroceria)) return false;
      if (fuels.length && !fuels.includes(v.fuel)) return false;
      if (transmissions.length && !transmissions.includes(v.transmission)) return false;
      if (cores.length) {
        const match = cores.some((c) =>
          c === "Outra"
            ? !["Branca","Preta","Prata","Cinza","Vermelha","Azul"].includes(v.cor)
            : v.cor === c
        );
        if (!match) return false;
      }
      if (v.modelYear < anoMin || v.modelYear > anoMax) return false;
      if (v.km < kmMin || v.km > kmMax) return false;
      return true;
    });
  }, [query, blindado, carrocerias, fuels, transmissions, cores, anoMin, anoMax, kmMin, kmMax]);

  const totalPaginas = Math.max(1, Math.ceil(filtered.length / POR_PAGINA));
  const paginados    = filtered.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <PageShell
      title="Nosso Estoque — Lions Seminovos"
      description="Mais de 500 seminovos vistoriados. Filtre por marca, câmbio, carroceria e muito mais."
    >
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="bg-background pt-32 pb-10">
        <div className="container-x text-center">
          <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} transition={{ duration:0.6 }}>
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              Estoque atualizado
            </span>
            <h1 className="mt-3 text-display text-5xl md:text-7xl text-white">
              Nosso <span className="text-primary text-glow-red">Estoque</span>
            </h1>
            <p className="mt-4 text-white/60 max-w-xl mx-auto">
              Carros vistoriados, com procedência e prontos para rodar. Encontre o seu.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── CATÁLOGO ──────────────────────────────────────────────────────── */}
      <section className="bg-background pb-24">
        <div className="container-x grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 items-start">

          {/* ── SIDEBAR ─────────────────────────────────────────────────── */}
          <AnimatePresence>
            {(filtersOpen || true) && (
              <aside className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
                <div className="glass-dark p-6 lg:sticky lg:top-28 space-y-6">

                  {/* Cabeçalho */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-display text-sm uppercase tracking-[0.2em] text-white flex items-center gap-2">
                      <SlidersHorizontal className="h-4 w-4 text-primary" />
                      Filtros
                      {activeCount > 0 && (
                        <span className="ml-1 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {activeCount}
                        </span>
                      )}
                    </h3>
                    {activeCount > 0 && (
                      <button
                        onClick={reset}
                        className="text-[11px] text-white/50 hover:text-primary uppercase tracking-wider transition-colors"
                      >
                        Limpar
                      </button>
                    )}
                  </div>

                  {/* Busca */}
                  <div>
                    <FilterLabel>Buscar</FilterLabel>
                    <div className="relative mt-2">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
                      <input
                        type="text"
                        placeholder="Modelo ou marca…"
                        value={query}
                        onChange={(e) => { setQuery(e.target.value); setPagina(1); }}
                        className="w-full bg-white/5 border border-white/15 pl-9 pr-8 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary transition-colors"
                      />
                      {query && (
                        <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Blindagem */}
                  <div>
                    <FilterLabel>Blindagem</FilterLabel>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(["Todos", "Blindado", "Sem blindagem"] as const).map((opt) => (
                        <button
                          key={opt}
                          onClick={() => { setBlindado(opt); setPagina(1); }}
                          className={`flex items-center justify-center gap-1 px-2 py-2 text-[11px] font-bold uppercase tracking-wider border transition-all ${
                            blindado === opt
                              ? "bg-primary/10 border-primary/50 text-primary"
                              : "border-white/10 text-white/60 hover:border-white/30 hover:text-white"
                          }`}
                        >
                          {opt === "Blindado" && <Shield className="h-3 w-3" />}
                          {opt === "Todos" ? "Todos" : opt === "Blindado" ? "Blindado" : "Normal"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Carroceria */}
                  <MultiChip
                    label="Carroceria"
                    options={[...CARROCERIAS]}
                    selected={carrocerias}
                    onToggle={(v) => toggle(carrocerias, setCarrocerias, v)}
                  />

                  {/* Ano Modelo */}
                  <div>
                    <FilterLabel>
                      Ano modelo — <span className="text-white/80">{anoMin} / {anoMax}</span>
                    </FilterLabel>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>De</span>
                        <input
                          type="range" min={MIN_YEAR} max={anoMax} value={anoMin} step={1}
                          onChange={(e) => { setAnoMin(Number(e.target.value)); setPagina(1); }}
                          className="flex-1 accent-primary"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>Até</span>
                        <input
                          type="range" min={anoMin} max={MAX_YEAR} value={anoMax} step={1}
                          onChange={(e) => { setAnoMax(Number(e.target.value)); setPagina(1); }}
                          className="flex-1 accent-primary"
                        />
                      </div>
                    </div>
                  </div>

                  {/* KM */}
                  <div>
                    <FilterLabel>
                      Quilometragem — <span className="text-white/80">{fmtKm(kmMin)} até {kmMax >= MAX_KM ? "Qualquer" : fmtKm(kmMax)}</span>
                    </FilterLabel>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>De</span>
                        <input
                          type="range" min={MIN_KM} max={kmMax} value={kmMin} step={5000}
                          onChange={(e) => { setKmMin(Number(e.target.value)); setPagina(1); }}
                          className="flex-1 accent-primary"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>Até</span>
                        <input
                          type="range" min={kmMin} max={MAX_KM} value={kmMax} step={5000}
                          onChange={(e) => { setKmMax(Number(e.target.value)); setPagina(1); }}
                          className="flex-1 accent-primary"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Combustível */}
                  <MultiChip
                    label="Combustível"
                    options={[...FUELS]}
                    selected={fuels}
                    onToggle={(v) => toggle(fuels, setFuels, v)}
                  />

                  {/* Câmbio */}
                  <MultiChip
                    label="Câmbio"
                    options={[...TRANS]}
                    selected={transmissions}
                    onToggle={(v) => toggle(transmissions, setTransmissions, v)}
                  />

                  {/* Cor */}
                  <div>
                    <FilterLabel>Cor</FilterLabel>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CORES.map((cor) => {
                        const corMap: Record<string, string> = {
                          Branca:"#F5F5F5", Preta:"#1a1a1a", Prata:"#A8A9AD",
                          Cinza:"#6B7280", Vermelha:"#dc2626", Azul:"#2563eb", Outra:"",
                        };
                        const active = cores.includes(cor);
                        return (
                          <button
                            key={cor}
                            onClick={() => toggle(cores, setCores, cor)}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border transition-all ${
                              active
                                ? "border-primary/60 text-primary bg-primary/10"
                                : "border-white/10 text-white/60 hover:border-white/30"
                            }`}
                          >
                            {cor !== "Outra" && (
                              <span
                                className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                                style={{ background: corMap[cor] }}
                              />
                            )}
                            {cor}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fechar mobile */}
                  <button
                    onClick={() => setFiltersOpen(false)}
                    className="lg:hidden w-full bg-primary py-3 text-xs font-bold uppercase tracking-wider text-primary-foreground"
                  >
                    Ver {filtered.length} {filtered.length === 1 ? "veículo" : "veículos"}
                  </button>
                </div>
              </aside>
            )}
          </AnimatePresence>

          {/* ── RESULTADOS ───────────────────────────────────────────────── */}
          <div>
            {/* Top bar */}
            <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
              <p className="text-sm text-white/60">
                <strong className="text-white">{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "veículo encontrado" : "veículos encontrados"}
              </p>
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="lg:hidden inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-primary hover:text-primary transition-colors"
              >
                {filtersOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
                Filtros {activeCount > 0 && `(${activeCount})`}
              </button>
            </div>

            {/* Tags de filtros ativos */}
            {activeCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {blindado !== "Todos" && (
                  <ActiveTag label={blindado} onRemove={() => setBlindado("Todos")} />
                )}
                {carrocerias.map((c) => <ActiveTag key={c} label={c} onRemove={() => toggle(carrocerias, setCarrocerias, c)} />)}
                {fuels.map((f)        => <ActiveTag key={f} label={f} onRemove={() => toggle(fuels, setFuels, f)} />)}
                {transmissions.map((t) => <ActiveTag key={t} label={t} onRemove={() => toggle(transmissions, setTransmissions, t)} />)}
                {cores.map((c)        => <ActiveTag key={c} label={c} onRemove={() => toggle(cores, setCores, c)} />)}
                {(anoMin !== MIN_YEAR || anoMax !== MAX_YEAR) && (
                  <ActiveTag label={`${anoMin}–${anoMax}`} onRemove={() => { setAnoMin(MIN_YEAR); setAnoMax(MAX_YEAR); }} />
                )}
                {(kmMin !== MIN_KM || kmMax !== MAX_KM) && (
                  <ActiveTag label={`${fmtKm(kmMin)}–${kmMax >= MAX_KM ? "∞" : fmtKm(kmMax)}`} onRemove={() => { setKmMin(MIN_KM); setKmMax(MAX_KM); }} />
                )}
              </div>
            )}

            {/* Grid / empty */}
            {paginados.length === 0 ? (
              <div className="text-center py-24 text-white/50 border border-white/10">
                <p>Nenhum veículo encontrado para sua busca.</p>
                <button onClick={reset} className="mt-4 text-primary hover:underline text-sm">
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginados.map((v, i) => (
                  <VehicleCard key={v.id} vehicle={v} index={i} />
                ))}
              </div>
            )}

            {/* Paginação */}
            {totalPaginas > 1 && (
              <div className="mt-10 flex items-center justify-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setPagina((p) => Math.max(1, p - 1))}
                  disabled={pagina === 1}
                  className="px-3 py-2 border border-white/20 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-30 hover:border-primary hover:text-primary transition-colors"
                >
                  Anterior
                </button>
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPagina(p)}
                    className={`w-9 h-9 text-xs font-bold border transition-colors ${
                      p === pagina
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-white/20 text-white/60 hover:border-primary hover:text-primary"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                  disabled={pagina === totalPaginas}
                  className="px-3 py-2 border border-white/20 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-30 hover:border-primary hover:text-primary transition-colors"
                >
                  Próxima
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
};

// ─── CARD ─────────────────────────────────────────────────────────────────────
const VehicleCard = ({ vehicle: v, index }: { vehicle: Vehicle & { tag?: string }; index: number }) => {
  const waMsg = encodeURIComponent(
    `Olá! Tenho interesse no veículo: ${v.brand} ${v.name} ${v.year}/${v.modelYear} — ${v.price}. Poderia me passar mais informações?`
  );
  const waUrl = `${WHATSAPP_URL}&text=${waMsg}`;
  const hasImage = !!v.img;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative bg-card border border-white/5 overflow-hidden hover:border-primary/40 transition-all duration-500"
    >
      {/* ── IMAGEM ──────────────────────────────────────────────────────── */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {hasImage ? (
          <img
            src={v.img}
            alt={`${v.brand} ${v.name}`}
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = "none";
              const parent = target.parentElement;
              if (parent) {
                const placeholder = parent.querySelector<HTMLDivElement>("[data-placeholder]");
                if (placeholder) placeholder.style.display = "flex";
              }
            }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : null}

        {/* Placeholder — visível quando img está vazia ou falha ao carregar */}
        <div
          data-placeholder
          style={{ display: hasImage ? "none" : "flex" }}
          className="absolute inset-0 flex flex-col items-center justify-center bg-white/[0.03] gap-3"
        >
          <svg
            viewBox="0 0 64 40"
            fill="none"
            className="w-16 h-10 text-white/15"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 28h56M8 28V20l8-12h32l8 12v8" />
            <circle cx="16" cy="32" r="4" />
            <circle cx="48" cy="32" r="4" />
            <path d="M18 16h28M10 20h44" />
          </svg>
          <span className="text-[10px] uppercase tracking-widest text-white/20 font-bold">
            Foto em breve
          </span>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />

        {/* Tag */}
        {v.tag && (
          <span className="absolute top-3 left-3 bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
            {v.tag}
          </span>
        )}

        {/* Blindado badge */}
        {v.blindado && (
          <span className="absolute top-3 right-3 flex items-center gap-1 bg-background/80 backdrop-blur-sm border border-white/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            <Shield className="h-3 w-3 text-primary" /> Blindado
          </span>
        )}
      </div>

      {/* ── CORPO ───────────────────────────────────────────────────────── */}
      <div className="p-5">
        <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">{v.brand}</div>
        <h3 className="text-display text-xl text-white mt-0.5 leading-tight">{v.name}</h3>

        {/* Specs */}
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] text-white/60">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3 w-3 text-primary shrink-0" />
            {v.year}/{v.modelYear}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Gauge className="h-3 w-3 text-primary shrink-0" />
            {v.km.toLocaleString("pt-BR")} km
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Fuel className="h-3 w-3 text-primary shrink-0" />
            {v.fuel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg className="h-3 w-3 text-primary shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8" cy="8" r="6" /><path d="M8 5v3l2 2" />
            </svg>
            {v.transmission}
          </span>
        </div>

        {/* Cor + Carroceria */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <span className="border border-white/10 text-white/50 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
            {v.carroceria}
          </span>
          <span className="border border-white/10 text-white/50 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
            {v.cor}
          </span>
        </div>

        {/* FIPE badge — mostra desconto quando disponível */}
        {"belowFipePercent" in v && (v as any).belowFipePercent < 0 && (
          <div className="mt-3 inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 px-2 py-1">
            <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
              {Math.abs((v as any).belowFipePercent).toFixed(0)}% abaixo da FIPE
            </span>
          </div>
        )}

        {/* Preço */}
        <div className="mt-4 pt-4 border-t border-white/10 flex items-baseline justify-between">
          <span className="text-[10px] uppercase tracking-widest text-white/40">a partir de</span>
          <span className="text-display text-2xl text-primary">{v.price}</span>
        </div>

        {/* CTAs */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center bg-primary px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Atendente
          </a>
          <a
            href={`/financiamento?veiculo=${v.id}`}
            className="inline-flex items-center justify-center gap-1.5 border border-white/20 px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white/5 hover:border-primary/40 transition-colors"
          >
            Simular <ArrowRight className="h-3 w-3 shrink-0" />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

// ─── SUB-COMPONENTES ──────────────────────────────────────────────────────────
const FilterLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">{children}</p>
);

const MultiChip = ({
  label, options, selected, onToggle,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) => (
  <div>
    <FilterLabel>{label}</FilterLabel>
    <div className="mt-2 flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            onClick={() => onToggle(opt)}
            className={`px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border transition-all ${
              active
                ? "bg-primary/10 border-primary/50 text-primary"
                : "border-white/10 text-white/60 hover:border-white/30 hover:text-white"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  </div>
);

const ActiveTag = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <button
    onClick={onRemove}
    className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/30 text-primary text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 hover:bg-primary/20 transition-colors"
  >
    {label}
    <X className="h-3 w-3" />
  </button>
);

export default Catalogo;