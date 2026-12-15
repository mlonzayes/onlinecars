/**
 * Importa el catálogo de versiones de autos desde MercadoLibre a `catalog_versions`.
 *
 *   pnpm catalog:import                       # todas las marcas (tarda ~1 h)
 *   pnpm catalog:import --brand Toyota,Fiat   # solo esas marcas
 *   pnpm catalog:import --dry-run --out x.json  # no toca la DB
 *   pnpm catalog:import --min-year 1990 --concurrency 4
 *
 * Reemplaza las filas de cada marca recién cuando bajó TODA la marca sin
 * errores: un corte a mitad de camino no deja una marca a medias.
 * Descarta años y versiones con 0 publicaciones (ruido: un Gol 2019 mal cargado).
 */
import { writeFileSync } from "node:fs";
import { prisma } from "@/lib/prisma"; // también carga .env.local
import {
  deriveEngineFromVersion,
  deriveFuelFromVersion,
  normalizeCatalogText,
} from "@/lib/vehicle-catalog-normalize";
import { getAppToken, getBrands, getTopValues, mapLimit, type KnownAttribute } from "./ml-api";

const SOURCE = "mercadolibre";

interface Options {
  brands: string[] | null;
  minYear: number;
  dryRun: boolean;
  out: string | null;
  concurrency: number;
}

interface Row {
  source: string;
  brand: string;
  model: string;
  version: string;
  year: number;
  fuel: string | null;
  engine: string | null;
  popularity: number;
  searchText: string;
  mlBrandId: string;
  mlModelId: string;
  mlTrimId: string;
}

function parseArgs(argv: string[]): Options {
  const get = (flag: string) => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const brands = get("--brand");
  return {
    brands: brands ? brands.split(",").map((b) => normalizeCatalogText(b)) : null,
    minYear: Number(get("--min-year") ?? 1980),
    dryRun: argv.includes("--dry-run"),
    out: get("--out") ?? null,
    concurrency: Math.max(1, Number(get("--concurrency") ?? 4)),
  };
}

async function fetchBrandRows(
  token: string,
  brand: { id: string; name: string },
  opts: Options,
): Promise<Row[]> {
  const maxYear = new Date().getFullYear() + 1;
  const B: KnownAttribute = { id: "BRAND", value_id: brand.id };
  const models = (await getTopValues(token, "MODEL", [B])).filter((m) => m.metric > 0);

  const perModel = await mapLimit(models, opts.concurrency, async (model) => {
    const M: KnownAttribute = { id: "MODEL", value_id: model.id };
    const years = (await getTopValues(token, "VEHICLE_YEAR", [B, M])).filter((y) => {
      const year = Number(y.name);
      return y.metric > 0 && Number.isInteger(year) && year >= opts.minYear && year <= maxYear;
    });
    const perYear = await mapLimit(years, opts.concurrency, async (year) => {
      const trims = await getTopValues(token, "TRIM", [B, M, { id: "VEHICLE_YEAR", value_id: year.id }]);
      return trims
        .filter((t) => t.metric > 0 && t.name.trim())
        .map<Row>((trim) => {
          const version = trim.name.replace(/\s+/g, " ").trim();
          return {
            source: SOURCE,
            brand: brand.name,
            model: model.name,
            version,
            year: Number(year.name),
            fuel: deriveFuelFromVersion(version),
            engine: deriveEngineFromVersion(version),
            popularity: trim.metric,
            searchText: normalizeCatalogText(`${brand.name} ${model.name} ${version}`),
            mlBrandId: brand.id,
            mlModelId: model.id,
            mlTrimId: trim.id,
          };
        });
    });
    return perYear.flat();
  });

  // ML a veces repite un nombre con ids distintos: una fila por clave única.
  const unique = new Map<string, Row>();
  for (const row of perModel.flat()) {
    const key = `${row.model}|${row.version}|${row.year}`;
    const prev = unique.get(key);
    if (!prev || row.popularity > prev.popularity) unique.set(key, row);
  }
  return [...unique.values()];
}

async function saveBrand(brandName: string, rows: Row[]): Promise<void> {
  await prisma.$transaction([
    prisma.catalogVersion.deleteMany({ where: { source: SOURCE, brand: brandName } }),
    prisma.catalogVersion.createMany({ data: rows }),
  ]);
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const token = await getAppToken();
  const allBrands = await getBrands();
  const brands = opts.brands
    ? allBrands.filter((b) => opts.brands?.includes(normalizeCatalogText(b.name)))
    : allBrands;
  console.log(`Marcas a importar: ${brands.length}${opts.dryRun ? " (dry run, sin DB)" : ""}`);

  const collected: Row[] = [];
  const failed: string[] = [];
  let total = 0;

  for (const [i, brand] of brands.entries()) {
    const started = Date.now();
    try {
      const rows = await fetchBrandRows(token, brand, opts);
      if (rows.length === 0) {
        console.log(`[${i + 1}/${brands.length}] ${brand.name}: sin versiones, se saltea`);
        continue;
      }
      if (opts.dryRun) collected.push(...rows);
      else await saveBrand(brand.name, rows);
      total += rows.length;
      const secs = ((Date.now() - started) / 1000).toFixed(1);
      console.log(`[${i + 1}/${brands.length}] ${brand.name}: ${rows.length} filas (${secs}s)`);
    } catch (err) {
      failed.push(brand.name);
      console.error(`[${i + 1}/${brands.length}] ${brand.name}: FALLÓ, queda lo anterior →`, (err as Error).message || err);
    }
  }

  if (opts.dryRun && opts.out) writeFileSync(opts.out, JSON.stringify(collected, null, 2));
  console.log(`\nListo: ${total} filas.${failed.length ? ` Fallaron: ${failed.join(", ")}` : ""}`);
  if (failed.length) process.exitCode = 1;
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
