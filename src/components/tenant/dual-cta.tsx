import Link from "next/link";
import { ArrowUpRight, Search, Tag } from "lucide-react";

interface DualCTAProps {
  basePath: string;
  // Autos publicados en total (no el recorte del home).
  stockCount: number;
}

// Doble CTA: comprar (catálogo) o vender (form de cotización).
// El texto describe lo que hay del otro lado del link, sin promesas que el
// concesionario no hizo ("precio justo", "proceso simple").
export function DualCTA({ basePath, stockCount }: DualCTAProps) {
  return (
    <div className="grid gap-5 sm:gap-6 md:grid-cols-2">
      {/* Comprar */}
      <div className="group relative overflow-hidden rounded-3xl bg-[var(--tenant-bg)] p-8 sm:p-10">
        <div className="relative z-10 max-w-md">
          <h3 className="text-2xl font-bold leading-tight text-[var(--tenant-fg)] sm:text-3xl">
            {stockCount === 1 ? "1 auto publicado" : `${stockCount} autos publicados`}
          </h3>
          <p className="mt-3 text-sm text-[var(--tenant-fg-muted)] sm:text-base">
            Filtrá el stock por marca, carrocería o precio.
          </p>
          <Link
            href={`${basePath}/catalogo`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--tenant-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Ver catálogo
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <Search
          className="pointer-events-none absolute -right-6 -bottom-6 h-44 w-44 text-[var(--tenant-primary-text)] opacity-10 sm:h-52 sm:w-52"
          strokeWidth={1.5}
        />
      </div>

      {/* Vender */}
      <div className="group relative overflow-hidden rounded-3xl bg-slate-900 p-8 sm:p-10">
        <div className="relative z-10 max-w-md">
          <h3 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
            ¿Querés vender tu auto?
          </h3>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            Cargá marca, modelo, año y kilómetros, y te contactamos con una propuesta.
          </p>
          <Link
            href={`${basePath}/cotizar`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--tenant-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--tenant-fg)] shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Cotizar mi auto
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <Tag
          className="pointer-events-none absolute -right-6 -bottom-6 h-44 w-44 text-white opacity-10 sm:h-52 sm:w-52"
          strokeWidth={1.5}
        />
      </div>
    </div>
  );
}
