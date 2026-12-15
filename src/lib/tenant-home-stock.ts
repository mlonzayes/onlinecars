import { serializeFinancing } from "./vehicle-financing";
import type { getPublishedVehicles, TenantHomeBundleVehicle, TenantHomeCollection } from "./tenant";
import type { HeroConfig } from "./sections/config-types";

/**
 * Cómo se reparte el stock publicado entre los bloques del home.
 *
 * Regla: un auto aparece UNA sola vez en el home. Antes el mismo auto salía en
 * "Nuestros vehículos", "Pickups & SUVs", "Usados" y "Oportunidades": con un
 * stock de 10 autos el home tenía 4 carruseles casi iguales, y eso es lo que
 * delata un sitio armado por plantilla.
 */

export type PublishedVehicleRow = Awaited<ReturnType<typeof getPublishedVehicles>>[number];

// Cards visibles por carrusel (FeaturedTabs). Comparte número con el reparto de
// acá: un auto que no entra en las primeras N del carrusel no cuenta como visto.
export const HOME_CAROUSEL_LIMIT = 6;

// Un carrusel con menos autos que esto no se muestra: dos o tres cards sueltas
// leen como relleno. Esos autos siguen en el catálogo, a un clic.
const MIN_COLLECTION_SIZE = 4;

// Esta colección se renderiza DENTRO del bloque catálogo. El resto se intercala
// a nivel page (ver tenant-home-content.tsx).
export const CATALOG_CAROUSEL_KEY = "pickups_suv";

export function serializeVehicle(v: PublishedVehicleRow): TenantHomeBundleVehicle {
  return {
    id: v.id,
    publicSlug: v.publicSlug,
    title: v.title,
    brand: v.brand,
    model: v.model,
    year: v.year,
    price: v.price.toString(),
    currency: v.currency,
    kilometers: v.kilometers,
    fuelType: v.fuelType,
    transmission: v.transmission,
    bodyType: v.bodyType,
    vehicleType: v.vehicleType,
    displacementCc: v.displacementCc,
    condition: v.condition,
    featured: v.featured,
    financing: serializeFinancing(v),
    images: v.images.map((img) => ({
      id: img.id,
      url: img.url,
      isPrimary: img.isPrimary,
      alt: img.alt,
    })),
  };
}

/**
 * Autos del modo "Lanzamiento" del hero, en el orden que eligió el dealer.
 * Lista vacía = hero de búsqueda.
 *
 * Cada auto sale solo de la portada cuando ya no está publicado/disponible (se
 * vendió o lo despublicaron) o no tiene fotos; si no queda ninguno, o pasó la
 * fecha de fin, vuelve el hero de búsqueda. La fecha se evalúa al armar el
 * bundle, así que el corte tiene la granularidad de la cache del sitio (30 min).
 */
export function resolveLaunchVehicles(
  hero: Partial<HeroConfig> | null,
  published: PublishedVehicleRow[],
  timezone: string,
  now: Date = new Date()
): PublishedVehicleRow[] {
  const ids = hero?.launchVehicleIds ?? [];
  if (!hero || hero.mode !== "launch" || ids.length === 0) return [];
  // launchUntil es "YYYY-MM-DD" inclusive, en la zona horaria del dealer. "en-CA"
  // formatea como YYYY-MM-DD, así que alcanza con comparar strings.
  if (hero.launchUntil && hero.launchUntil < todayIn(timezone, now)) return [];

  const byId = new Map(published.map((v) => [v.id, v]));
  return ids
    .map((id) => byId.get(id))
    .filter((v): v is PublishedVehicleRow => Boolean(v));
}

/**
 * Carruseles por categoría, sin repetir autos ya mostrados.
 *
 * `shownIds` trae lo que ya ocupa el home antes de los carruseles (el auto de
 * lanzamiento y las primeras cards del bloque "Nuestros vehículos"). Cada
 * carrusel suma lo suyo al set, así que el siguiente no lo repite.
 */
export function buildCollections(
  vehicles: PublishedVehicleRow[],
  shownIds: Set<string>
): TenantHomeCollection[] {
  const defs: { key: string; label: string; rows: PublishedVehicleRow[] }[] = [
    { key: "nuevos", label: "0km", rows: vehicles.filter((v) => v.condition === "new") },
    {
      key: CATALOG_CAROUSEL_KEY,
      label: "Pickups y SUVs",
      rows: vehicles.filter((v) => v.bodyType === "pickup" || v.bodyType === "suv"),
    },
    { key: "usados", label: "Usados", rows: vehicles.filter((v) => v.condition === "used") },
    {
      key: "oportunidades",
      label: "Los de menor precio",
      // Ordenar por precio mezclando ARS y USD mentiría: solo pesos.
      rows: vehicles
        .filter((v) => v.currency === "ARS")
        .sort((a, b) => a.price.toNumber() - b.price.toNumber()),
    },
  ];

  const seen = new Set(shownIds);
  const result: TenantHomeCollection[] = [];

  for (const def of defs) {
    const fresh = def.rows.filter((v) => !seen.has(v.id)).slice(0, HOME_CAROUSEL_LIMIT);
    if (fresh.length < MIN_COLLECTION_SIZE) continue;
    for (const v of fresh) seen.add(v.id);
    result.push({ key: def.key, label: def.label, vehicles: fresh.map(serializeVehicle) });
  }

  return result;
}

function todayIn(timezone: string, now: Date): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
  } catch {
    // Zona inválida en la DB: mejor UTC que romper el home.
    return now.toISOString().slice(0, 10);
  }
}

/** Tipos de carrocería con al menos un auto publicado (para la grilla de categorías). */
export function getStockBodyTypes(vehicles: PublishedVehicleRow[]): string[] {
  return [...new Set(vehicles.map((v) => v.bodyType).filter((t): t is string => Boolean(t)))];
}
