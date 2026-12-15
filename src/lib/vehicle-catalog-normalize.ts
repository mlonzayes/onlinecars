/**
 * Helpers puros del catálogo de versiones. Los usa el buscador
 * (`vehicle-catalog-search.ts`) y el import desde MercadoLibre
 * (`tools/ml-catalog/import.ts`): los dos tienen que normalizar igual, o la
 * búsqueda no matchea lo que guardó el import.
 */
import type { FuelType } from "./constants";

/** Minúsculas, sin acentos y con espacios simples: "Citroën C4" → "citroen c4". */
export function normalizeCatalogText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function catalogSearchTokens(query: string): string[] {
  return normalizeCatalogText(query).split(" ").filter(Boolean);
}

// El nombre de la versión de ML trae el combustible solo cuando no es nafta
// ("2.8 Tdi", "1.8 Hev Seg"). Sin una pista clara devolvemos null: el dealer lo
// elige a mano antes que cargarle un combustible equivocado.
const FUEL_PATTERNS: Array<[FuelType, RegExp]> = [
  ["hibrido", /\b(hev|phev|mhev|hibrido|hybrid|e-power)\b/],
  ["electrico", /\b(ev|bev|electrico|electric)\b/],
  ["gnc", /\bgnc\b/],
  ["diesel", /\b(diesel|tdi|tdci|dci|hdi|crdi|d-4d|d4d|jtd|jtdm|multijet|dti|td|tdv6|bluehdi|cdi)\b/],
  // BMW y afines: "320d", "118d", "xdrive20d".
  ["diesel", /\b(\d{2,3}d|xdrive\d{2}d|sdrive\d{2}d)\b/],
];

export function deriveFuelFromVersion(version: string): FuelType | null {
  const text = normalizeCatalogText(version);
  for (const [fuel, pattern] of FUEL_PATTERNS) {
    if (pattern.test(text)) return fuel;
  }
  return null;
}

/** "1.8 Xei Mt 136cv" → "1.8 L". Mismo formato que el CSV del catálogo. */
export function deriveEngineFromVersion(version: string): string | null {
  const match = version.match(/(?:^|\s)(\d)[.,](\d)(?=\s|[a-z]|$)/i);
  return match ? `${match[1]}.${match[2]} L` : null;
}
