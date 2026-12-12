import { notFound, redirect } from "next/navigation";
import { VehicleForm } from "@/components/dashboard/vehicle-form";
import { getCurrentDealership } from "@/lib/auth";
import { canEditCosts } from "@/lib/permissions";
import { vehicleTypeFromSlug } from "@/lib/vehicle-type-routes";

const TITLES = { car: "Agregar auto", motorcycle: "Agregar moto" } as const;

export default async function NuevoVehiculoPorTipoPage({
  params,
}: {
  params: Promise<{ tipo: string }>;
}) {
  const { tipo } = await params;
  const vehicleType = vehicleTypeFromSlug(tipo);
  if (!vehicleType) notFound();

  const dealership = await getCurrentDealership();
  if (!dealership) redirect("/onboarding");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">{TITLES[vehicleType]}</h1>
      <VehicleForm vehicleType={vehicleType} canEditCosts={canEditCosts(dealership.currentUser)} />
    </div>
  );
}
