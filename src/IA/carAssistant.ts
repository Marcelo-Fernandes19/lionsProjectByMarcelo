//src/IA/carAssistant.ts


//import CAR_ASSISTANT_CONFIG from "./carAssistantConfig";

export type Vehicle = {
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

export type ParsedIntent = {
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

export type RankedVehicle = {
  vehicle: Vehicle;
  score: number;
  reasons: string[];
};

export type AssistantResponse = {
  message: string;
  matches: { id: string; reason: string }[];
  followUpQuestion?: string;
};

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const COLOR_ALIASES: Record<string, string[]> = {
  branco: ["branco", "branca"],
  preto: ["preto", "preta"],
  prata: ["prata", "prateado"],
  cinza: ["cinza", "grafite", "chumbo"],
  vermelho: ["vermelho", "vermelha", "vinho"],
  bege: ["bege", "champagne"],
  azul: ["azul"],
};

const BODY_ALIASES: Record<string, string[]> = {
  sedan: ["sedan", "seda", "sedã"],
  hatch: ["hatch", "hatchback"],
  suv: ["suv", "utilitario", "utilitário"],
  picape: ["picape", "pickup", "caminhonete"],
  monovolume: ["monovolume", "minivan"],
  "sw & perua": ["perua", "sw", "wagon"],
};

const TRANSMISSION_ALIASES: Record<string, string[]> = {
  manual: ["manual"],
  automatica: ["automatico", "automatica", "automático", "automática", "auto"],
  cvt: ["cvt"],
};

const FUEL_ALIASES: Record<string, string[]> = {
  flex: ["flex"],
  gasolina: ["gasolina"],
  diesel: ["diesel"],
  hibrido: ["hibrido", "híbrido"],
  eletrico: ["eletrico", "elétrico"],
};

const BRAND_ALIASES: Record<string, string[]> = {
  fiat: ["fiat"],
  chevrolet: ["chevrolet", "gm"],
  ford: ["ford"],
  honda: ["honda"],
  hyundai: ["hyundai"],
  nissan: ["nissan"],
  renault: ["renault"],
  volkswagen: ["volkswagen", "vw"],
  toyota: ["toyota"],
};

function detectAliases(text: string, aliasMap: Record<string, string[]>) {
  const found = new Set<string>();

  for (const [canonical, aliases] of Object.entries(aliasMap)) {
    for (const alias of aliases) {
      if (text.includes(normalize(alias))) {
        found.add(canonical);
        break;
      }
    }
  }

  return [...found];
}

function parseBudget(text: string) {
  let match = text.match(/\b(?:ate|até|no maximo|no máximo|maximo|maximo de)\s*(\d{1,3})(?:\s*mil)?\b/);
  if (match) {
    const value = Number(match[1]);
    return { budgetMax: value < 1000 ? value * 1000 : value };
  }

  match = text.match(/\b(\d{1,3})\s*k\b/);
  if (match) {
    return { budgetMax: Number(match[1]) * 1000 };
  }

  match = text.match(/\bentre\s*(\d{1,3})\s*e\s*(\d{1,3})(?:\s*mil)?\b/);
  if (match) {
    return {
      budgetMin: Number(match[1]) * 1000,
      budgetMax: Number(match[2]) * 1000,
    };
  }

  match = text.match(/\b(\d{4,6})\b/);
  if (match) {
    return { budgetMax: Number(match[1]) };
  }

  return {};
}

function parseYear(text: string) {
  let match = text.match(/\b(?:a partir de|depois de|acima de)\s*(20\d{2}|19\d{2})\b/);
  if (match) return { yearMin: Number(match[1]) };

  match = text.match(/\b(?:ate|até|antes de|no maximo|no máximo)\s*(20\d{2}|19\d{2})\b/);
  if (match) return { yearMax: Number(match[1]) };

  match = text.match(/\b(20\d{2}|19\d{2})\b/);
  if (match) return { yearMin: Number(match[1]), yearMax: Number(match[1]) };

  return {};
}

function parseKm(text: string) {
  let match = text.match(/\b(?:ate|até|maximo|maximo de|no maximo|no máximo)\s*(\d{2,3})\s*mil\s*km\b/);
  if (match) return { maxKm: Number(match[1]) * 1000 };

  match = text.match(/\b(?:ate|até|maximo|maximo de|no maximo|no máximo)\s*(\d{5,6})\s*km\b/);
  if (match) return { maxKm: Number(match[1]) };

  return {};
}

function parseBlindado(text: string): boolean | undefined {
  if (text.includes("blindado") || text.includes("blindagem")) return true;
  if (text.includes("sem blindagem") || text.includes("nao blindado") || text.includes("não blindado")) return false;
  return undefined;
}

export function parseUserIntent(input: string): ParsedIntent {
  const normalized = normalize(input);

  return {
    ...parseBudget(normalized),
    ...parseYear(normalized),
    ...parseKm(normalized),
    colors: detectAliases(normalized, COLOR_ALIASES),
    bodyTypes: detectAliases(normalized, BODY_ALIASES),
    brands: detectAliases(normalized, BRAND_ALIASES),
    transmissions: detectAliases(normalized, TRANSMISSION_ALIASES),
    fuels: detectAliases(normalized, FUEL_ALIASES),
    wantsBlindado: parseBlindado(normalized),
    keywords: normalized.split(" ").filter((w) => w.length >= 3),
  };
}

function includesAnyNormalized(value: string, expected: string[]) {
  const v = normalize(value);
  return expected.some((item) => v.includes(normalize(item)));
}

function scoreVehicle(vehicle: Vehicle, intent: ParsedIntent): RankedVehicle | null {
  let score = 0;
  const reasons: string[] = [];

  if (intent.budgetMax && vehicle.priceValue > intent.budgetMax) {
    const tolerance = intent.budgetMax * 1.08;
    if (vehicle.priceValue > tolerance) return null;
    score -= 15;
    reasons.push("passa um pouco do orçamento");
  }

  if (intent.yearMin && vehicle.modelYear < intent.yearMin) return null;
  if (intent.yearMax && vehicle.modelYear > intent.yearMax) return null;

  if (intent.maxKm && vehicle.km > intent.maxKm) {
    score -= 10;
    reasons.push("quilometragem acima do ideal");
  }

  if (typeof intent.wantsBlindado === "boolean" && vehicle.blindado !== intent.wantsBlindado) {
    return null;
  }

  if (intent.colors.length) {
    if (includesAnyNormalized(vehicle.cor, intent.colors)) {
      score += 20;
      reasons.push(`cor ${vehicle.cor}`);
    } else {
      score -= 6;
    }
  }

  if (intent.bodyTypes.length) {
    if (includesAnyNormalized(vehicle.carroceria, intent.bodyTypes)) {
      score += 24;
      reasons.push(vehicle.carroceria);
    } else {
      return null;
    }
  }

  if (intent.brands.length) {
    if (includesAnyNormalized(vehicle.brand, intent.brands)) {
      score += 18;
      reasons.push(vehicle.brand);
    } else {
      score -= 5;
    }
  }

  if (intent.transmissions.length) {
    const carTransmission = normalize(vehicle.transmission);
    const wantsManual = intent.transmissions.includes("manual") && carTransmission.includes("manual");
    const wantsAuto =
      intent.transmissions.includes("automatica") &&
      (carTransmission.includes("auto") || carTransmission.includes("sequencial"));
    const wantsCvt = intent.transmissions.includes("cvt") && carTransmission.includes("cvt");

    if (wantsManual || wantsAuto || wantsCvt) {
      score += 12;
      reasons.push(vehicle.transmission);
    } else {
      return null;
    }
  }

  if (intent.fuels.length) {
    if (includesAnyNormalized(vehicle.fuel, intent.fuels)) {
      score += 8;
      reasons.push(vehicle.fuel);
    } else {
      score -= 3;
    }
  }

  if (intent.budgetMax) {
    const proximity = 1 - Math.abs(vehicle.priceValue - intent.budgetMax) / intent.budgetMax;
    score += proximity * 18;
  } else {
    score += Math.max(0, 12 - vehicle.priceValue / 10000);
  }

  if (typeof vehicle.belowFipePercent === "number") {
    score += Math.max(0, Math.abs(vehicle.belowFipePercent));
    reasons.push("abaixo da FIPE");
  }

  const searchable = normalize(`${vehicle.brand} ${vehicle.name} ${vehicle.carroceria} ${vehicle.cor}`);
  const keywordHits = intent.keywords.filter((k) => searchable.includes(k)).length;
  score += keywordHits * 4;

  return { vehicle, score, reasons };
}

export function rankVehicles(vehicles: Vehicle[], intent: ParsedIntent): RankedVehicle[] {
  return vehicles
    .map((vehicle) => scoreVehicle(vehicle, intent))
    .filter(Boolean)
    .sort((a, b) => (b as RankedVehicle).score - (a as RankedVehicle).score) as RankedVehicle[];
}

export function buildLocalFallbackMessage(ranked: RankedVehicle[]) {
  if (!ranked.length) {
    return "Não achei uma combinação muito próxima no catálogo agora. Tente mudar orçamento, cor, tipo de carro ou câmbio.";
  }

  const top = ranked[0].vehicle;
  return `Encontrei algumas opções próximas do que você pediu. A que mais combina com a sua busca é ${top.brand} ${top.name}, ${top.carroceria}, cor ${top.cor}, por ${top.price}.`;
}

function safeJsonParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function extractJsonObject(text: string): string | null {
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  return text.slice(first, last + 1);
}

function compactVehicle(v: Vehicle) {
  return {
    id: v.id,
    brand: v.brand,
    name: v.name,
    year: v.year,
    modelYear: v.modelYear,
    km: v.km,
    fuel: v.fuel,
    transmission: v.transmission,
    carroceria: v.carroceria,
    cor: v.cor,
    blindado: v.blindado,
    price: v.price,
    priceValue: v.priceValue,
    belowFipePercent: v.belowFipePercent,
    img: v.img,
    sourceUrl: v.sourceUrl,
    city: v.city,
    state: v.state,
    seller: v.seller,
  };
}

//