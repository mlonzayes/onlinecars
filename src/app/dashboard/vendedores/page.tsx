import Link from "next/link";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { getCurrentDealership } from "@/lib/auth";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default async function VendedoresPage() {
  const dealership = await getCurrentDealership();

  if (!dealership) {
    redirect("/onboarding");
  }

  // Solo admins: el resto del equipo no ve comisiones ajenas.
  if (dealership.currentUser.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <ComingSoon
      icon={Users}
      title="Vendedores"
      description="Vas a poder ver qué cargó cada vendedor y llevar sus comisiones."
    >
      <p className="pt-2 text-sm">
        Para invitar vendedores o cambiar permisos, andá a{" "}
        <Link href="/dashboard/configuracion?tab=usuarios" className="font-medium underline">
          Configuración › Usuarios y accesos
        </Link>
        .
      </p>
    </ComingSoon>
  );
}
