import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { LaunchCard } from "./launch-card";
import { launchTitleFor } from "@/lib/launch-hero-format";
import type { TenantHomeBundleVehicle } from "@/lib/tenant";
import type { HeroConfig } from "@/lib/sections/config-types";

interface LaunchHeroProps {
  vehicles: TenantHomeBundleVehicle[];
  config: HeroConfig;
  basePath: string;
  whatsapp: string | null;
  // Autos publicados en total, incluidos los destacados.
  stockCount: number;
}

// Las cards se frenan debajo del header flotante, cada una un escalón más abajo:
// esa franja es la "pestaña" que deja asomar a los autos de atrás, como carpetas.
const STACK_TOP_REM = 4.75;
const STACK_STEP_PX = 12;
// Alto de cada card: casi una pantalla, con techo para que la foto no se estire
// en monitores altos. En mobile deja libre abajo el botón flotante de WhatsApp,
// que si no tapa "Ver ficha". --launch-top es el top sticky de cada card.
const CARD_HEIGHT =
  "h-[min(calc(100svh-var(--launch-top)-6rem),640px)] lg:h-[min(calc(100svh-var(--launch-top)-1rem),640px)]";
const CARD_BODY =
  "h-full overflow-hidden rounded-[var(--tenant-radius)] border border-[var(--tenant-border)] bg-[var(--tenant-bg)]";

/**
 * Autos destacados (modo "Lanzamiento" de la portada), en una sección propia
 * justo debajo del buscador. Con varios, al scrollear cada card sube y tapa a la
 * anterior, que se achica y queda asomando arriba (ver .launch-stack-card en
 * globals.css). Es CSS puro: sin JS, y donde no hay soporte se apilan sin achicarse.
 */
export function LaunchHero({ vehicles, config, basePath, whatsapp, stockCount }: LaunchHeroProps) {
  const title = launchTitleFor(config, vehicles);
  const timelineName = (i: number) => `--launch-card-${i}`;
  const lastTop = `calc(${STACK_TOP_REM}rem + ${(vehicles.length - 1) * STACK_STEP_PX}px)`;
  const scope = { "--launch-scope": vehicles.map((_, i) => timelineName(i)).join(", ") };

  return (
    <section
      aria-labelledby="launch-title"
      className="bg-[var(--tenant-bg)] px-3 pb-10 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-14"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex items-baseline justify-between gap-4 px-1 lg:mb-6">
          <h2 id="launch-title" className="text-xl font-bold text-[var(--tenant-fg)] sm:text-2xl lg:text-3xl">
            {title}
          </h2>
          {stockCount > vehicles.length && (
            <Link
              href={`${basePath}/catalogo`}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--tenant-primary-text)] underline-offset-4 hover:underline"
            >
              Ver los {stockCount}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {vehicles.length === 1 ? (
          <div
            style={{ "--launch-top": `${STACK_TOP_REM}rem` } as CSSProperties}
            className={CARD_HEIGHT}
          >
            <div className={CARD_BODY}>
              <LaunchCard vehicle={vehicles[0]} basePath={basePath} whatsapp={whatsapp} />
            </div>
          </div>
        ) : (
          <div className="launch-stack space-y-4" style={scope as CSSProperties}>
            {vehicles.map((vehicle, i) => {
              // Todas miden como la última (la que se frena más abajo): así la
              // foto queda igual en todas aunque el alto dependa de la pantalla.
              const top = `calc(${STACK_TOP_REM}rem + ${i * STACK_STEP_PX}px)`;
              return (
                <article
                  key={vehicle.id}
                  aria-label={`${vehicle.title} (${i + 1} de ${vehicles.length})`}
                  className={`launch-stack-card sticky ${CARD_HEIGHT}`}
                  style={
                    {
                      top,
                      "--launch-top": lastTop,
                      zIndex: i + 1,
                      "--launch-self": timelineName(i),
                      "--launch-next": timelineName(i + 1),
                    } as CSSProperties
                  }
                >
                  <div className={`launch-stack-card__body ${CARD_BODY} shadow-[0_-10px_28px_-18px_rgba(0,0,0,0.5)]`}>
                    <LaunchCard vehicle={vehicle} basePath={basePath} whatsapp={whatsapp} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
