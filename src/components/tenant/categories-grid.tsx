import Link from "next/link";
import { Car, Motorbike, Truck } from "lucide-react";
import { VEHICLE_BODY_TYPES, type VehicleBodyType } from "@/lib/constants";
import { ALL_BODY_TYPES, bodyTypeLabel } from "@/lib/vehicle-types";

interface CategoriesGridProps {
  basePath: string;
  // Carrocerías con stock publicado. Las demás no se ofrecen: un link que
  // termina en "0 vehículos" es peor que no tenerlo.
  bodyTypes: string[];
}

// Mapeo de body type a ícono lucide. Lucide no tiene íconos específicos por carrocería,
// así que usamos Car como genérico y Truck para variantes utilitarias. En Fase 5 (polish)
// se pueden reemplazar por SVGs custom o ilustraciones.
const CATEGORY_ICONS: Record<VehicleBodyType, React.ComponentType<{ className?: string }>> = {
  suv: Car,
  sedan: Car,
  hatchback: Car,
  coupe: Car,
  pickup: Truck,
  minivan: Truck,
  convertible: Car,
};

// Los tipos de moto no tienen ícono propio: todos usan Motorbike.
function categoryIcon(type: string): React.ComponentType<{ className?: string }> {
  return (VEHICLE_BODY_TYPES as readonly string[]).includes(type)
    ? CATEGORY_ICONS[type as VehicleBodyType]
    : Motorbike;
}

export function CategoriesGrid({ basePath, bodyTypes }: CategoriesGridProps) {
  // Autos primero y motos después, en el orden de las constantes.
  const available = ALL_BODY_TYPES.filter((type) => bodyTypes.includes(type));
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] sm:gap-4">
      {available.map((type) => {
        const Icon = categoryIcon(type);
        return (
          <Link
            key={type}
            href={`${basePath}/catalogo?bodyType=${type}`}
            className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--tenant-border)] bg-[var(--tenant-surface)] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--tenant-primary)] hover:shadow-lg hover:ring-1 hover:ring-[var(--tenant-primary)]/20"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tenant-surface-hover)] text-[var(--tenant-fg-muted)] transition-colors group-hover:bg-[var(--tenant-primary)] group-hover:text-white">
              <Icon className="h-6 w-6" />
            </div>
            <span className="text-sm font-semibold text-[var(--tenant-fg)] group-hover:text-[var(--tenant-primary-text)]">
              {bodyTypeLabel(type)}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
