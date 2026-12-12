"use client";

import {
  FUEL_TYPES,
  FUEL_TYPE_LABELS,
  MOTORCYCLE_BODY_TYPES,
  MOTORCYCLE_BODY_TYPE_LABELS,
  TRANSMISSION_TYPES,
  TRANSMISSION_TYPE_LABELS,
  VEHICLE_BODY_TYPES,
  VEHICLE_BODY_TYPE_LABELS,
  type VehicleType,
} from "@/lib/constants";
import { MAX_DISPLACEMENT_CC, MIN_DISPLACEMENT_CC } from "@/lib/vehicle-types";
import { VehicleEnumSelect, VehicleTextField, type VehicleFieldsProps } from "./vehicle-form-field";

interface VehicleSpecsFieldsProps extends VehicleFieldsProps {
  vehicleType: VehicleType;
}

/**
 * Ficha técnica. Lo común (km, combustible, transmisión, color) va para los
 * dos tipos; puertas y motor son de autos, cilindrada y tipo de moto de motos.
 */
export function VehicleSpecsFields({ vehicleType, ...fieldProps }: VehicleSpecsFieldsProps) {
  const { control, disabled } = fieldProps;
  const isMotorcycle = vehicleType === "motorcycle";

  return (
    <>
      <VehicleTextField
        {...fieldProps}
        name="kilometers"
        label="Kilómetros"
        type="number"
        placeholder={isMotorcycle ? "12000" : "50000"}
        min={0}
      />
      <VehicleEnumSelect
        control={control}
        name="fuelType"
        label="Combustible"
        options={FUEL_TYPES}
        labels={FUEL_TYPE_LABELS}
        disabled={disabled}
        optional
      />
      <VehicleEnumSelect
        control={control}
        name="transmission"
        label="Transmisión"
        options={TRANSMISSION_TYPES}
        labels={TRANSMISSION_TYPE_LABELS}
        disabled={disabled}
        optional
      />
      {isMotorcycle ? (
        <>
          <VehicleEnumSelect
            control={control}
            name="bodyType"
            label="Tipo de moto"
            options={MOTORCYCLE_BODY_TYPES}
            labels={MOTORCYCLE_BODY_TYPE_LABELS}
            disabled={disabled}
            optional
          />
          <VehicleTextField
            {...fieldProps}
            name="displacementCc"
            label="Cilindrada (cc) *"
            type="number"
            placeholder="150"
            min={MIN_DISPLACEMENT_CC}
            max={MAX_DISPLACEMENT_CC}
          />
        </>
      ) : (
        <VehicleEnumSelect
          control={control}
          name="bodyType"
          label="Tipo de carrocería"
          options={VEHICLE_BODY_TYPES}
          labels={VEHICLE_BODY_TYPE_LABELS}
          disabled={disabled}
          optional
        />
      )}
      <VehicleTextField {...fieldProps} name="color" label="Color" placeholder="Blanco" />
      {!isMotorcycle && (
        <>
          <VehicleTextField
            {...fieldProps}
            name="doors"
            label="Puertas"
            type="number"
            placeholder="4"
            min={2}
            max={6}
          />
          <VehicleTextField {...fieldProps} name="engine" label="Motor" placeholder="2.0L" />
        </>
      )}
    </>
  );
}
