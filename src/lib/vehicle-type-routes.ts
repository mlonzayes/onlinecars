import type { VehicleType } from "./constants";

// Segmento de URL (en español, como el resto del panel) de cada tipo de vehículo.
export const VEHICLE_TYPE_SLUGS: Record<VehicleType, string> = {
  car: "auto",
  motorcycle: "moto",
};

export function vehicleTypeFromSlug(slug: string): VehicleType | null {
  const entry = Object.entries(VEHICLE_TYPE_SLUGS).find(([, value]) => value === slug);
  return entry ? (entry[0] as VehicleType) : null;
}
