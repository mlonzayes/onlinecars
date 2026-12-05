import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { MLIntegrationCard } from "@/components/dashboard/settings/ml-integration-card";
import { getCurrentDealership } from "@/lib/auth";
import { getAccountInfo } from "@/lib/mercadolibre/token-store";
import { getPlanLimits } from "@/lib/plans";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MLAccountStatus } from "@/components/dashboard/settings/ml-integration-card";

export default async function PortalesPage() {
  const dealership = await getCurrentDealership();
  if (!dealership) redirect("/sign-in");

  const limits = getPlanLimits(dealership);

  // Plan no permite ML: mostramos upgrade banner en vez del card de conexión.
  // Defense in depth: la UI ya esconde el botón en otras partes y los endpoints
  // del backend bloquean (403). Acá redondeamos la experiencia con un CTA claro.
  if (!limits.allowMLIntegration) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Portales</h1>
          <p className="text-muted-foreground">
            Publicá tu stock en Mercado Libre desde el panel.
          </p>
        </div>

        <Card className="relative overflow-hidden border-[#FFE600]/60">
          <CardHeader>
            <div className="flex items-center gap-3">
              {/* Logo ML — mismo branding que el card de conexión (amarillo #FFE600). */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FFE600] p-1 shadow-sm">
                <Image
                  src="/logo/meli.png"
                  alt="Mercado Libre"
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Mercado Libre
                  <span className="rounded-full bg-[#FFE600] px-2 py-0.5 text-xs font-semibold text-[#333]">
                    Plan Media
                  </span>
                </CardTitle>
                <CardDescription className="mt-1">
                  Disponible desde el plan Media.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFE600]" />
                Publicás cada vehículo con un clic desde su ficha.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFE600]" />
                Pausás, reactivás o cerrás la publicación desde la ficha del vehículo.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFE600]" />
                Las preguntas de Mercado Libre entran como consultas.
              </li>
            </ul>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/dashboard/configuracion?tab=suscripcion"
                className="inline-flex items-center justify-center rounded-lg bg-[#FFE600] px-4 py-2 text-sm font-semibold text-[#333] transition-colors hover:bg-[#f0d800]"
              >
                Ver planes
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
              >
                Volver al inicio
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const account = await getAccountInfo(dealership.id);

  const initialStatus: MLAccountStatus = account
    ? {
        connected: true,
        nickname: account.nickname ?? undefined,
        mlUserId: account.mlUserId,
        connectedAt: account.createdAt.toISOString(),
        tokenExpiresSoon:
          account.expiresAt.getTime() - Date.now() < 24 * 60 * 60 * 1000,
      }
    : { connected: false };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Portales</h1>
        <p className="text-muted-foreground">
          Publicá tu stock en Mercado Libre desde el panel.
        </p>
      </div>

      <div className="space-y-4">
        <MLIntegrationCard initialStatus={initialStatus} />
      </div>
    </div>
  );
}
