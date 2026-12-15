import {
  MOTORCYCLE_BODY_TYPES,
  MOTORCYCLE_BODY_TYPE_LABELS,
  VEHICLE_BODY_TYPES,
  VEHICLE_BODY_TYPE_LABELS,
  VEHICLE_TYPES,
  type VehicleType,
} from "./constants";

// Reglas de autos vs motos. Viven acá (y no en el schema de Zod) porque el MCP
// extiende el schema base y en Zod 4 un objeto con refinements no se puede
// extender. Las aplica el servicio, así que valen para todos los canales.

/** Todos los valores aceptados en `bodyType`: carrocerías de auto + tipos de moto. */
export const ALL_BODY_TYPES = [...VEHICLE_BODY_TYPES, ...MOTORCYCLE_BODY_TYPES] as const;
export type AnyBodyType = (typeof ALL_BODY_TYPES)[number];

const ALL_BODY_TYPE_LABELS: Record<AnyBodyType, string> = {
  ...VEHICLE_BODY_TYPE_LABELS,
  ...MOTORCYCLE_BODY_TYPE_LABELS,
};

export const MIN_DISPLACEMENT_CC = 49;
export const MAX_DISPLACEMENT_CC = 2500;

export function isVehicleType(value: unknown): value is VehicleType {
  return typeof value === "string" && (VEHICLE_TYPES as readonly string[]).includes(value);
}

export function isMotorcycle(vehicle: { vehicleType: string }): boolean {
  return vehicle.vehicleType === "motorcycle";
}

/** Carrocerías (auto) o tipos (moto) que corresponden a cada tipo de vehículo. */
export function bodyTypesFor(type: VehicleType): readonly AnyBodyType[] {
  return type === "motorcycle" ? MOTORCYCLE_BODY_TYPES : VEHICLE_BODY_TYPES;
}

/** Label para mostrar. Cae al valor crudo si no se reconoce (datos viejos). */
export function bodyTypeLabel(value: string): string {
  return ALL_BODY_TYPE_LABELS[value as AnyBodyType] ?? value;
}

/** Ej: "150 cc". */
export function formatDisplacement(cc: number): string {
  return `${cc.toLocaleString("es-AR")} cc`;
}

interface VehicleTypeFields {
  bodyType?: string | null;
  doors?: number | null;
  engine?: string | null;
  displacementCc?: number | null;
}

/**
 * Devuelve el error (en español, mostrable) si algún campo no corresponde al
 * tipo de vehículo, o null si está todo bien. Solo mira los campos presentes:
 * en un update parcial, lo que no viene no se valida.
 */
export function vehicleTypeFieldsError(type: VehicleType, fields: VehicleTypeFields): string | null {
  if (fields.bodyType != null && !bodyTypesFor(type).includes(fields.bodyType as AnyBodyType)) {
    return type === "motorcycle"
      ? "El tipo de moto no es válido."
      : "La carrocería no es válida para un auto.";
  }
  if (type === "motorcycle") {
    if (fields.doors != null) return "Las motos no llevan cantidad de puertas.";
    if (fields.engine != null) return "En las motos el motor se carga como cilindrada (cc).";
  } else if (fields.displacementCc != null) {
    return "La cilindrada en cc es solo para motos. En autos cargá el motor (ej: 2.0L).";
  }
  return null;
}
