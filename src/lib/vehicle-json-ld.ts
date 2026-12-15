import { bodyTypeLabel, isMotorcycle } from "./vehicle-types";

interface VehicleKindInput {
  vehicleType: string;
  bodyType: string | null;
  displacementCc: number | null;
}

/**
 * Parte del JSON-LD de la ficha que depende de si es auto o moto: el `@type`
 * (Google espera `Motorcycle` para una moto, no `Car`), la carrocería y la
 * cilindrada (en cm³: unitCode CMQ de UN/CEFACT).
 */
export function vehicleKindJsonLd(vehicle: VehicleKindInput): Record<string, unknown> {
  return {
    "@type": isMotorcycle(vehicle) ? "Motorcycle" : "Car",
    ...(vehicle.bodyType ? { bodyType: bodyTypeLabel(vehicle.bodyType) } : {}),
    ...(vehicle.displacementCc != null
      ? {
          vehicleEngine: {
            "@type": "EngineSpecification",
            engineDisplacement: {
              "@type": "QuantitativeValue",
              value: vehicle.displacementCc,
              unitCode: "CMQ",
            },
          },
        }
      : {}),
  };
}
