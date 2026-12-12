import Link from "next/link";
import { redirect } from "next/navigation";
import { Car, Motorbike, type LucideIcon } from "lucide-react";
import { getCurrentDealership } from "@/lib/auth";
import type { VehicleType } from "@/lib/constants";
import { VEHICLE_TYPE_SLUGS } from "@/lib/vehicle-type-routes";

interface TypeOption {
  type: VehicleType;
  title: string;
  description: string;
  icon: LucideIcon;
}

const OPTIONS: TypeOption[] = [
  {
    type: "car",
    title: "Auto",
    description: "Autos, SUVs, pickups y utilitarios.",
    icon: Car,
  },
  {
    type: "motorcycle",
    title: "Moto",
    description: "Motos, scooters y cuatriciclos. Por ahora no se publican en Mercado Libre.",
    icon: Motorbike,
  },
];

// Primer paso del alta: el tipo define qué datos se piden y no se cambia después.
export default async function NuevoVehiculoPage() {
  const dealership = await getCurrentDealership();
  if (!dealership) redirect("/onboarding");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Agregar vehículo</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          ¿Qué vas a cargar? Según el tipo te pedimos los datos que corresponden.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {OPTIONS.map(({ type, title, description, icon: Icon }) => (
          <Link
            key={type}
            href={`/dashboard/vehiculos/nuevo/${VEHICLE_TYPE_SLUGS[type]}`}
            className="group flex items-start gap-4 rounded-lg border bg-card p-5 transition-colors hover:border-primary hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-muted text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{description}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
