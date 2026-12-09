import { prisma } from "../prisma";
import type { SectionType } from "../constants";
import type { HeroConfig } from "./config-types";

/**
 * Valida el auto elegido para el modo "Lanzamiento" del hero.
 * Devuelve el mensaje para el usuario, o null si está todo bien.
 */
export async function validateLaunchVehicle(
  type: SectionType,
  config: unknown,
  dealershipId: string
): Promise<string | null> {
  if (type !== "hero") return null;
  const hero = config as Partial<HeroConfig>;
  if (hero.mode !== "launch" || !hero.launchVehicleId) return null;

  const vehicle = await prisma.vehicle.findFirst({
    where: { id: hero.launchVehicleId, dealershipId },
    select: { publishedAt: true, status: true, _count: { select: { images: true } } },
  });

  if (!vehicle) return "El vehículo elegido no existe.";
  if (!vehicle.publishedAt || vehicle.status !== "available") {
    return "El vehículo tiene que estar publicado y disponible.";
  }
  if (vehicle._count.images === 0) return "El vehículo necesita al menos una foto.";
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
