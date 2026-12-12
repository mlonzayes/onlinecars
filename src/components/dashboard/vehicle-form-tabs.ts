import type { FieldErrors } from "react-hook-form";
import type { VehicleFormValues } from "./vehicle-form-schema";

export const VEHICLE_FORM_TABS = ["basico", "precio", "descripcion", "imagenes"] as const;
export type VehicleFormTab = (typeof VEHICLE_FORM_TABS)[number];

export const VEHICLE_FORM_TAB_LABELS: Record<VehicleFormTab, string> = {
  basico: "Información básica",
  precio: "Precio y detalles",
  descripcion: "Descripción",
  imagenes: "Imágenes",
};

export function isVehicleFormTab(value: string | null): value is VehicleFormTab {
  return value !== null && (VEHICLE_FORM_TABS as readonly string[]).includes(value);
}

type FieldName = keyof VehicleFormValues;

// Campos de cada solapa en el orden en que aparecen: el primero con error es
// el que recibe el foco. Lo que no está acá vive en "precio y detalles".
const TAB_FIELDS: Partial<Record<VehicleFormTab, FieldName[]>> = {
  basico: ["title", "brand", "model", "year", "condition", "unlimitedStock", "status", "licensePlate"],
  descripcion: ["description"],
};

function tabOf(field: FieldName): VehicleFormTab {
  if (TAB_FIELDS.basico?.includes(field)) return "basico";
  if (TAB_FIELDS.descripcion?.includes(field)) return "descripcion";
  return "precio";
}

/** Solapas que tienen al menos un campo con error. */
export function tabsWithErrors(errors: FieldErrors<VehicleFormValues>): Set<VehicleFormTab> {
  return new Set((Object.keys(errors) as FieldName[]).map(tabOf));
}

/**
 * Primera solapa (en el orden de las solapas) con errores y su primer campo
 * con error, para llevar al usuario ahí cuando el guardado no pasa la validación.
 */
export function firstErrorLocation(
  errors: FieldErrors<VehicleFormValues>
): { tab: VehicleFormTab; field: FieldName; count: number } | null {
  const fields = Object.keys(errors) as FieldName[];
  for (const tab of VEHICLE_FORM_TABS) {
    const inTab = fields.filter((f) => tabOf(f) === tab);
    if (inTab.length === 0) continue;
    // En "básico" y "descripción" respetamos el orden visual; en "precio" el
    // orden de las claves de errors ya sigue el del schema.
    const ordered = TAB_FIELDS[tab]?.filter((f) => inTab.includes(f)) ?? inTab;
    return { tab, field: ordered[0] ?? inTab[0], count: inTab.length };
  }
  return null;
}
