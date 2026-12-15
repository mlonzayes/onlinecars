"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { useForm, type FieldErrors, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tabs, TabsContent, TabsList } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { VehicleImage } from "@prisma/client";
import type { VehicleType } from "@/lib/constants";
import type { BlockingSale } from "@/lib/sale-guards";
import { VehicleImageUploader } from "./vehicle-image-uploader";
import type { VehicleCatalogResult } from "./vehicle-catalog-search";
import { VehicleFinancingFields } from "./vehicle-financing-fields";
import {
  buildFormDefaults,
  buildVehiclePayload,
  vehicleFormSchema,
  type SerializedVehicle,
  type VehicleFormValues,
} from "./vehicle-form-schema";
import { VehicleBasicInfoFields } from "./vehicle-basic-info-fields";
import { VehiclePriceFields } from "./vehicle-price-fields";
import { VehicleSpecsFields } from "./vehicle-specs-fields";
import { VehicleLockBanner } from "./vehicle-lock-banner";
import { saveVehicle } from "./vehicle-form-save";
import { VehicleFormTabTrigger } from "./vehicle-form-tab-trigger";
import { VehicleDescriptionField } from "./vehicle-description-field";
import {
  VEHICLE_FORM_TAB_LABELS,
  firstErrorLocation,
  isVehicleFormTab,
  tabsWithErrors,
  type VehicleFormTab,
} from "./vehicle-form-tabs";

interface VehicleFormProps {
  /** Tipo al crear. Al editar manda el del vehículo: no se puede cambiar. */
  vehicleType?: VehicleType;
  vehicle?: SerializedVehicle & { images: VehicleImage[] };
  // Si hay una venta activa sobre el vehículo, el form se renderiza en modo lectura.
  blockingSale?: BlockingSale | null;
  canEditCosts?: boolean;
  // Tope de imágenes por vehículo según plan. Si no se pasa, cae al techo global.
  maxImagesPerVehicle?: number;
}

export function VehicleForm({
  vehicleType = "car",
  vehicle,
  blockingSale,
  canEditCosts = false,
  maxImagesPerVehicle,
}: VehicleFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(vehicle);
  const isLocked = !!blockingSale;
  const defaults = buildFormDefaults(vehicleType, vehicle);
  const type = defaults.vehicleType;

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema) as Resolver<VehicleFormValues>,
    defaultValues: defaults,
    mode: "onBlur",
  });
  const fieldProps = { register, control, errors, disabled: isLocked };

  // Autocompletado del catálogo: solo pisa lo que vino (no borra lo ya tipeado).
  function handleCatalogSelect(result: VehicleCatalogResult) {
    const opts = { shouldDirty: true, shouldValidate: true } as const;
    const year = Number(watch("year")); // el título lleva el año, como el placeholder
    setValue("title", year >= 1900 ? `${result.fullName} ${year}` : result.fullName, opts);
    setValue("brand", result.brand, opts);
    setValue("model", result.model, opts);
    if (result.fuel) setValue("fuelType", result.fuel, opts);
    if (result.engine) setValue("engine", result.engine, opts);
  }

  const installmentAmount = watch("installmentAmount");
  const financingNote = watch("financingNote") ?? "";

  const requestedTab = searchParams?.get("tab") ?? null;
  const initialTab: VehicleFormTab =
    isVehicleFormTab(requestedTab) && (requestedTab !== "imagenes" || isEditing)
      ? requestedTab
      : "basico";
  const [tab, setTab] = useState<VehicleFormTab>(initialTab);
  const errorTabs = tabsWithErrors(errors);

  // Si la validación no pasa, llevamos al usuario a la solapa con el error:
  // si no, el botón "no hace nada" porque el error está en otra solapa.
  function handleInvalid(formErrors: FieldErrors<VehicleFormValues>) {
    const location = firstErrorLocation(formErrors);
    if (!location) return;
    setTab(location.tab);
    const what = location.count === 1 ? "el campo marcado" : "los campos marcados";
    toast.error(`Revisá ${what} en "${VEHICLE_FORM_TAB_LABELS[location.tab]}".`);
    // El foco espera a que la solapa se muestre: en una oculta no se puede enfocar.
    requestAnimationFrame(() => setFocus(location.field));
  }

  const onSubmit = handleSubmit(async (data) => {
    if (isLocked) return;
    setSubmitting(true);

    const result = await saveVehicle(buildVehiclePayload(data, { isEditing, canEditCosts }), vehicle?.id);
    if (!result.ok) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }

    toast.success(
      isEditing ? "Vehículo actualizado." : "Vehículo creado. Ahora podés agregar las imágenes."
    );
    // Sin setSubmitting(false) en éxito: el push es asíncrono (regla 14).
    router.push(
      isEditing || !result.id ? "/dashboard/vehiculos" : `/dashboard/vehiculos/${result.id}?tab=imagenes`
    );
    router.refresh();
  }, handleInvalid);

  return (
    <form onSubmit={onSubmit}>
      {blockingSale && <VehicleLockBanner blockingSale={blockingSale} />}
      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={(value) => isVehicleFormTab(value) && setTab(value)}>
            <TabsList className={`mb-6 grid w-full ${isEditing ? "grid-cols-4" : "grid-cols-3"}`}>
              {(["basico", "precio", "descripcion"] as const).map((value) => (
                <VehicleFormTabTrigger key={value} value={value} hasError={errorTabs.has(value)} />
              ))}
              {isEditing && <VehicleFormTabTrigger value="imagenes" hasError={false} />}
            </TabsList>

            <TabsContent value="basico">
              <VehicleBasicInfoFields
                {...fieldProps}
                vehicleType={type}
                onCatalogSelect={handleCatalogSelect}
              />
            </TabsContent>

            <TabsContent value="precio">
              <div className="grid gap-4 sm:grid-cols-12">
                <VehiclePriceFields {...fieldProps} canEditCosts={canEditCosts} />
                <VehicleSpecsFields {...fieldProps} vehicleType={type} />
              </div>
              <div className="mt-6 border-t border-border pt-6">
                <VehicleFinancingFields
                  {...fieldProps}
                  installmentAmount={installmentAmount}
                  financingNote={financingNote}
                />
              </div>
            </TabsContent>

            <TabsContent value="descripcion">
              <VehicleDescriptionField {...fieldProps} vehicleType={type} />
            </TabsContent>

            {isEditing && vehicle && (
              <TabsContent value="imagenes">
                <VehicleImageUploader
                  vehicleId={vehicle.id}
                  initialImages={vehicle.images}
                  disabled={isLocked}
                  maxImagesPerVehicle={maxImagesPerVehicle}
                />
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>

      <div className="mt-6 flex gap-3">
        <Button type="submit" disabled={submitting || isLocked}>
          {submitting ? "Guardando..." : "Guardar"}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/dashboard/vehiculos" />}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
