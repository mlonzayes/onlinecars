import { z } from "zod";
import type { Vehicle } from "@prisma/client";
import {
  CURRENCIES,
  FUEL_TYPES,
  TRANSMISSION_TYPES,
  VEHICLE_CONDITIONS,
  VEHICLE_STATUSES,
  VEHICLE_TYPES,
  type VehicleType,
} from "@/lib/constants";
import {
  ALL_BODY_TYPES,
  MAX_DISPLACEMENT_CC,
  MIN_DISPLACEMENT_CC,
  isVehicleType,
} from "@/lib/vehicle-types";
import type { VehicleFinancing } from "@/lib/vehicle-financing";
import {
  buildFinancingDefaults,
  financingFormFields,
  financingPayload,
} from "./vehicle-financing-fields";

// `price` y `costPrice` vienen serializados como string desde el server porque
// Prisma usa Decimal y Next 15 no permite pasar objetos no-plain a Client Components.
export type SerializedVehicle = Omit<
  Vehicle,
  "price" | "costPrice" | "downPaymentAmount" | "installmentAmount"
> &
  VehicleFinancing & {
    price: string;
    costPrice: string | null;
  };

// Los inputs HTML devuelven strings: "" es "sin cargar" y el resto se pasa a número.
const toNumber = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : Number(v));
const optionalInt = (schema: z.ZodNumber) => z.preprocess(toNumber, schema.int().optional());

// Patentes argentinas, sin espacios ni guiones. Autos: AAA000 o Mercosur AA000AA.
// Motos: 000AAA o Mercosur A000AAA.
const PLATE_PATTERNS: Record<VehicleType, RegExp[]> = {
  car: [/^[A-Z]{3}\d{3}$/, /^[A-Z]{2}\d{3}[A-Z]{2}$/],
  motorcycle: [/^\d{3}[A-Z]{3}$/, /^[A-Z]\d{3}[A-Z]{3}$/],
};
const PLATE_HINTS: Record<VehicleType, string> = {
  car: "Formato inválido. Esperado AAA000 (vieja) o AA000AA (Mercosur).",
  motorcycle: "Formato inválido. Esperado 000AAA (vieja) o A000AAA (Mercosur).",
};

export function normalizePlate(value: string): string {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

function isValidPlate(vehicleType: unknown, value: unknown): boolean {
  if (typeof value !== "string" || value === "") return true;
  const type: VehicleType = vehicleType === "motorcycle" ? "motorcycle" : "car";
  return PLATE_PATTERNS[type].some((re) => re.test(normalizePlate(value)));
}

// Schema interno del form. La validación del server vive en vehicleCreateSchema
// (lib/validators/vehicle.ts) y en las reglas de auto/moto del servicio.
export const vehicleFormSchema = z
  .object({
    vehicleType: z.enum(VEHICLE_TYPES),
    title: z.string().min(3, "Mínimo 3 caracteres").max(200, "Máximo 200"),
    brand: z.string().min(1, "La marca es requerida").max(100),
    model: z.string().min(1, "El modelo es requerido").max(100),
    year: z.preprocess(
      toNumber,
      z
        .number({ message: "Año requerido" })
        .int()
        .min(1900, "Año mínimo: 1900")
        .max(new Date().getFullYear() + 1, "Año futuro inválido")
    ),
    condition: z.enum(VEHICLE_CONDITIONS),
    status: z.enum(VEHICLE_STATUSES),
    unlimitedStock: z.boolean(),
    price: z.preprocess(
      toNumber,
      z.number({ message: "Precio requerido" }).positive("El precio debe ser mayor a 0")
    ),
    currency: z.enum(CURRENCIES),
    // Costo (solo admins): vacío no se manda; si hay número, tiene que ser > 0.
    costPrice: z.preprocess(toNumber, z.number().positive("El costo debe ser mayor a 0").optional()),
    costCurrency: z.union([z.enum(CURRENCIES), z.literal("")]).optional(),
    kilometers: optionalInt(z.number().min(0, "No puede ser negativo")),
    // En los enums opcionales, "" es "no seleccionado" y se manda como undefined.
    fuelType: z.union([z.enum(FUEL_TYPES), z.literal("")]).optional(),
    transmission: z.union([z.enum(TRANSMISSION_TYPES), z.literal("")]).optional(),
    bodyType: z.union([z.enum(ALL_BODY_TYPES), z.literal("")]).optional(),
    color: z.string().max(50).optional(),
    doors: optionalInt(z.number().min(2, "Mínimo 2").max(6, "Máximo 6")),
    engine: z.string().max(50).optional(),
    displacementCc: optionalInt(
      z
        .number()
        .min(MIN_DISPLACEMENT_CC, `Mínimo ${MIN_DISPLACEMENT_CC} cc`)
        .max(MAX_DISPLACEMENT_CC, `Máximo ${MAX_DISPLACEMENT_CC} cc`)
    ),
    licensePlate: z.string().max(20).optional(),
    description: z.string().max(2000).optional(),
    ...financingFormFields,
  })
  // `when: () => true`: por defecto Zod corre los refine recién cuando el resto
  // del objeto es válido, y la cilindrada o la patente aparecían en un segundo
  // intento de guardar. Así se marcan junto con los demás errores.
  .refine((data) => data.vehicleType !== "motorcycle" || data.displacementCc !== undefined, {
    path: ["displacementCc"],
    message: "La cilindrada es requerida",
    when: () => true,
  })
  .refine((data) => isValidPlate(data.vehicleType, data.licensePlate), {
    path: ["licensePlate"],
    // El formato esperado depende de si es auto o moto.
    error: (issue) => {
      const input = issue.input as { vehicleType?: unknown } | undefined;
      return PLATE_HINTS[input?.vehicleType === "motorcycle" ? "motorcycle" : "car"];
    },
    when: () => true,
  });

export type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

type Enum<K extends keyof VehicleFormValues> = VehicleFormValues[K];

export function buildFormDefaults(
  vehicleType: VehicleType,
  vehicle?: SerializedVehicle
): VehicleFormValues {
  const currency = (vehicle?.currency as Enum<"currency">) ?? "ARS";
  return {
    vehicleType: vehicle && isVehicleType(vehicle.vehicleType) ? vehicle.vehicleType : vehicleType,
    title: vehicle?.title ?? "",
    brand: vehicle?.brand ?? "",
    model: vehicle?.model ?? "",
    year: vehicle?.year ?? new Date().getFullYear(),
    condition: (vehicle?.condition as Enum<"condition">) ?? "used",
    status: (vehicle?.status as Enum<"status">) ?? "available",
    unlimitedStock: vehicle?.unlimitedStock ?? false,
    price: vehicle?.price ? Number(vehicle.price) : (undefined as unknown as number),
    currency,
    costPrice: vehicle?.costPrice ? Number(vehicle.costPrice) : undefined,
    costCurrency: (vehicle?.costCurrency as Enum<"costCurrency">) ?? "",
    kilometers: vehicle?.kilometers ?? undefined,
    fuelType: (vehicle?.fuelType as Enum<"fuelType">) ?? "",
    transmission: (vehicle?.transmission as Enum<"transmission">) ?? "",
    bodyType: (vehicle?.bodyType as Enum<"bodyType">) ?? "",
    color: vehicle?.color ?? "",
    doors: vehicle?.doors ?? undefined,
    engine: vehicle?.engine ?? "",
    displacementCc: vehicle?.displacementCc ?? undefined,
    licensePlate: vehicle?.licensePlate ?? "",
    description: vehicle?.description ?? "",
    ...buildFinancingDefaults(vehicle, currency),
  };
}

/**
 * Body para la API. Cada tipo manda solo sus campos: un auto nunca manda
 * cilindrada y una moto nunca manda puertas ni motor (el servicio lo rechaza).
 * `vehicleType` viaja solo al crear: después no se puede cambiar.
 */
export function buildVehiclePayload(
  data: VehicleFormValues,
  options: { isEditing: boolean; canEditCosts: boolean }
): Record<string, unknown> {
  const isMotorcycle = data.vehicleType === "motorcycle";
  const payload: Record<string, unknown> = {
    ...(options.isEditing ? {} : { vehicleType: data.vehicleType }),
    title: data.title,
    brand: data.brand,
    model: data.model,
    year: data.year,
    condition: data.condition,
    status: data.status,
    unlimitedStock: data.unlimitedStock,
    price: data.price,
    currency: data.currency,
    kilometers: data.kilometers,
    fuelType: data.fuelType || undefined,
    transmission: data.transmission || undefined,
    bodyType: data.bodyType || undefined,
    color: data.color || undefined,
    licensePlate: data.licensePlate ? normalizePlate(data.licensePlate) : undefined,
    description: data.description || undefined,
    ...(isMotorcycle
      ? { displacementCc: data.displacementCc }
      : { doors: data.doors, engine: data.engine || undefined }),
    ...financingPayload(data),
  };

  // Costos: solo si el usuario puede editarlos (el servicio igual lo valida).
  if (options.canEditCosts) {
    payload.costPrice = data.costPrice;
    payload.costCurrency = data.costCurrency || undefined;
  }
  return payload;
}
