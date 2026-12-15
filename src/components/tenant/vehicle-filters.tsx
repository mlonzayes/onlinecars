"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useMemo, useState, useEffect } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { PriceRangeFilter } from "./price-range-filter";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VehicleTypeFilterFields } from "./vehicle-type-filter-fields";

interface VehicleFiltersProps {
  brands: string[];
  // Monedas con stock publicado y la que aplica al rango de precio por defecto.
  currencies: string[];
  defaultCurrency: string;
  // Tipos con stock publicado (car, motorcycle).
  vehicleTypes: string[];
}

// Inputs/selects compactos: padding chico, text-sm. Antes era px-4 py-3 text-base
// (estilo "form pesado"); ahora más cercano a lo que se ve en MercadoLibre /
// AutoCosmos. Sigue siendo táctil y accesible en mobile.
const FIELD_CLASS =
  "w-full rounded-lg border border-[var(--tenant-border-strong)] bg-[var(--tenant-surface)] px-3 py-2 text-sm text-[var(--tenant-fg)] outline-none transition focus:border-[var(--tenant-primary)] focus:ring-2 focus:ring-[var(--tenant-primary)]/20";

const LABEL_CLASS =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--tenant-fg-muted)]";

/**
 * Hook con la lógica de filtros (URL-based). Se usa dos veces: una para el
 * panel inline de desktop, otra para el sheet de mobile. Como ambos leen y
 * escriben searchParams, el estado queda sincronizado de manera transparente.
 */
function useFilters(defaultCurrency: string) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentBrand = searchParams.get("brand") ?? "";
  const currentCondition = searchParams.get("condition") ?? "";
  const currentBodyType = searchParams.get("bodyType") ?? "";
  const currentVehicleType = searchParams.get("vehicleType") ?? "";
  const currentMinPrice = searchParams.get("minPrice") ?? "";
  const currentMaxPrice = searchParams.get("maxPrice") ?? "";
  const currentCurrency = searchParams.get("currency") ?? defaultCurrency;

  // Varios params en un solo push: al cambiar el tipo también se limpia la carrocería.
  const updateFilters = useCallback(
    (changes: Record<string, string>) => {
      const current = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) current.set(key, value);
        else current.delete(key);
      }
      current.delete("page");
      const qs = current.toString();
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [searchParams, pathname, router]
  );

  const updateFilter = useCallback(
    (key: string, value: string) => updateFilters({ [key]: value }),
    [updateFilters]
  );

  const commitPriceRange = useCallback(
    ({ min, max, currency }: { min: string; max: string; currency: string }) => {
      const current = new URLSearchParams(searchParams.toString());
      if (min) current.set("minPrice", min);
      else current.delete("minPrice");
      if (max) current.set("maxPrice", max);
      else current.delete("maxPrice");
      // La moneda solo viaja si hay rango (sin rango no filtra).
      if (min || max) current.set("currency", currency);
      else current.delete("currency");
      current.delete("page");
      const qs = current.toString();
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [searchParams, pathname, router]
  );

  const clear = useCallback(() => {
    // Preservar el sort si existe; los filtros se limpian, el orden no.
    const current = new URLSearchParams(searchParams.toString());
    const sort = current.get("sort");
    const next = new URLSearchParams();
    if (sort) next.set("sort", sort);
    const qs = next.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  }, [searchParams, pathname, router]);

  const activeCount = useMemo(() => {
    let n = 0;
    if (currentBrand) n++;
    if (currentCondition) n++;
    if (currentBodyType) n++;
    if (currentVehicleType) n++;
    if (currentMinPrice) n++;
    if (currentMaxPrice) n++;
    return n;
  }, [currentBrand, currentCondition, currentBodyType, currentVehicleType, currentMinPrice, currentMaxPrice]);

  return {
    currentBrand,
    currentCondition,
    currentBodyType,
    currentVehicleType,
    currentMinPrice,
    currentMaxPrice,
    currentCurrency,
    updateFilter,
    updateFilters,
    commitPriceRange,
    clear,
    activeCount,
  };
}

interface FiltersPanelProps extends VehicleFiltersProps {
  // Variantes del panel:
  // - "sidebar": dentro del aside del catálogo (con card wrapper y header propio).
  // - "sheet": dentro de un Sheet de mobile (sin wrapper, el sheet ya da estructura).
  variant: "sidebar" | "sheet";
}

function FiltersPanel({ brands, currencies, defaultCurrency, vehicleTypes, variant }: FiltersPanelProps) {
  const f = useFilters(defaultCurrency);

  const wrapperClass =
    variant === "sidebar"
      ? "rounded-xl border border-[var(--tenant-border)] bg-[var(--tenant-surface)] p-4 shadow-sm"
      : "";

  return (
    <div className={wrapperClass}>
      {/* Header — solo lo mostramos en sidebar; en sheet ya hay SheetHeader. */}
      {variant === "sidebar" && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--tenant-fg)]">
            <SlidersHorizontal className="h-4 w-4" />
            Filtros
          </div>
          {f.activeCount > 0 && (
            <button
              type="button"
              onClick={f.clear}
              className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[var(--tenant-fg-muted)] transition-colors hover:bg-[var(--tenant-surface-hover)] hover:text-[var(--tenant-fg)]"
            >
              <X className="h-3 w-3" />
              Limpiar
            </button>
          )}
        </div>
      )}

      {/* Fields — gap más chico que antes. En sm-only (mobile sheet) sólo 1 col;
          en sm+ con variant=sheet seguimos en 1 col porque el sheet es angosto. */}
      <div
        className={`flex flex-col gap-4 ${
          variant === "sidebar" ? "mt-4 sm:grid sm:grid-cols-2 sm:gap-x-4 lg:flex lg:flex-col" : ""
        }`}
      >
        {/* Marca */}
        <div>
          <label htmlFor={`filter-brand-${variant}`} className={LABEL_CLASS}>
            Marca
          </label>
          <select
            id={`filter-brand-${variant}`}
            value={f.currentBrand}
            onChange={(e) => f.updateFilter("brand", e.target.value)}
            className={FIELD_CLASS}
          >
            <option value="">Todas</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        {/* Condición */}
        <div>
          <label htmlFor={`filter-condition-${variant}`} className={LABEL_CLASS}>
            Condición
          </label>
          <select
            id={`filter-condition-${variant}`}
            value={f.currentCondition}
            onChange={(e) => f.updateFilter("condition", e.target.value)}
            className={FIELD_CLASS}
          >
            <option value="">Todas</option>
            <option value="new">0 km</option>
            <option value="used">Usado</option>
          </select>
        </div>

        {/* Tipo (autos/motos) + carrocería */}
        <VehicleTypeFilterFields
          vehicleTypes={vehicleTypes}
          currentVehicleType={f.currentVehicleType}
          currentBodyType={f.currentBodyType}
          onChange={f.updateFilters}
          idSuffix={variant}
          fieldClass={FIELD_CLASS}
          labelClass={LABEL_CLASS}
        />

        {/* Rango de Precio */}
        <div className={variant === "sidebar" ? "sm:col-span-2 lg:col-span-1" : ""}>
          <PriceRangeFilter
            idPrefix={`filter-price-${variant}`}
            currencies={currencies}
            currency={f.currentCurrency}
            minPrice={f.currentMinPrice}
            maxPrice={f.currentMaxPrice}
            onCommit={f.commitPriceRange}
            fieldClass={FIELD_CLASS}
            labelClass={LABEL_CLASS}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Panel de filtros para sidebar de desktop. Renderiza inline.
 */
export function VehicleFilters(props: VehicleFiltersProps) {
  return <FiltersPanel {...props} variant="sidebar" />;
}

/**
 * Botón "Filtros" para mobile que abre un Sheet con el panel. Visible solo
 * cuando se quiere — el caller decide con `className`.
 */
export function VehicleFiltersMobileTrigger(props: VehicleFiltersProps) {
  const f = useFilters(props.defaultCurrency);
  const [open, setOpen] = useState(false);
  // El Sheet se portalea: montado en <body> pierde las variables del tenant y
  // el botón principal salía con el azul por defecto en vez del color del dealer.
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setPortalContainer(document.querySelector<HTMLElement>(".tenant-scope"));
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--tenant-primary)] px-3 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          />
        }
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filtros
        {f.activeCount > 0 && (
          <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-bold text-[var(--tenant-primary)]">
            {f.activeCount}
          </span>
        )}
      </SheetTrigger>
      <SheetContent
        container={portalContainer ?? undefined}
        side="right"
        className="flex w-full max-w-none flex-col bg-[var(--tenant-surface)] p-0 text-[var(--tenant-fg)] data-[side=right]:w-full sm:max-w-sm"
      >
        <SheetHeader className="p-4 pb-3">
          <SheetTitle className="text-base">Filtros</SheetTitle>
        </SheetHeader>

        {/* Panel scrolleable — ocupa el alto disponible entre header y footer. */}
        <div className="flex-1 overflow-y-auto px-4">
          <FiltersPanel {...props} variant="sheet" />
        </div>

        {/* Footer fijo al fondo: acá vive "Limpiar" (lejos de la cruz de cerrar)
            + el botón principal para volver a los resultados. */}
        <div className="flex items-center gap-3 border-t border-[var(--tenant-border)] bg-[var(--tenant-surface)] p-4">
          {f.activeCount > 0 && (
            <button
              type="button"
              onClick={() => {
                f.clear();
                setOpen(false);
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--tenant-border-strong)] px-4 py-2.5 text-sm font-medium text-[var(--tenant-fg)] transition-colors hover:bg-[var(--tenant-surface-hover)]"
            >
              <X className="h-4 w-4" />
              Limpiar
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex flex-1 items-center justify-center rounded-lg bg-[var(--tenant-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
          >
            Ver resultados
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
