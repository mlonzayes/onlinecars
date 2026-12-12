"use client";

import { TabsTrigger } from "@/components/ui/tabs";
import { VEHICLE_FORM_TAB_LABELS, type VehicleFormTab } from "./vehicle-form-tabs";

/** Solapa del form con un punto rojo si tiene campos con error. */
export function VehicleFormTabTrigger({ value, hasError }: { value: VehicleFormTab; hasError: boolean }) {
  return (
    <TabsTrigger value={value}>
      {VEHICLE_FORM_TAB_LABELS[value]}
      {hasError && (
        <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-red-600" aria-label="con errores" />
      )}
    </TabsTrigger>
  );
}
