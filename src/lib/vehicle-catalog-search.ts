/**
 * Buscador del catálogo de versiones para el form de carga de vehículos.
 *
 * Fuente principal: la tabla `catalog_versions` (la llena `pnpm catalog:import`
 * desde MercadoLibre, con años). Si no devuelve nada — tabla vacía, modelo que
 * ML no tiene, o la DB falló — cae al CSV de 0 km de `vehicle-catalog.ts`.
 */
import "server-only";
import { prisma } from "./prisma";
import { logger } from "./logger";
import { FUEL_TYPES, type FuelType } from "./constants";
import { searchVehicleCatalog, type CatalogEntry } from "./vehicle-catalog";
import { catalogSearchTokens } from "./vehicle-catalog-normalize";

export interface CatalogSearchResult extends CatalogEntry {
  /** Rango de años en que existió la versión. null cuando viene del CSV (sin años). */
  yearFrom: number | null;
  yearTo: number | null;
}

interface CatalogSearchOptions {
  /** Si viene, solo versiones que existieron ese año. */
  year?: number | null;
  limit?: number;
  requestId: string;
}

function toFuel(value: string | null): FuelType | null {
  return FUEL_TYPES.find((f) => f === value) ?? null;
}

async function searchDb(tokens: string[], year: number | null, limit: number): Promise<CatalogSearchResult[]> {
  const groups = await prisma.catalogVersion.groupBy({
    by: ["brand", "model", "version", "fuel", "engine"],
    where: {
      AND: tokens.map((token) => ({ searchText: { contains: token } })),
      ...(year ? { year } : {}),
    },
    _min: { year: true },
    _max: { year: true },
    _sum: { popularity: true },
    // Las versiones más publicadas primero: es lo que el dealer tiene en el salón.
    orderBy: { _sum: { popularity: "desc" } },
    take: limit,
  });

  return groups.map((g) => ({
    brand: g.brand,
    model: g.model,
    version: g.version,
    fuel: toFuel(g.fuel),
    engine: g.engine,
    fullName: `${g.brand} ${g.model} ${g.version}`,
    yearFrom: g._min.year,
    yearTo: g._max.year,
  }));
}

export async function searchCatalog(
  query: string,
  { year = null, limit = 15, requestId }: CatalogSearchOptions,
): Promise<CatalogSearchResult[]> {
  const tokens = catalogSearchTokens(query);
  if (tokens.join("").length < 2) return [];

  try {
    const byYear = await searchDb(tokens, year, limit);
    if (byYear.length > 0) return byYear;
    // Sin resultados para ese año: puede ser un año mal tipeado o un modelo con
    // pocas publicaciones. Mejor mostrar las versiones con su rango de años.
    if (year) {
      const anyYear = await searchDb(tokens, null, limit);
      if (anyYear.length > 0) return anyYear;
    }
  } catch (err) {
    logger.error(requestId, "vehicles.catalog.db_failed", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return searchVehicleCatalog(query, limit).map((entry) => ({ ...entry, yearFrom: null, yearTo: null }));
}
