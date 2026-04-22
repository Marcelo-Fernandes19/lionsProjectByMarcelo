import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  Clock,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  ExternalLink,
  Map,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { STORES, Store } from "@/data/lojas";

type CityFilter = "Todos" | "Rio de Janeiro" | "São Paulo" | "EUA";

const FILTERS: CityFilter[] = ["Todos", "Rio de Janeiro", "São Paulo", "EUA"];

const Lojas = () => {
  return (
    <PageShell
      title="Nossas Lojas — Lions Seminovos"
      description="Conheça nossas lojas em Rio de Janeiro, São Paulo e EUA. Agende sua visita e venha conhecer nossos seminovos."
    >
      <StoresGrid />
    </PageShell>
  );
};

export function StoresGrid() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<CityFilter>("Todos");
  const [activeStore, setActiveStore] = useState<Store | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const filtered = filter === "Todos" ? STORES : filter === "EUA" ? STORES.filter((s) => s.city === "Orlando" || s.city === "Miami") : STORES.filter((s) => s.city === filter);

  const openModal = (store: Store) => {
    setActiveStore(store);
    setPhotoIndex(0);
    document.body.style.overflow = "hidden";
  };

  const closeModal = useCallback(() => {
    setActiveStore(null);
    document.body.style.overflow = "";
  }, []);

  const prevPhoto = () =>
    setPhotoIndex((i) => (i === 0 ? (activeStore?.images.length ?? 1) - 1 : i - 1));

  const nextPhoto = () =>
    setPhotoIndex((i) => (i === (activeStore?.images.length ?? 1) - 1 ? 0 : i + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activeStore) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") prevPhoto();
      if (e.key === "ArrowRight") nextPhoto();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeStore, closeModal]);

  return (
    <>
      {/* ── Filter bar ───────────────────────────────────────── */}
      <section className="bg-background border-b border-border sticky top-[72px] z-30">
        <div className="container-x flex items-center gap-3 py-4 overflow-x-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground shrink-0 mr-2">
            Filtrar por:
          </span>
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`shrink-0 px-5 py-2 text-xs font-bold uppercase tracking-widest border transition-all ${
                filter === f
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
              }`}
            >
              {f === "Todos"
                ? `Todos — ${STORES.length} lojas`
                : f === "EUA"
                ? `EUA — ${STORES.filter((s) => s.city === "Orlando" || s.city === "Miami").length} lojas`
                : `${f} — ${STORES.filter((s) => s.city === f).length} lojas`}
            </button>
          ))}
        </div>
      </section>

      {/* ── Store grid ───────────────────────────────────────── */}
      <section className="bg-background py-12 md:py-20">
        <div className="container-x">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((store) => (
              <StoreCard key={store.id} store={store} onOpen={openModal} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Modal ────────────────────────────────────────────── */}
      {activeStore && (
        <StoreModal
          store={activeStore}
          photoIndex={photoIndex}
          onClose={closeModal}
          onPrev={prevPhoto}
          onNext={nextPhoto}
          onSelectPhoto={setPhotoIndex}
          onSchedule={() => {
            closeModal();
            navigate("/agendamento");
          }}
        />
      )}
    </>
  );
}

/* ─────────────────────── Store Card ─────────────────────── */

function StoreCard({ store, onOpen }: { store: Store; onOpen: (s: Store) => void }) {
  return (
    <article className="group bg-surface border border-border flex flex-col overflow-hidden cursor-pointer hover:border-primary transition-colors duration-300">
      {/* Photo */}
      <div className="relative overflow-hidden aspect-[4/3]" onClick={() => onOpen(store)}>
        <img
          src={store.images[0]}
          alt={store.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {store.highlight && (
          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest px-2.5 py-1">
            {store.highlight}
          </span>
        )}
        {store.images.length > 1 && (
          <span className="absolute bottom-3 right-3 bg-ink/70 text-white text-[11px] font-medium px-2 py-0.5 flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 4a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V4zm2-1a1 1 0 00-1 1v8a1 1 0 001 1h8a1 1 0 001-1V4a1 1 0 00-1-1H4z" />
              <path d="M0 7a2 2 0 012-2h8a2 2 0 012 2v6a2 2 0 01-2 2H2a2 2 0 01-2-2V7z" />
            </svg>
            {store.images.length} fotos
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-6">
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">
          {store.city}
        </span>
        <h2 className="text-display text-lg font-medium leading-tight mb-4">{store.name}</h2>

        <div className="space-y-2.5 text-sm">
          <InfoRow icon={<MapPin className="h-3.5 w-3.5" />}>
            {store.address}
          </InfoRow>
          <InfoRow icon={<Phone className="h-3.5 w-3.5" />}>
            {store.phone}
          </InfoRow>
          <InfoRow icon={<Clock className="h-3.5 w-3.5" />}>
            <span>{store.hours}</span>
            <span className="block text-muted-foreground/70">{store.hoursWeekend}</span>
          </InfoRow>
        </div>

        {/* Actions */}
        <div className="mt-6 pt-5 border-t border-border flex gap-2">
          <a
            href={store.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex-1 flex items-center justify-center gap-1.5 border border-border py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          >
            <Map className="h-3.5 w-3.5" />
            Ver no mapa
          </a>
          <button
            onClick={() => onOpen(store)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-ink text-white py-2.5 text-[11px] font-bold uppercase tracking-wider hover:bg-ink/80 transition-colors"
          >
            Ver detalhes
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function InfoRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-2.5">
      <span className="text-primary mt-0.5 shrink-0">{icon}</span>
      <span className="text-muted-foreground leading-snug">{children}</span>
    </div>
  );
}

/* ─────────────────────── Modal ──────────────────────────── */

interface ModalProps {
  store: Store;
  photoIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectPhoto: (i: number) => void;
  onSchedule: () => void;
}

function StoreModal({
  store,
  photoIndex,
  onClose,
  onPrev,
  onNext,
  onSelectPhoto,
  onSchedule,
}: ModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.72)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[96vh] bg-background overflow-y-auto md:mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-ink text-white p-2 hover:bg-primary transition-colors"
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Gallery */}
        <div className="relative bg-ink aspect-[16/9] overflow-hidden">
          <img
            key={photoIndex}
            src={store.images[photoIndex]}
            alt={`${store.name} — foto ${photoIndex + 1}`}
            className="w-full h-full object-cover"
          />

          {/* Arrows */}
          {store.images.length > 1 && (
            <>
              <button
                onClick={onPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-ink/60 text-white p-2 hover:bg-primary transition-colors"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-ink/60 text-white p-2 hover:bg-primary transition-colors"
                aria-label="Próxima foto"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* Counter */}
              <span className="absolute bottom-4 right-4 bg-ink/70 text-white text-xs px-2 py-1 font-medium">
                {photoIndex + 1} / {store.images.length}
              </span>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {store.images.length > 1 && (
          <div className="flex gap-1.5 p-3 bg-ink/5 border-b border-border overflow-x-auto">
            {store.images.map((img, i) => (
              <button
                key={i}
                onClick={() => onSelectPhoto(i)}
                className={`shrink-0 h-16 w-24 overflow-hidden border-2 transition-all ${
                  i === photoIndex ? "border-primary" : "border-transparent opacity-60 hover:opacity-90"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Details */}
        <div className="grid md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-border">
          {/* Left — Info */}
          <div className="p-6 md:p-8">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
              {store.city}
            </span>
            <h2 className="text-display text-2xl mt-1 mb-6">{store.name}</h2>

            <div className="space-y-4">
              <DetailBlock icon={<MapPin className="h-4 w-4" />} label="Endereço">
                {store.address}
              </DetailBlock>
              <DetailBlock icon={<Phone className="h-4 w-4" />} label="Telefone">
                <a
                  href={`tel:${store.phone.replace(/\D/g, "")}`}
                  className="hover:text-primary transition-colors"
                >
                  {store.phone}
                </a>
              </DetailBlock>
              <DetailBlock icon={<Clock className="h-4 w-4" />} label="Funcionamento">
                <p>{store.hours}</p>
                <p className="text-muted-foreground/70">{store.hoursWeekend}</p>
              </DetailBlock>
            </div>

            {/* Map link */}
            <a
              href={store.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground border border-border px-4 py-2.5 hover:border-primary hover:text-primary transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Abrir no Google Maps
            </a>
          </div>

          {/* Right — Schedule */}
          <div className="p-6 md:p-8 flex flex-col">
            <div className="bg-ink text-white p-6 flex-1 flex flex-col">
              <div className="mb-auto">
                <span className="text-primary text-[10px] font-bold uppercase tracking-widest">
                  Agende sua visita
                </span>
                <h3 className="text-display text-xl mt-2 mb-3">
                  Venha conhecer <span className="text-primary">pessoalmente.</span>
                </h3>
                <p className="text-white/60 text-sm leading-relaxed">
                  Reserve um horário com nossos consultores. Test-drive, avaliação do seu usado e todo o suporte para você fechar o negócio.
                </p>
              </div>

              <ul className="mt-6 space-y-2 text-sm text-white/70 mb-8">
                {["Atendimento exclusivo", "Test-drive garantido", "Avaliação do seu veículo", "Aprovação de crédito na hora"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="text-primary text-xs">✦</span>
                      {item}
                    </li>
                  )
                )}
              </ul>

              <button
                onClick={onSchedule}
                className="mt-auto w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-4 text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors"
              >
                <Calendar className="h-4 w-4" />
                Agendar visita nesta loja
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={`https://wa.me/${store.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center gap-2 border border-white/20 text-white/70 py-3 text-xs font-bold uppercase tracking-widest hover:border-primary hover:text-primary transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.115.549 4.1 1.504 5.828L0 24l6.335-1.483A11.955 11.955 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.007-1.373l-.36-.213-3.719.871.908-3.63-.235-.373A9.77 9.77 0 012.182 12c0-5.418 4.4-9.818 9.818-9.818 5.418 0 9.818 4.4 9.818 9.818 0 5.418-4.4 9.818-9.818 9.818z" />
                </svg>
                Falar pelo WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailBlock({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="text-primary mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">
          {label}
        </p>
        <div className="text-sm text-foreground leading-snug">{children}</div>
      </div>
    </div>
  );
}

export default Lojas;