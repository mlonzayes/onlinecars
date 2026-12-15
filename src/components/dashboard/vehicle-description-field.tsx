"use client";

import { useWatch } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { VehicleType } from "@/lib/constants";
import { FieldError, type VehicleFieldsProps } from "./vehicle-form-field";

const MAX_LENGTH = 2000;

const PLACEHOLDERS: Record<VehicleType, string> = {
  car: "Describí el vehículo: equipamiento, estado, extras...",
  motorcycle: "Describí la moto: estado, services, accesorios...",
};

/** Descripción pública con contador de caracteres. */
export function VehicleDescriptionField({
  register,
  control,
  errors,
  disabled,
  vehicleType,
}: VehicleFieldsProps & { vehicleType: VehicleType }) {
  const description = useWatch({ control, name: "description" }) ?? "";
  return (
    <div className="space-y-1.5">
      <Label htmlFor="description">Descripción</Label>
      <Textarea
        id="description"
        placeholder={PLACEHOLDERS[vehicleType]}
        rows={8}
        maxLength={MAX_LENGTH}
        disabled={disabled}
        aria-invalid={!!errors.description}
        {...register("description")}
      />
      <FieldError message={errors.description?.message} />
      <p className="text-xs text-muted-foreground text-right">
        {description.length}/{MAX_LENGTH}
      </p>
    </div>
  );
}
