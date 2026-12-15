/**
 * GET /api/vehiculos/catalog?q=xxx&year=2012
 *
 * Búsqueda del catálogo de versiones para autocompletar el form de carga de
 * vehículos. Lee `catalog_versions` (importado de MercadoLibre) con fallback
 * al CSV de 0 km — ver src/lib/vehicle-catalog-search.ts. `year` es opcional:
 * si viene, solo devuelve versiones que existieron ese año.
 *
 * Response: { data: [{ brand: "Toyota", model: "Corolla", version: "1.8 Xei Mt 136cv",
 *   fuel: null, engine: "1.8 L", fullName: "Toyota Corolla 1.8 Xei Mt 136cv",
 *   yearFrom: 2009, yearTo: 2014 }] }
 *
 * Solo accesible para users autenticados con dealership — no es público.
 */
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { withLogger } from "@/lib/api-handler";
import { logger } from "@/lib/logger";
import { getCurrentDealership } from "@/lib/auth";
import { z } from "zod";
import { searchCatalog } from "@/lib/vehicle-catalog-search";
import { denyApiAccess } from "@/lib/api-access";

const MAX_RESULTS = 15;

const yearSchema = z.coerce.number().int().min(1900).max(2100);

export const GET = withLogger(async (request, { requestId }) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Requerimos dealership: el catálogo no se debería poder scrapear desde
  // una cuenta vacía o de prueba sin onboarding.
  const dealership = await getCurrentDealership();
  if (!dealership) {
    return NextResponse.json({ error: "Concesionario no encontrado" }, { status: 404 });
  }
  const denied = denyApiAccess(requestId, dealership, "read");
  if (denied) return denied;

  const searchParams = new URL(request.url).searchParams;
  const q = searchParams.get("q") ?? "";
  // Un año inválido se ignora (no 400): el dealer puede estar tipeándolo.
  const parsedYear = yearSchema.safeParse(searchParams.get("year") ?? undefined);
  const year = parsedYear.success ? parsedYear.data : null;
  if (q.trim().length < 2) {
    // Devolvemos array vacío (no error) para que el cliente no muestre nada
    // mientras el user todavía está tipeando — UX más limpia que un 400.
    return NextResponse.json({ data: [] });
  }

  const results = await searchCatalog(q, { year, limit: MAX_RESULTS, requestId });

  logger.info(requestId, "vehicles.catalog.search", {
    dealershipId: dealership.id,
    query: q,
    year,
    resultCount: results.length,
  });

  return NextResponse.json({ data: results });
});
