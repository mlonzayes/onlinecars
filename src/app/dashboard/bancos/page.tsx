import { Landmark } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function BancosPage() {
  return (
    <ComingSoon
      icon={Landmark}
      title="Bancos y financiación"
      description="Vas a poder cotizar créditos prendarios desde la ficha del vehículo."
    />
  );
}
