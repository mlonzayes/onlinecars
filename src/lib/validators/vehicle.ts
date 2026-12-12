import { z } from "zod";
import { FUEL_TYPES, TRANSMISSION_TYPES, VEHICLE_CONDITIONS, VEHICLE_STATUSES, VEHICLE_TYPES, CURRENCIES } from "../constants";
import { ALL_BODY_TYPES, MAX_DISPLACEMENT_CC, MIN_DISPLACEMENT_CC } from "../vehicle-types";

// Campos SIN defaults. Los defaults van solo en el create: en Zod 4 un
// `.default()` sigue aplicando dentro de `.partial()`, así que un update parcial
// (ej: solo `featured`) pisaba currency, condition y status con sus defaults.
const vehicleFields = {
  title: z.string().min(3, "El título debe tener al menos 3 caracteres").max(200),
  brand: z.string().min(1, "La marca es requerida").max(100),
  model: z.string().min(1, "El modelo es requerido").max(100),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  price: z.number().positive("El precio debe ser mayor a 0"),
  currency: z.enum(CURRENCIES),
  // Precio de costo (compra). Solo admins pueden setearlo — el servicio valida el role.
  costPrice: z.number().positive("El costo debe ser mayor a 0").optional(),
  costCurrency: z.enum(CURRENCIES).optional(),
  // Financiación que se muestra en el sitio. Nullable: mandar null la borra.
  // Los montos los carga el dealer, no se calculan (ver lib/vehicle-financing.ts).
  downPaymentAmount: z.number().positive("El anticipo debe ser mayor a 0").nullable().optional(),
  downPaymentCurrency: z.enum(CURRENCIES).nullable().optional(),
  installmentAmount: z.number().positive("La cuota debe ser mayor a 0").nullable().optional(),
  installmentCurrency: z.enum(CURRENCIES).nullable().optional(),
  installmentCount: z.number().int().min(1).max(120).nullable().optional(),
  financingNote: z.string().trim().max(300).nullable().optional(),
  kilometers: z.number().int().min(0).optional(),
  fuelType: z.enum(FUEL_TYPES).optional(),
  transmission: z.enum(TRANSMISSION_TYPES).optional(),
  // Carrocería (auto) o tipo (moto). Que corresponda al vehicleType lo valida
  // el servicio con vehicleTypeFieldsError (lib/vehicle-types.ts).
  bodyType: z.enum(ALL_BODY_TYPES).optional(),
  color: z.string().max(50).optional(),
  doors: z.number().int().min(2).max(6).optional(),
  engine: z.string().max(50).optional(),
  // Cilindrada en cc. Obligatoria en motos (lo exige el servicio al crear).
  displacementCc: z
    .number()
    .int()
    .min(MIN_DISPLACEMENT_CC, `La cilindrada mínima es ${MIN_DISPLACEMENT_CC} cc`)
    .max(MAX_DISPLACEMENT_CC, `La cilindrada máxima es ${MAX_DISPLACEMENT_CC} cc`)
    .optional(),
  vin: z.string().max(50).optional(),
  motorNumber: z.string().max(50).optional(),
  licensePlate: z.string().max(20).optional(),
  description: z.string().max(2000).optional(),
  condition: z.enum(VEHICLE_CONDITIONS),
  status: z.enum(VEHICLE_STATUSES),
  featured: z.boolean(),
  // Stock ilimitado (0km): al vender no se bloquea ni cambia de status.
  unlimitedStock: z.boolean(),
};

export const vehicleCreateSchema = z.object({
  ...vehicleFields,
  // Solo en el create: el tipo no cambia después (el update no lo acepta).
  vehicleType: z.enum(VEHICLE_TYPES).default("car"),
  currency: vehicleFields.currency.default("ARS"),
  condition: vehicleFields.condition.default("used"),
  status: vehicleFields.status.default("available"),
  featured: vehicleFields.featured.default(false),
  unlimitedStock: vehicleFields.unlimitedStock.default(false),
});

// Solo trae los campos que vinieron en el body: lo que no se manda no se toca.
export const vehicleUpdateSchema = z.object(vehicleFields).partial().extend({
  publishedAt: z.string().datetime().nullable().optional(),
});

export type VehicleCreateInput = z.infer<typeof vehicleCreateSchema>;
export type VehicleUpdateInput = z.infer<typeof vehicleUpdateSchema>;
