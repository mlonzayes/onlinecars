import { PLAN_LIMITS, type PlanLimits, type PlanType } from "./plans";

// Lo que se le muestra al dealer sobre su plan sale de PLAN_LIMITS, no de una
// lista escrita a mano: así la pantalla de suscripción no puede prometer algo
// distinto de lo que el código habilita.

export const PLAN_LABELS: Record<PlanType, string> = {
  trial: "Prueba gratis",
  base: "Base",
  media: "Media",
  premium: "Premium",
  enterprise: "Enterprise",
};

export function getPlanLabel(plan: string | null | undefined): string {
  return PLAN_LABELS[(plan as PlanType) ?? "base"] ?? PLAN_LABELS.base;
}

function formatCount(n: number): string {
  return n.toLocaleString("es-AR");
}

export function describePlanLimits(limits: PlanLimits): string[] {
  const features: string[] = [];

  features.push(
    limits.maxVehicles === Infinity
      ? "Vehículos publicados ilimitados"
      : `Hasta ${formatCount(limits.maxVehicles)} vehículos publicados`
  );

  if (limits.maxUsers === Infinity) features.push("Usuarios ilimitados");
  else if (limits.maxUsers === 1) features.push("1 usuario (solo el dueño)");
  else features.push(`Hasta ${formatCount(limits.maxUsers)} usuarios`);

  features.push(
    limits.maxImagesPerVehicle === Infinity
      ? "Fotos ilimitadas por vehículo"
      : `Hasta ${formatCount(limits.maxImagesPerVehicle)} fotos por vehículo`
  );

  features.push(`${formatCount(limits.aiChatMonthlyMessages)} mensajes por mes al asistente`);

  if (limits.allowBulkActions) features.push("Acciones masivas en los listados");
  if (limits.allowMLIntegration) features.push("Publicación en Mercado Libre");
  if (limits.allowWhatsappFab) features.push("Botón de WhatsApp en tu sitio");
  if (limits.allowMetaPixel) features.push("Pixel de Meta y API de conversiones");
  if (limits.allowClarity) features.push("Microsoft Clarity en tu sitio");
  if (!limits.showPoweredBy) features.push("Sitio sin la marca de motorflow");

  return features;
}

export function getPlanFeatures(plan: string | null | undefined): string[] {
  const limits = PLAN_LIMITS[(plan as PlanType) ?? "base"] ?? PLAN_LIMITS.base;
  return describePlanLimits(limits);
}
