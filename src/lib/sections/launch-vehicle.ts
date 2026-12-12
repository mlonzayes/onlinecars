import { prisma } from "../prisma";
import type { SectionType } from "../constants";
import type { HeroConfig } from "./config-types";

/**
 * Valida los autos elegidos para el modo "Lanzamiento" del hero.
 * Devuelve el mensaje para el usuario, o null si está todo bien.
 */
export async function validateLaunchVehicle(
  type: SectionType,
  config: unknown,
  dealershipId: string
): Promise<string | null> {
  if (type !== "hero") return null;
  const hero = config as Partial<HeroConfig>;
  const ids = hero.launchVehicleIds ?? [];
  if (hero.mode !== "launch" || ids.length === 0) return null;

  const vehicles = await prisma.vehicle.findMany({
    where: { id: { in: ids }, dealershipId },
    select: {
      title: true,
      publishedAt: true,
      status: true,
      _count: { select: { images: true } },
    },
  });

  if (vehicles.length !== ids.length) return "Uno de los vehículos elegidos no existe.";
  for (const v of vehicles) {
    if (!v.publishedAt || v.status !== "available") {
      return `${v.title} tiene que estar publicado y disponible.`;
    }
    if (v._count.images === 0) return `${v.title} necesita al menos una foto.`;
  }
  return null;
}

export interface LaunchCandidate {
  id: string;
  title: string;
  year: number;
}

/** Autos que se pueden elegir para la portada: publicados, disponibles y con foto. */
export async function getLaunchCandidates(dealershipId: string): Promise<LaunchCandidate[]> {
  return prisma.vehicle.findMany({
    where: {
      dealershipId,
      publishedAt: { not: null },
      status: "available",
      images: { some: {} },
    },
    select: { id: true, title: true, year: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}
