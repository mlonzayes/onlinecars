import { Receipt } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function ContabilidadPage() {
  return (
    <ComingSoon
      icon={Receipt}
      title="Contabilidad"
      description="Vas a poder emitir la factura electrónica de ARCA al cerrar una venta."
    />
  );
}
