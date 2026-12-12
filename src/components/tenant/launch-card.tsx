import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "./social-icons";
import { FinancingHighlight } from "./financing-highlight";
import { formatVehiclePrice } from "@/lib/tenant-format";
import { buildLaunchSpecs, launchWhatsappUrl } from "@/lib/launch-hero-format";
import { cn } from "@/lib/utils";
import type { TenantHomeBundleVehicle } from "@/lib/tenant";

interface LaunchCardProps {
  vehicle: TenantHomeBundleVehicle;
  label: string;
  basePath: string;
  whatsapp: string | null;
  // El primer auto de la portada es el h1 de la página y carga con prioridad.
  isFirst: boolean;
  // En la pila la card mide una pantalla fija: se compacta en mobile.
  stacked: boolean;
  // Link "Ver los otros N autos": va solo en la última card.
  othersCount: number;
}

// Fotos chicas debajo del precio. Tres alcanzan para invitar a la ficha sin
// convertir la portada en galería.
const THUMB_COUNT = 3;

/**
 * Un auto a pantalla completa. Composición asimétrica a propósito: la foto toma
 * 7 de 12 columnas y el texto queda abajo a la izquierda, como un aviso de
 * concesionaria y no como la portada centrada con buscador.
 */
export function LaunchCard({
  vehicle,
  label,
  basePath,
  whatsapp,
  isFirst,
  stacked,
  othersCount,
}: LaunchCardProps) {
  const ordered = [...vehicle.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const [cover, ...rest] = ordered;
  if (!cover) return null;

  const fichaHref = `${basePath}/vehiculo/${vehicle.publicSlug}`;
  const whatsappUrl = launchWhatsappUrl(whatsapp, vehicle.title);
  const Heading = isFirst ? "h1" : "h2";

  return (
    <div className="flex h-full flex-col lg:grid lg:grid-cols-12">
      <div
        className={cn(
          "relative shrink-0 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:h-auto",
          stacked ? "h-[40%]" : "h-[60dvh] min-h-[360px]"
        )}
      >
        <Image
          src={cover.url}
          alt={cover.alt ?? vehicle.title}
          fill
          priority={isFirst}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover"
        />
        {/* Oscurece solo la franja del header flotante para que se lea el menú. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent"
        />
      </div>

      <div
        className={cn(
          "relative flex-1 px-4 sm:px-6 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:justify-end lg:px-12 lg:pb-16 lg:pt-32",
          stacked ? "pb-6 pt-5" : "pb-12 pt-8"
        )}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--tenant-primary-text)]">
          {label}
        </p>

        <Heading
          className={cn(
            "mt-2 font-bold leading-[1.1] text-[var(--tenant-fg)] sm:text-4xl lg:mt-3 lg:text-5xl",
            stacked ? "line-clamp-2 text-2xl lg:line-clamp-none" : "text-3xl"
          )}
        >
          {vehicle.title}
        </Heading>

        <p className="mt-2 text-sm text-[var(--tenant-fg-muted)] sm:text-base lg:mt-4">
          {buildLaunchSpecs(vehicle).join(" · ")}
        </p>

        <p
          data-numeric
          className={cn(
            "font-bold text-[var(--tenant-fg)] sm:text-4xl lg:mt-6",
            stacked ? "mt-3 text-2xl" : "mt-6 text-3xl"
          )}
        >
          {formatVehiclePrice(vehicle.price, vehicle.currency)}
          <span className="ml-2 text-xs font-medium uppercase tracking-wider text-[var(--tenant-fg-subtle)]">
            {vehicle.currency}
          </span>
        </p>

        <FinancingHighlight
          financing={vehicle.financing}
          currency={vehicle.currency}
          className={stacked ? "mt-2" : "mt-3"}
        />

        <div
          className={cn(
            "flex gap-3 lg:mt-8",
            stacked ? "mt-4 grid grid-cols-2 sm:flex" : "mt-8 flex-col sm:flex-row"
          )}
        >
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--tenant-radius-sm)] bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {stacked ? "WhatsApp" : "Consultar por WhatsApp"}
            </a>
          )}
          <Link
            href={fichaHref}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--tenant-radius-sm)] border border-[var(--tenant-border-strong)] px-5 py-3 text-sm font-semibold text-[var(--tenant-fg)] transition-colors hover:bg-[var(--tenant-surface-hover)]"
          >
            {stacked ? "Ver ficha" : "Ver ficha y fotos"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {rest.length > 0 && (
          <Link
            href={fichaHref}
            className={cn("mt-8 gap-2", stacked ? "hidden lg:flex" : "flex")}
            aria-label={`Ver las ${ordered.length} fotos`}
          >
            {rest.slice(0, THUMB_COUNT).map((img) => (
              <span
                key={img.id}
                className="relative h-14 w-20 overflow-hidden rounded-[var(--tenant-radius-sm)] bg-[var(--tenant-surface)]"
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </span>
            ))}
            {rest.length > THUMB_COUNT && (
              <span className="flex h-14 w-20 items-center justify-center rounded-[var(--tenant-radius-sm)] border border-[var(--tenant-border)] text-xs font-medium text-[var(--tenant-fg-muted)]">
                +{rest.length - THUMB_COUNT}
              </span>
            )}
          </Link>
        )}

        {othersCount > 0 && (
          <Link
            href={`${basePath}/catalogo`}
            className={cn(
              "inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[var(--tenant-fg-muted)] underline-offset-4 hover:text-[var(--tenant-fg)] hover:underline lg:mt-10",
              stacked ? "mt-4" : "mt-10"
            )}
          >
            {othersCount === 1 ? "Ver el otro auto en stock" : `Ver los otros ${othersCount} autos en stock`}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
