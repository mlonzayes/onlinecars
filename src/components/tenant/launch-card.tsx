import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "./social-icons";
import { FinancingHighlight } from "./financing-highlight";
import { formatVehiclePrice } from "@/lib/tenant-format";
import { buildLaunchSpecs, launchWhatsappUrl } from "@/lib/launch-hero-format";
import type { TenantHomeBundleVehicle } from "@/lib/tenant";

interface LaunchCardProps {
  vehicle: TenantHomeBundleVehicle;
  basePath: string;
  whatsapp: string | null;
}

/**
 * Un auto destacado. En mobile la foto toma todo el alto que sobra y abajo va lo
 * mínimo para decidir: nombre, año y km, precio, cuota y los dos botones. El
 * resto (combustible, caja, galería) está en la ficha. En desktop la foto pasa a
 * la derecha y el texto queda abajo a la izquierda.
 */
export function LaunchCard({ vehicle, basePath, whatsapp }: LaunchCardProps) {
  const cover = [...vehicle.images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))[0];

  const fichaHref = `${basePath}/vehiculo/${vehicle.publicSlug}`;
  const whatsappUrl = launchWhatsappUrl(whatsapp, vehicle.title);

  return (
    <div className="flex h-full flex-col lg:grid lg:grid-cols-12">
      <Link
        href={fichaHref}
        tabIndex={-1}
        aria-hidden
        className="relative block min-h-0 flex-1 bg-[var(--tenant-surface)] lg:col-span-7 lg:col-start-6 lg:row-start-1"
      >
        {/* Sin foto queda el espacio vacío: nunca se pone la de otro auto. */}
        {cover && (
          <Image
            src={cover.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        )}
      </Link>

      {/* Alto fijo en mobile/tablet: con o sin cuota, con nombre de una o dos
          líneas, la foto de todas las cards de la pila mide lo mismo. */}
      <div className="flex h-60 shrink-0 flex-col justify-end gap-3 p-4 sm:h-64 sm:p-6 lg:col-span-5 lg:h-auto lg:col-start-1 lg:row-start-1 lg:gap-5 lg:p-10">
        <div>
          <h3 className="line-clamp-2 text-xl font-bold leading-tight text-[var(--tenant-fg)] sm:text-2xl lg:text-4xl">
            {vehicle.title}
          </h3>
          <p className="mt-1 text-sm text-[var(--tenant-fg-muted)]">
            {buildLaunchSpecs(vehicle).slice(0, 2).join(" · ")}
          </p>
        </div>

        <div>
          <p data-numeric className="text-2xl font-bold text-[var(--tenant-fg)] lg:text-4xl">
            {formatVehiclePrice(vehicle.price, vehicle.currency)}
            <span className="ml-1.5 text-xs font-medium uppercase tracking-wider text-[var(--tenant-fg-subtle)]">
              {vehicle.currency}
            </span>
          </p>
          <FinancingHighlight
            financing={vehicle.financing}
            currency={vehicle.currency}
            compact
            className="mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--tenant-radius-sm)] bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          )}
          <Link
            href={fichaHref}
            className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--tenant-radius-sm)] border border-[var(--tenant-border-strong)] px-4 py-2.5 text-sm font-semibold text-[var(--tenant-fg)] transition-colors hover:bg-[var(--tenant-surface-hover)] ${whatsappUrl ? "" : "col-span-2"}`}
          >
            Ver ficha
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
