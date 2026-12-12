import type { CSSProperties } from "react";
import { LaunchCard } from "./launch-card";
import { launchLabelFor } from "@/lib/launch-hero-format";
import type { TenantHomeBundleVehicle } from "@/lib/tenant";
import type { HeroConfig } from "@/lib/sections/config-types";

interface LaunchHeroProps {
  vehicles: TenantHomeBundleVehicle[];
  config: HeroConfig;
  basePath: string;
  whatsapp: string | null;
  // Autos publicados en total, incluidos los de la portada.
  stockCount: number;
}

// Cada card de la pila se frena un poco más abajo que la anterior: esa franja
// es la "pestaña" que deja asomar a los autos de atrás, como carpetas.
const HEADER_CLEARANCE_REM = 5;
const STACK_STEP_PX = 14;

/**
 * Portada en modo "Lanzamiento". Con un auto, ocupa la primera pantalla. Con
 * varios, cada uno ocupa una pantalla y al scrollear el siguiente sube y tapa
 * al anterior, que se achica y queda asomando arriba (ver .launch-stack-card en
 * globals.css). Es CSS puro (sticky + animación atada al scroll): sin JS, la
 * página sigue siendo estática y donde no hay soporte se apilan sin achicarse.
 */
export function LaunchHero({ vehicles, config, basePath, whatsapp, stockCount }: LaunchHeroProps) {
  const others = stockCount - vehicles.length;

  if (vehicles.length === 1) {
    const vehicle = vehicles[0];
    return (
      <section className="relative isolate -mt-24 bg-[var(--tenant-bg)] lg:[&>div]:min-h-[100dvh]">
        <LaunchCard
          vehicle={vehicle}
          label={launchLabelFor(config, vehicle)}
          basePath={basePath}
          whatsapp={whatsapp}
          isFirst
          stacked={false}
          othersCount={others}
        />
      </section>
    );
  }

  const timelineName = (i: number) => `--launch-card-${i}`;
  const scope = { "--launch-scope": vehicles.map((_, i) => timelineName(i)).join(", ") };

  return (
    <section
      aria-label="Autos destacados"
      className="launch-stack relative isolate -mt-24"
      style={scope as CSSProperties}
    >
      {vehicles.map((vehicle, i) => {
        // La primera queda pegada arriba (debajo del header flotante); el resto
        // se frena debajo del header, cada una un escalón más abajo.
        const top =
          i === 0 ? "0px" : `calc(${HEADER_CLEARANCE_REM}rem + ${(i - 1) * STACK_STEP_PX}px)`;
        return (
          <article
            key={vehicle.id}
            aria-label={`${vehicle.title} (${i + 1} de ${vehicles.length})`}
            className="launch-stack-card group sticky"
            style={
              {
                top,
                height: `calc(100svh - ${top})`,
                zIndex: i + 1,
                "--launch-self": timelineName(i),
                "--launch-next": timelineName(i + 1),
              } as CSSProperties
            }
          >
            {/* El fondo va en el body y no en el article: al achicarse deja ver la
                card de atrás, no un marco del color de la página. */}
            <div className="launch-stack-card__body h-full overflow-hidden bg-[var(--tenant-bg)] shadow-[0_-12px_32px_-16px_rgba(0,0,0,0.45)] group-first:shadow-none">
              <LaunchCard
                vehicle={vehicle}
                label={launchLabelFor(config, vehicle)}
                basePath={basePath}
                whatsapp={whatsapp}
                isFirst={i === 0}
                stacked
                othersCount={i === vehicles.length - 1 ? others : 0}
              />
            </div>
          </article>
        );
      })}
    </section>
  );
}
