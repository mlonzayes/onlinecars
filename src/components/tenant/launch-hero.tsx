import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "./social-icons";
import { formatVehiclePrice } from "@/lib/tenant-format";
import { buildLaunchSpecs, launchLabelFor } from "@/lib/launch-hero-format";
import type { TenantHomeBundleVehicle } from "@/lib/tenant";
import type { HeroConfig } from "@/lib/sections/config-types";

interface LaunchHeroProps {
  vehicle: TenantHomeBundleVehicle;
  config: HeroConfig;
  basePath: string;
  whatsapp: string | null;
  // Autos publicados en total, incluido este.
  stockCount: number;
}

// Fotos chicas debajo del precio. Tres alcanzan para invitar a la ficha sin
// convertir la portada en galería.
const THUMB_COUNT = 3;

/**
 * Portada en modo "Lanzamiento": un auto del stock ocupa la primera pantalla y
 * el resto del home (catálogo, carruseles) sigue abajo como siempre.
 *
 * Composición asimétrica a propósito: la foto toma 7 de 12 columnas y el texto
 * queda abajo a la izquierda, como un aviso de concesionaria y no como la
 * portada centrada con buscador que comparten todos los sitios.
 */
export function LaunchHero({ vehicle, config, basePath, whatsapp, stockCount }: LaunchHeroProps) {
  const ordered = [...vehicle.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const [cover, ...rest] = ordered;
  if (!cover) return null;

  const fichaHref = `${basePath}/vehiculo/${vehicle.publicSlug}`;
  const specs = buildLaunchSpecs(vehicle);
  const others = stockCount - 1;
  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Hola, vi el ${vehicle.title} en la web. ¿Sigue disponible?`
      )}`
    : null;

  return (
    <section className="relative isolate -mt-24 bg-[var(--tenant-bg)] lg:grid lg:min-h-[100dvh] lg:grid-cols-12">
      <div className="relative h-[60dvh] min-h-[360px] lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:h-auto">
        <Image
          src={cover.url}
          alt={cover.alt ?? vehicle.title}
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover"
        />
        {/* Oscurece solo la franja del header flotante para que se lea el menú. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent"
        />
      </div>

      <div className="relative px-4 pb-12 pt-8 sm:px-6 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:justify-end lg:px-12 lg:pb-16 lg:pt-32">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--tenant-primary-text)]">
          {launchLabelFor(config, vehicle)}
        </p>

        <h1 className="mt-3 text-3xl font-bold leading-[1.1] text-[var(--tenant-fg)] sm:text-4xl lg:text-5xl">
          {vehicle.title}
        </h1>

        <p className="mt-4 text-sm text-[var(--tenant-fg-muted)] sm:text-base">
          {specs.join(" · ")}
        </p>

        <p data-numeric className="mt-6 text-3xl font-bold text-[var(--tenant-fg)] sm:text-4xl">
          {formatVehiclePrice(vehicle.price, vehicle.currency)}
          <span className="ml-2 text-xs font-medium uppercase tracking-wider text-[var(--tenant-fg-subtle)]">
            {vehicle.currency}
          </span>
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--tenant-radius-sm)] bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Consultar por WhatsApp
            </a>
          )}
          <Link
            href={fichaHref}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--tenant-radius-sm)] border border-[var(--tenant-border-strong)] px-5 py-3 text-sm font-semibold text-[var(--tenant-fg)] transition-colors hover:bg-[var(--tenant-surface-hover)]"
          >
            Ver ficha y fotos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {rest.length > 0 && (
          <Link href={fichaHref} className="mt-8 flex gap-2" aria-label={`Ver las ${ordered.length} fotos`}>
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

        {others > 0 && (
          <Link
            href={`${basePath}/catalogo`}
            className="mt-10 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[var(--tenant-fg-muted)] underline-offset-4 hover:text-[var(--tenant-fg)] hover:underline"
          >
            {others === 1 ? "Ver el otro auto en stock" : `Ver los otros ${others} autos en stock`}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </section>
  );
}
