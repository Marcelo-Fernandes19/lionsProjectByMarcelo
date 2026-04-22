// src/pages/CarAssistantChat.tsx
"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { LIONS_VEHICLES_SNAPSHOT as RAW_VEHICLES } from "@/data/veiculos";
import CAR_ASSISTANT_CONFIG from "@/IA/carAssistantConfig";
import { PageShell } from "@/components/PageShell";
import { Send, MessageCircle, Zap, ShieldCheck, Star } from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   Tipos
───────────────────────────────────────────────────────────── */
type Vehicle = {
  id: string;
  brand: string;
  name: string;
  year: number;
  modelYear: number;
  km: number;
  fuel: string;
  transmission: string;
  carroceria: string;
  cor: string;
  blindado: boolean;
  price: string;
  priceValue: number;
  fipePrice?: string;
  fipePriceValue?: number;
  fipeRefMonth?: string;
  belowFipeValue?: number;
  belowFipePercent?: number;
  img: string;
  sourceUrl: string;
  city: string;
  state: string;
  seller: string;
};

type ParsedIntent = {
  budgetMin?: number;
  budgetMax?: number;
  colors: string[];
  bodyTypes: string[];
  brands: string[];
  transmissions: string[];
  fuels: string[];
  wantsBlindado?: boolean;
  yearMin?: number;
  yearMax?: number;
  maxKm?: number;
  keywords: string[];
};

type RankedVehicle = {
  vehicle: Vehicle;
  score: number;
  reasons: string[];
};

type AssistantResponse = {
  message: string;
  matches: { id: string; reason: string }[];
  followUpQuestion?: string;
};

type ChatMessage =
  | { role: "assistant"; text: string; cars?: Vehicle[]; followUpQuestion?: string }
  | { role: "user"; text: string };

/* ─────────────────────────────────────────────────────────────
   Adapta os dados de @/data/veiculos para o tipo Vehicle
───────────────────────────────────────────────────────────── */
function adaptVehicles(raw: typeof RAW_VEHICLES): Vehicle[] {
  return raw.map((v) => {
    // Extrai número do preço: "R$ 89.000" → 89000
    const priceValue = Number(
      (v.price ?? "0")
        .replace(/[R$\s]/g, "")
        .replace(/\./g, "")
        .replace(",", ".")
    ) || 0;

    return {
      id: v.id,
      brand: v.brand ?? "",
      name: v.name ?? "",
      year: Number(v.year) || new Date().getFullYear(),
      modelYear: Number((v as any).modelYear ?? v.year) || new Date().getFullYear(),
      km: Number((v as any).km ?? 0),
      fuel: (v as any).fuel ?? "Flex",
      transmission: (v as any).transmission ?? (v as any).transmissao ?? "Automático",
      carroceria: (v as any).carroceria ?? (v as any).category ?? (v as any).body ?? "Sedan",
      cor: (v as any).cor ?? (v as any).color ?? "Prata",
      blindado: Boolean((v as any).blindado),
      price: v.price ?? "Consulte",
      priceValue,
      fipePrice: (v as any).fipePrice,
      fipePriceValue: (v as any).fipePriceValue,
      fipeRefMonth: (v as any).fipeRefMonth,
      belowFipeValue: (v as any).belowFipeValue,
      belowFipePercent: (v as any).belowFipePercent,
      img: (v as any).image ?? (v as any).img ?? "",
      sourceUrl: (v as any).sourceUrl ?? `/catalogo/${v.id}`,
      city: (v as any).city ?? "Rio de Janeiro",
      state: (v as any).state ?? "RJ",
      seller: (v as any).seller ?? CAR_ASSISTANT_CONFIG.STORE_NAME,
    };
  });
}

/* ─────────────────────────────────────────────────────────────
   Normalização de texto
───────────────────────────────────────────────────────────── */
const normalize = (t: string) =>
  t.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const COLOR_ALIASES: Record<string, string[]> = {
  branco: ["branco", "branca"],
  preto: ["preto", "preta"],
  prata: ["prata", "prateado", "cinza claro"],
  cinza: ["cinza", "grafite", "chumbo"],
  vermelho: ["vermelho", "vermelha", "vinho", "bordo"],
  bege: ["bege", "champagne"],
  azul: ["azul", "navy"],
  verde: ["verde"],
  laranja: ["laranja"],
  marrom: ["marrom", "café"],
};

const BODY_ALIASES: Record<string, string[]> = {
  sedan: ["sedan", "sedã", "seda"],
  hatch: ["hatch", "hatchback"],
  suv: ["suv", "utilitario", "utilitário", "jeep"],
  picape: ["picape", "pickup", "caminhonete", "pick-up"],
  monovolume: ["monovolume", "minivan", "familia", "família"],
  "sw & perua": ["perua", "sw", "wagon", "station"],
  coupe: ["coupe", "coupê"],
  conversivel: ["conversivel", "conversível", "cabriolet"],
};

const TRANSMISSION_ALIASES: Record<string, string[]> = {
  manual: ["manual"],
  automatica: ["automatico", "automatica", "automático", "automática", "auto"],
  cvt: ["cvt"],
  dct: ["dct", "dsg", "s-tronic"],
};

const FUEL_ALIASES: Record<string, string[]> = {
  flex: ["flex"],
  gasolina: ["gasolina"],
  diesel: ["diesel"],
  hibrido: ["hibrido", "híbrido", "hybrid"],
  eletrico: ["eletrico", "elétrico", "ev", "bev"],
};

const BRAND_ALIASES: Record<string, string[]> = {
  fiat: ["fiat"],
  chevrolet: ["chevrolet", "gm", "general motors"],
  ford: ["ford"],
  honda: ["honda"],
  hyundai: ["hyundai"],
  nissan: ["nissan"],
  renault: ["renault"],
  volkswagen: ["volkswagen", "vw"],
  toyota: ["toyota"],
  jeep: ["jeep"],
  mitsubishi: ["mitsubishi"],
  kia: ["kia"],
  peugeot: ["peugeot"],
  citroen: ["citroen", "citroën"],
  land: ["land rover", "range rover"],
  bmw: ["bmw"],
  mercedes: ["mercedes", "benz"],
  audi: ["audi"],
};

function detectAliases(text: string, map: Record<string, string[]>) {
  const found = new Set<string>();
  for (const [canonical, aliases] of Object.entries(map)) {
    for (const alias of aliases) {
      if (text.includes(normalize(alias))) { found.add(canonical); break; }
    }
  }
  return [...found];
}

function parseBudget(text: string): Partial<ParsedIntent> {
  // "até 80 mil" / "ate 80mil" / "no maximo 80"
  let m = text.match(/\b(?:ate|até|no maximo|no maximo de|maximo|maximo de|max)\s*r?\$?\s*(\d{1,3}(?:[.,]\d{3})*|\d+)\s*(?:mil|k)?\b/);
  if (m) {
    let n = Number(m[1].replace(/[.,]/g, ""));
    if (n < 1000) n *= 1000;
    return { budgetMax: n };
  }
  // "entre 40 e 80 mil"
  m = text.match(/\bentre\s*(\d{1,3})\s*(?:e|e\s+)\s*(\d{1,3})\s*(?:mil|k)?\b/);
  if (m) {
    return { budgetMin: Number(m[1]) * 1000, budgetMax: Number(m[2]) * 1000 };
  }
  // "80k"
  m = text.match(/\b(\d{1,3})\s*k\b/);
  if (m) return { budgetMax: Number(m[1]) * 1000 };
  // número solto de 5-6 dígitos
  m = text.match(/\b(\d{5,6})\b/);
  if (m) return { budgetMax: Number(m[1]) };
  return {};
}

function parseYear(text: string): Partial<ParsedIntent> {
  let m = text.match(/\b(?:a partir de|depois de|acima de)\s*(19\d{2}|20\d{2})\b/);
  if (m) return { yearMin: Number(m[1]) };
  m = text.match(/\b(?:ate|até|antes de|no maximo)\s*(19\d{2}|20\d{2})\b/);
  if (m) return { yearMax: Number(m[1]) };
  m = text.match(/\b(19\d{2}|20\d{2})\b/);
  if (m) return { yearMin: Number(m[1]), yearMax: Number(m[1]) };
  return {};
}

function parseKm(text: string): Partial<ParsedIntent> {
  let m = text.match(/\b(?:ate|até|no maximo|maximo)\s*(\d{2,3})\s*mil\s*km\b/);
  if (m) return { maxKm: Number(m[1]) * 1000 };
  m = text.match(/\b(?:ate|até|no maximo|maximo)\s*(\d{5,6})\s*km\b/);
  if (m) return { maxKm: Number(m[1]) };
  m = text.match(/\b(\d{2,3})\s*mil\s*km\b/);
  if (m) return { maxKm: Number(m[1]) * 1000 };
  return {};
}

function parseBlindado(text: string): boolean | undefined {
  if (/blindad[oa]|blindagem/.test(text)) return true;
  if (/sem\s+blindag|nao\s+blindad|não\s+blindad/.test(text)) return false;
  return undefined;
}

function parseUserIntent(input: string): ParsedIntent {
  const text = normalize(input);
  return {
    ...parseBudget(text),
    ...parseYear(text),
    ...parseKm(text),
    colors: detectAliases(text, COLOR_ALIASES),
    bodyTypes: detectAliases(text, BODY_ALIASES),
    brands: detectAliases(text, BRAND_ALIASES),
    transmissions: detectAliases(text, TRANSMISSION_ALIASES),
    fuels: detectAliases(text, FUEL_ALIASES),
    wantsBlindado: parseBlindado(text),
    keywords: text.split(" ").filter((w) => w.length >= 3),
  };
}

function includesAnyNormalized(value: string, expected: string[]) {
  const v = normalize(value);
  return expected.some((e) => v.includes(normalize(e)));
}

function scoreVehicle(vehicle: Vehicle, intent: ParsedIntent): RankedVehicle | null {
  let score = 0;
  const reasons: string[] = [];

  if (intent.budgetMax && vehicle.priceValue > 0) {
    if (vehicle.priceValue > intent.budgetMax * 1.08) return null;
    if (vehicle.priceValue > intent.budgetMax) { score -= 15; reasons.push("passa um pouco do orçamento"); }
  }
  if (intent.budgetMin && vehicle.priceValue > 0 && vehicle.priceValue < intent.budgetMin) score -= 3;
  if (intent.yearMin && vehicle.modelYear < intent.yearMin) return null;
  if (intent.yearMax && vehicle.modelYear > intent.yearMax) return null;
  if (intent.maxKm && vehicle.km > intent.maxKm) { score -= 10; reasons.push("km acima do ideal"); }
  if (typeof intent.wantsBlindado === "boolean" && vehicle.blindado !== intent.wantsBlindado) return null;

  if (intent.colors.length) {
    if (includesAnyNormalized(vehicle.cor, intent.colors)) { score += 20; reasons.push(`cor ${vehicle.cor}`); }
    else score -= 5;
  }
  if (intent.bodyTypes.length) {
    if (includesAnyNormalized(vehicle.carroceria, intent.bodyTypes)) { score += 24; reasons.push(vehicle.carroceria); }
    else return null;
  }
  if (intent.brands.length) {
    if (includesAnyNormalized(vehicle.brand, intent.brands)) { score += 18; reasons.push(vehicle.brand); }
    else score -= 4;
  }
  if (intent.transmissions.length) {
    const t = normalize(vehicle.transmission);
    const ok =
      (intent.transmissions.includes("manual") && t.includes("manual")) ||
      (intent.transmissions.includes("automatica") && (t.includes("auto") || t.includes("sequencial") || t.includes("dct") || t.includes("dsg"))) ||
      (intent.transmissions.includes("cvt") && t.includes("cvt")) ||
      (intent.transmissions.includes("dct") && (t.includes("dct") || t.includes("dsg")));
    if (ok) { score += 12; reasons.push(vehicle.transmission); }
    else return null;
  }
  if (intent.fuels.length) {
    if (includesAnyNormalized(vehicle.fuel, intent.fuels)) { score += 8; reasons.push(vehicle.fuel); }
  }

  if (intent.budgetMax && vehicle.priceValue > 0) {
    score += (1 - Math.abs(vehicle.priceValue - intent.budgetMax) / intent.budgetMax) * 18;
  } else {
    score += Math.max(0, 12 - vehicle.priceValue / 10000);
  }

  if (typeof vehicle.belowFipePercent === "number") {
    score += Math.abs(vehicle.belowFipePercent);
    reasons.push(`${Math.abs(vehicle.belowFipePercent).toFixed(0)}% abaixo da FIPE`);
  }

  const searchable = normalize(`${vehicle.brand} ${vehicle.name} ${vehicle.carroceria} ${vehicle.cor}`);
  score += intent.keywords.filter((k) => searchable.includes(k)).length * 4;

  return { vehicle, score, reasons };
}

function rankVehicles(vehicles: Vehicle[], intent: ParsedIntent): RankedVehicle[] {
  return vehicles
    .map((v) => scoreVehicle(v, intent))
    .filter(Boolean)
    .sort((a, b) => (b as RankedVehicle).score - (a as RankedVehicle).score) as RankedVehicle[];
}

function buildLocalFallback(ranked: RankedVehicle[]) {
  if (!ranked.length) return "Não achei uma combinação próxima agora. Tente mudar orçamento, tipo, cor ou câmbio.";
  const top = ranked[0].vehicle;
  return `Encontrei opções próximas. A que mais combina com você agora é o ${top.brand} ${top.name}, ${top.carroceria}, cor ${top.cor}, por ${top.price}.`;
}

function buildWhatsappLink(vehicle: Vehicle) {
  const text =
    `Olá! Tenho interesse neste veículo da ${CAR_ASSISTANT_CONFIG.STORE_NAME}:%0A` +
    `${vehicle.brand} ${vehicle.name}%0A` +
    `Ano/modelo: ${vehicle.year}/${vehicle.modelYear}%0A` +
    `Preço: ${vehicle.price}%0A` +
    `Link: ${vehicle.sourceUrl}`;
  return `https://wa.me/${CAR_ASSISTANT_CONFIG.WHATSAPP_NUMBER}?text=${text}`;
}

function extractJsonObject(text: string): string | null {
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  return text.slice(first, last + 1);
}

async function askGemini(
  userMessage: string,
  ranked: RankedVehicle[],
  summary: string
): Promise<AssistantResponse> {
  const candidates = ranked.slice(0, CAR_ASSISTANT_CONFIG.MAX_CANDIDATES_TO_AI).map((r) => ({
    id: r.vehicle.id,
    brand: r.vehicle.brand,
    name: r.vehicle.name,
    year: r.vehicle.year,
    modelYear: r.vehicle.modelYear,
    km: r.vehicle.km,
    fuel: r.vehicle.fuel,
    transmission: r.vehicle.transmission,
    carroceria: r.vehicle.carroceria,
    cor: r.vehicle.cor,
    blindado: r.vehicle.blindado,
    price: r.vehicle.price,
    priceValue: r.vehicle.priceValue,
    belowFipePercent: r.vehicle.belowFipePercent,
  }));

  const systemInstruction = `Você é um vendedor consultivo da ${CAR_ASSISTANT_CONFIG.STORE_NAME}.
Ajude o cliente a escolher SOMENTE entre os veículos da lista enviada. Nunca invente carro fora da lista.
Entenda preferências incompletas, erros de digitação e linguagem natural brasileira.
Se não houver combinação exata, escolha as opções mais próximas e explique honestamente.
Responda em português do Brasil, tom amigável e consultivo.
Retorne APENAS JSON válido neste formato exato:
{
  "message": "texto curto para o cliente (máximo 3 frases)",
  "matches": [{ "id": "id_do_carro", "reason": "motivo curto em 1 frase" }],
  "followUpQuestion": "pergunta opcional curta para refinar a busca"
}
Máximo ${CAR_ASSISTANT_CONFIG.MAX_RESULTS_TO_SHOW} itens em matches.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${CAR_ASSISTANT_CONFIG.GEMINI_MODEL}:generateContent?key=${encodeURIComponent(CAR_ASSISTANT_CONFIG.GEMINI_API_KEY)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{
        role: "user",
        parts: [{
          text: `HISTÓRICO:\n${summary || "Primeira interação."}\n\nMENSAGEM DO CLIENTE:\n${userMessage}\n\nVEÍCULOS CANDIDATOS:\n${JSON.stringify(candidates, null, 2)}`,
        }],
      }],
      generationConfig: {
        temperature: 0.4,
        topP: 0.9,
        maxOutputTokens: 900,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);

  const data = await res.json();
  const raw = (data?.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text || "").join("");

  try { return JSON.parse(raw) as AssistantResponse; } catch { /* */ }
  const extracted = extractJsonObject(raw);
  if (extracted) return JSON.parse(extracted) as AssistantResponse;
  throw new Error("Resposta da IA não veio em JSON válido.");
}

function mapMatchesToCars(
  matches: AssistantResponse["matches"] | undefined,
  ranked: RankedVehicle[]
): Vehicle[] {
  if (matches?.length) {
    const byId = new Map(ranked.map((r) => [r.vehicle.id, r.vehicle]));
    const selected = matches.map((m) => byId.get(m.id)).filter(Boolean) as Vehicle[];
    if (selected.length) return selected;
  }
  return ranked.slice(0, CAR_ASSISTANT_CONFIG.MAX_RESULTS_TO_SHOW).map((r) => r.vehicle);
}

/* ─────────────────────────────────────────────────────────────
   Componentes de UI
───────────────────────────────────────────────────────────── */
function TypingDots() {
  return (
    <div className="flex gap-2.5 items-start">
      <div className="w-7 h-7 bg-primary flex items-center justify-center shrink-0 text-[11px] font-bold text-primary-foreground">
        L
      </div>
      <div className="bg-white/5 border-l-2 border-primary px-4 py-3 flex items-center gap-1.5">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  return (
    <div className="bg-white/5 border border-white/10 overflow-hidden hover:border-primary/40 transition-colors">
      {vehicle.img ? (
        <img
          src={vehicle.img}
          alt={`${vehicle.brand} ${vehicle.name}`}
          className="w-full h-36 object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-36 bg-white/5 flex items-center justify-center">
          <span className="text-white/20 text-xs uppercase tracking-widest">Sem imagem</span>
        </div>
      )}

      <div className="p-3.5">
        <p className="text-[10px] text-primary uppercase tracking-widest mb-0.5">
          {vehicle.carroceria} · {vehicle.year}/{vehicle.modelYear}
        </p>
        <p className="text-white font-medium text-sm">
          {vehicle.brand} {vehicle.name}
        </p>

        <div className="flex flex-wrap gap-1 mt-2">
          {[
            `${vehicle.km.toLocaleString("pt-BR")} km`,
            vehicle.transmission,
            vehicle.fuel,
            vehicle.cor,
          ].filter(Boolean).map((tag) => (
            <span key={tag} className="text-[10px] bg-white/5 border border-white/10 text-white/50 px-2 py-0.5 uppercase tracking-wide">
              {tag}
            </span>
          ))}
          {vehicle.blindado && (
            <span className="text-[10px] bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 uppercase tracking-wide">
              Blindado
            </span>
          )}
        </div>

        {typeof vehicle.belowFipePercent === "number" && (
          <p className="text-green-400 text-[11px] mt-1.5 font-medium">
            ✦ {Math.abs(vehicle.belowFipePercent).toFixed(0)}% abaixo da FIPE
          </p>
        )}

        <p className="text-primary font-medium text-base mt-2 mb-3">{vehicle.price}</p>

        <div className="flex gap-2">
          <a
            href={vehicle.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center text-[11px] border border-white/20 text-white/60 py-2 hover:border-primary hover:text-primary transition-colors uppercase tracking-wider"
          >
            Ver anúncio
          </a>
          <a
            href={buildWhatsappLink(vehicle)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center text-[11px] bg-green-600 text-white py-2 hover:bg-green-700 transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.115.549 4.1 1.504 5.828L0 24l6.335-1.483A11.955 11.955 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.007-1.373l-.36-.213-3.719.871.908-3.63-.235-.373A9.77 9.77 0 012.182 12c0-5.418 4.4-9.818 9.818-9.818 5.418 0 9.818 4.4 9.818 9.818 0 5.418-4.4 9.818-9.818 9.818z"/>
            </svg>
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function BubbleMessage({ msg }: { msg: ChatMessage }) {
  const isBot = msg.role === "assistant";

  return (
    <div className={`flex gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
         style={{ animation: "fadeUp .22s ease" }}>
      {isBot && (
        <div className="w-7 h-7 bg-primary flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold text-primary-foreground">
          L
        </div>
      )}

      <div className={`max-w-[88%] flex flex-col ${!isBot ? "items-end" : "items-start"}`}>
        <div className={`px-4 py-3 text-sm leading-relaxed ${
          isBot
            ? "bg-white/5 text-white/85 border-l-2 border-primary"
            : "bg-primary text-primary-foreground font-medium"
        }`}>
          {msg.text}
        </div>

        {isBot && "cars" in msg && msg.cars && msg.cars.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 mt-2.5 w-full">
            {msg.cars.map((car) => (
              <VehicleCard key={car.id} vehicle={car} />
            ))}
          </div>
        )}

        {isBot && "followUpQuestion" in msg && msg.followUpQuestion && (
          <p className="mt-2 text-sm text-white/50 italic">{msg.followUpQuestion}</p>
        )}
      </div>

      {!isBot && (
        <div className="w-7 h-7 bg-white/10 flex items-center justify-center shrink-0 mt-0.5 text-[10px] text-white/40">
          Eu
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Componente principal
───────────────────────────────────────────────────────────── */
export default function CarAssistantChat() {
  const vehicles = useMemo(() => adaptVehicles(RAW_VEHICLES), []);

  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: "assistant",
    text: "Olá! Sou o consultor virtual da Lions Seminovos. Me conta como é o carro ideal para você — orçamento, tipo, câmbio, cor, ano ou qualquer preferência. Vou buscar as melhores opções do nosso estoque.",
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const conversationSummary = useMemo(
    () => messages.slice(-8).map((m) => `${m.role === "user" ? "Cliente" : "Assistente"}: ${m.text}`).join("\n"),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);

    try {
      const intent = parseUserIntent(text);
      const ranked = rankVehicles(vehicles, intent);

      if (!ranked.length) {
        setMessages((prev) => [...prev, {
          role: "assistant",
          text: "Não achei uma opção muito próxima no catálogo atual. Tente ajustar o orçamento, tipo de carro, câmbio ou cor.",
          followUpQuestion: "Quer que eu busque algo parecido com critérios mais flexíveis?",
        }]);
        return;
      }

      let aiResp: AssistantResponse | null = null;
      try {
        aiResp = await askGemini(text, ranked, conversationSummary);
      } catch (e) {
        console.warn("[CarAssistant] Gemini falhou, usando fallback local.", e);
      }

      const cars = mapMatchesToCars(aiResp?.matches, ranked);
      setMessages((prev) => [...prev, {
        role: "assistant",
        text: aiResp?.message ?? buildLocalFallback(ranked),
        cars,
        followUpQuestion: aiResp?.followUpQuestion,
      }]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [...prev, {
        role: "assistant",
        text: "Tive um problema ao processar sua busca. Tente novamente em instantes.",
      }]);
    } finally {
      setLoading(false);
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }

  const QUICK = ["SUV automático até R$ 100k", "Sedã prata baixa km", "Hatch econômico até R$ 60k", "Carro para família"];

  return (
    <PageShell
      title="Encontre seu Veículo — Lions Seminovos"
      description="Assistente inteligente que encontra o carro ideal no nosso estoque com base no seu perfil."
    >
      {/* Hero */}
      <section className="bg-ink text-white pt-32 pb-14">
        <div className="container-x">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Assistente Lions
          </span>
          <h1 className="mt-3 text-display text-4xl md:text-6xl">
            Encontre o carro <span className="text-primary">certo para você.</span>
          </h1>
          <p className="mt-5 max-w-xl text-white/70">
            Nosso assistente com IA analisa seu perfil e busca as melhores opções do estoque — com botão direto para o vendedor.
          </p>
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-white/50">
            {[
              { icon: <Zap className="h-3.5 w-3.5" />, label: "Resposta imediata" },
              { icon: <ShieldCheck className="h-3.5 w-3.5" />, label: "Só carros do estoque" },
              { icon: <Star className="h-3.5 w-3.5" />, label: "Entende linguagem natural" },
            ].map(({ icon, label }) => (
              <span key={label} className="flex items-center gap-2 text-white/50">
                <span className="text-primary">{icon}</span>{label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Chat */}
      <section className="bg-background py-12 md:py-20">
        <div className="container-x max-w-4xl">
          <div className="flex flex-col bg-ink border border-white/10 overflow-hidden" style={{ minHeight: 620 }}>

            {/* Cabeçalho */}
            <div className="bg-ink border-b border-primary/20 px-5 py-4 flex items-center gap-3 shrink-0">
              <div className="bg-primary w-10 h-10 flex items-center justify-center shrink-0">
                <MessageCircle className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Lions — Consultor de Veículos</p>
                <p className="text-[11px] text-primary uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Online · {vehicles.length} veículos no estoque
                </p>
              </div>
            </div>

            {/* Mensagens */}
            <div
              className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4"
              style={{
                minHeight: 400,
                scrollbarWidth: "thin",
                scrollbarColor: "rgba(201,168,76,0.3) transparent",
              }}
            >
              <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>

              {messages.map((msg, i) => (
                <BubbleMessage key={i} msg={msg} />
              ))}

              {/* Sugestões rápidas na primeira mensagem */}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pl-9">
                  {QUICK.map((q) => (
                    <button
                      key={q}
                      onClick={() => { setInput(q); setTimeout(handleSend, 50); }}
                      className="text-[11px] border border-primary/30 text-primary px-3 py-1.5 hover:bg-primary hover:text-primary-foreground transition-colors uppercase tracking-wide"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {loading && <TypingDots />}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="bg-ink/80 border-t border-white/10 px-4 py-3 flex gap-3 items-end shrink-0">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => { setInput(e.target.value); autoResize(); }}
                onKeyDown={onKey}
                rows={1}
                placeholder="Ex: quero um SUV até 100 mil, automático, família..."
                className="flex-1 bg-white/5 border border-white/10 text-white/90 placeholder:text-white/25 px-4 py-2.5 text-sm resize-none outline-none focus:border-primary/50 transition-colors leading-relaxed"
                style={{ maxHeight: 120 }}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-primary w-10 h-10 flex items-center justify-center shrink-0 hover:bg-primary/80 disabled:bg-white/10 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="h-4 w-4 text-primary-foreground" />
              </button>
            </div>
          </div>

          <p className="mt-4 text-xs text-muted-foreground text-center">
            Respostas geradas por IA com base no estoque atual. Confirme disponibilidade e valores com nossos vendedores.
          </p>
        </div>
      </section>
    </PageShell>
  );
}