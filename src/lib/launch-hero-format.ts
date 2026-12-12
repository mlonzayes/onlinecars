import { capitalize, formatVehicleKm } from "./tenant-format";
import { FUEL_TYPE_LABELS, TRANSMISSION_TYPE_LABELS, type FuelType, type TransmissionType } from "./constants";
import type { HeroConfig } from "./sections/config-types";
import type { TenantHomeBundleVehicle } from "./tenant";

/** Título de la sección de autos destacados debajo de la portada. */
export function launchTitleFor(config: HeroConfig, vehicles: TenantHomeBundleVehicle[]): string {
  const custom = config.launchLabel?.trim();
  if (custom) return custom;
  return vehicles.every((v) => v.condition === "new") ? "0 km recién llegados" : "Recién ingresados";
}

/** Datos de una línea: año, km (solo usados), combustible y caja. */
export function buildLaunchSpecs(vehicle: TenantHomeBundleVehicle): string[] {
  const specs = [String(vehicle.year)];
  if (vehicle.condition !== "new") specs.push(formatVehicleKm(vehicle.kilometers));
  if (vehicle.fuelType) {
    specs.push(FUEL_TYPE_LABELS[vehicle.fuelType as FuelType] ?? capitalize(vehicle.fuelType));
  }
  if (vehicle.transmission) {
    specs.push(
      TRANSMISSION_TYPE_LABELS[vehicle.transmission as TransmissionType] ??
        capitalize(vehicle.transmission)
    );
  }
  return specs;
}

/** WhatsApp del dealer con el mensaje que nombra el auto, o null si no cargó número. */
export function launchWhatsappUrl(whatsapp: string | null, title: string): string | null {
  if (!whatsapp) return null;
  const text = `Hola, vi el ${title} en la web. ¿Sigue disponible?`;
  return `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
