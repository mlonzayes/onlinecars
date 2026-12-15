import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import {
  getTenantBasePath,
  getTenantPublicUrl,
  type PublicVehicleFilters,
} from "@/lib/tenant";
import { getTenantCatalog, getTenantDealership } from "@/lib/tenant-render";
import { VehicleCard } from "@/components/tenant/vehicle-card";
import {
  VehicleFilters,
  VehicleFiltersMobileTrigger,
} from "@/components/tenant/vehicle-filters";
import { VehicleSort } from "@/components/tenant/vehicle-sort";
import { CatalogPagination } from "@/components/tenant/catalog-pagination";
import { CatalogReturnTracker } from "@/components/tenant/catalog-return-tracker";
import { CURRENCIES } from "@/lib/constants";
import type { Metadata } from "next";

// Cantidad de vehículos por página del catálogo público. Validado contra
// 2 cols mobile (6 filas) y 3 cols desktop (4 filas). Ver discusión de UX
// con el dealer si se cambia este número.
const VEHICLES_PER_PAGE = 12;

// El layout del tenant es ISR, pero el catálogo depende de los filtros del
// query string: tiene que renderizar por request. Explícito para que nunca se
// sirva desde cache una página filtrada a otro visitante.
export const dynamic = "force-dynamic";

interface TenantCatalogPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const dealership = await getTenantDealership(slug);
  if (!dealership) return { title: "No encontrado" };
  // Canonical propio y SIN query params. La page se sirve también con
  // ?page=2&brand=...&sort=..., y cada combinación de filtros es una URL nueva
  // para Google: sin esto compiten entre sí como contenido duplicado y diluyen
  // el crawl del catálogo. Todas apuntan a la URL limpia.
  //
  // Va absoluto porque el metadataBase que overridea el layout ya es el del
  // tenant, pero explicitarlo evita depender del orden de merge.
  return {
    title: `Catálogo de Vehículos | ${dealership.name}`,
    description: `Vehículos disponibles en ${dealership.name}. Mirá el stock actualizado, con fotos, precios y ficha completa de cada unidad.`,
    alternates: { canonical: `${getTenantPublicUrl(dealership)}/catalogo` },
  };
}

export default async function TenantCatalogPage({ params, searchParams }: TenantCatalogPageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const dealership = await getTenantDealership(slug);
  if (!dealership) notFound();

  // searchParams llegan como `string | undefined` libre. Para los enums (sort,
  // condition, bodyType) confiamos en que getPublishedVehicles ignora valores inválidos.
  const minPrice = parsePrice(sp.minPrice);
  const maxPrice = parsePrice(sp.maxPrice);
  // Moneda del rango: la de la URL si es válida; si no, la del dealer. El
  // buscador del home manda solo `maxPrice`, que se interpreta en esa moneda.
  const priceCurrency =
    sp.currency && (CURRENCIES as readonly string[]).includes(sp.currency)
      ? sp.currency
      : dealership.currency;

  const filters = {
    brand: sp.brand,
    minPrice,
    maxPrice,
    currency: minPrice || maxPrice ? priceCurrency : undefined,
    condition: sp.condition,
    bodyType: sp.bodyType,
    vehicleType: sp.vehicleType,
    sort: sp.sort,
  } as PublicVehicleFilters;

  // Página actual desde la URL. Si viene cualquier basura (NaN, negativo)
  // caemos en página 1 silenciosamente — no queremos romper el catálogo
  // porque alguien pegue `?page=foo`. Si excede el total, lo clampeamos
  // después de saber el `totalPages`.
  const pageParam = Number(sp.page);
  const requestedPage = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;

  // Cacheado por combinación de filtros (ver getTenantCatalog): filtrar y
  // paginar no despierta la base en cada pedido.
  const { vehicles, totalCount, brands, currencies, vehicleTypes } = await getTenantCatalog(
    slug,
    dealership.id,
    filters,
    requestedPage,
    VEHICLES_PER_PAGE
  );

  // Con una sola moneda en stock, esa es la del rango (el selector no se muestra).
  const defaultCurrency = currencies.length === 1 ? currencies[0] : dealership.currency;

  const totalPages = Math.max(1, Math.ceil(totalCount / VEHICLES_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const basePath = getTenantBasePath(slug);

  // searchParams a preservar en los links de paginación. Importante: `page`
  // NO va, lo escribe el componente de paginación.
  const preservedQuery: Record<string, string | undefined> = {
    brand: sp.brand,
    minPrice: sp.minPrice,
    maxPrice: sp.maxPrice,
    currency: sp.currency,
    condition: sp.condition,
    bodyType: sp.bodyType,
    vehicleType: sp.vehicleType,
    sort: sp.sort,
  };

  return (
    // overflow-x-hidden solo en mobile (evita que un overflow horizontal deje ver
    // el fondo del body). En lg lo dejamos visible para no romper el sticky del aside.
    <div className="min-h-screen overflow-x-hidden lg:overflow-x-visible">
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Suspense fallback={null}>
          <CatalogReturnTracker />
        </Suspense>
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 w-full sm:mb-6">
          <div>
            <h1 className="text-lg font-semibold text-[var(--tenant-fg)] sm:text-2xl">
              Catálogo
            </h1>
            <p className="mt-0.5 text-xs text-[var(--tenant-fg-muted)] sm:text-sm">
              {totalCount} {totalCount === 1 ? "vehículo" : "vehículos"} encontrados
              {totalPages > 1 && (
                <span className="ml-1 text-[var(--tenant-fg-subtle)]">
                  · página {currentPage} de {totalPages}
                </span>
              )}
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            {/* Trigger del sheet de filtros — sólo en mobile/tablet */}
            <div className="shrink-0 lg:hidden">
              <Suspense fallback={null}>
                <VehicleFiltersMobileTrigger
                  brands={brands}
                  currencies={currencies}
                  defaultCurrency={defaultCurrency}
                  vehicleTypes={vehicleTypes}
                />
              </Suspense>
            </div>
            <Suspense fallback={null}>
              <VehicleSort />
            </Suspense>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Filters Sidebar — sólo en desktop. En mobile el trigger del header
              abre el sheet con los mismos filtros. */}
          <aside className="hidden lg:col-span-1 lg:block">
            <div className="lg:sticky lg:top-24">
              <Suspense fallback={null}>
                <VehicleFilters
                  brands={brands}
                  currencies={currencies}
                  defaultCurrency={defaultCurrency}
                  vehicleTypes={vehicleTypes}
                />
              </Suspense>
            </div>
          </aside>

          {/* Results */}
          <div className="lg:col-span-3">
            {vehicles.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--tenant-border-strong)] bg-[var(--tenant-surface)] py-16 text-center">
                <Search className="mb-3 h-8 w-8 text-[var(--tenant-fg-subtle)]" />
                <p className="text-sm font-medium text-[var(--tenant-fg)]">
                  No se encontraron vehículos
                </p>
                <p className="mt-1 text-xs text-[var(--tenant-fg-muted)]">
                  Probá ajustando los filtros.
                </p>
              </div>
            ) : (
              <>
                {/* h2 solo para lectores de pantalla: las cards usan h3 y sin este
                    nivel el documento saltaba de h1 a h3 (Lighthouse a11y). */}
                <h2 className="sr-only">Vehículos disponibles</h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                  {vehicles.map((vehicle) => (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} basePath={basePath} />
                  ))}
                </div>
                <CatalogPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  basePath={basePath}
                  preservedQuery={preservedQuery}
                />
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/** Monto entero positivo del query string; cualquier otra cosa = sin filtro. */
function parsePrice(value: string | undefined): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
}
