import { CreditCard } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function PagosPage() {
  return (
    <ComingSoon
      icon={CreditCard}
      title="Pagos"
      description="Vas a poder mandarle al cliente un link para pagar la seña desde la venta."
    />
  );
}
