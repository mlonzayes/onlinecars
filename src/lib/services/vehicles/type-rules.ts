import { logger } from "@/lib/logger";
import { isVehicleType, vehicleTypeFieldsError } from "@/lib/vehicle-types";
import { logMeta, type ServiceContext } from "../context";
import { ServiceError } from "../service-error";

interface TypedFields {
  bodyType?: string | null;
  doors?: number | null;
  engine?: string | null;
  displacementCc?: number | null;
}

/** Tira `invalid_input` si algún campo no corresponde a auto o moto. */
export function assertVehicleTypeFields(
  ctx: ServiceContext,
  vehicleType: string,
  fields: TypedFields,
  event: string
): void {
  // Un valor desconocido en la DB se trata como auto, que es el default.
  const type = isVehicleType(vehicleType) ? vehicleType : "car";
  const message = vehicleTypeFieldsError(type, fields);
  if (!message) return;

  logger.warn(ctx.requestId, `${event}.vehicle_type_mismatch`, logMeta(ctx, { vehicleType: type }));
  throw new ServiceError("invalid_input", message);
}
