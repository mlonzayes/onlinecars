import Link from "next/link";
import { getCurrentDealership } from "@/lib/auth";
import { getDashboardHomeData } from "@/lib/dashboard-cache";
import { formatCurrency } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { SalesByMonthChart } from "@/components/dashboard/charts/sales-by-month-chart";
import { StockByStatusChart } from "@/components/dashboard/charts/stock-by-status-chart";
import { NetProfitByMonthChart } from "@/components/dashboard/charts/net-profit-by-month-chart";
import { StockByBrandChart } from "@/components/dashboard/charts/stock-by-brand-chart";
import { StockAgingChart } from "@/components/dashboard/charts/stock-aging-chart";

export default async function DashboardHomePage() {
  const dealership = await getCurrentDealership();
  if (!dealership) return null;

  const {
    stats,
    vehicleCount,
    newLeadCount,
    customerCount,
    activeSaleCount,
  } = await getDashboardHomeData(dealership.id);

  // Métricas financieras: solo visibles para admins (revelan el costo/margen).
  const isAdmin = dealership.currentUser.role === "admin";
  const { grossRevenue, netProfit, revenueWithCost, salesCount, salesWithCost } =
    stats.financials;
  // `?? 0`: el resumen vive cacheado en Redis hasta 1h; uno viejo no trae el campo.
  const unconvertedSales = stats.financials.unconvertedSales ?? 0;
  // Margen y neta solo tienen sentido sobre ventas con costo cargado.
  const hasCostData = salesWithCost > 0;
  const marginPct =
    hasCostData && revenueWithCost > 0
      ? Math.round((netProfit / revenueWithCost) * 100)
      : null;
  const marginNote = !hasCostData
    ? "Cargá el costo de tus ventas para verlo"
    : salesWithCost < salesCount
      ? `Sobre ${salesWithCost} de ${salesCount} ventas con costo cargado`
      : `Sobre ${salesCount} ${salesCount === 1 ? "venta" : "ventas"}`;

  // Contadores que llevan a algo para hacer. Sin descripciones: el menú ya dice qué es cada módulo.
  const counters = [
    { label: newLeadCount === 1 ? "consulta sin leer" : "consultas sin leer", value: newLeadCount, href: "/dashboard/leads" },
    { label: activeSaleCount === 1 ? "venta en curso" : "ventas en curso", value: activeSaleCount, href: "/dashboard/ventas" },
    { label: "vehículos en stock", value: vehicleCount, href: "/dashboard/vehiculos" },
    { label: "clientes", value: customerCount, href: "/dashboard/clientes" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold">{dealership.name}</h1>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
        {counters.map((c) => (
          <Link key={c.href} href={c.href} className="bg-card px-4 py-3 transition-colors hover:bg-accent/50">
            <p className="text-2xl font-semibold tabular-nums">{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </Link>
        ))}
      </div>

      {/* Resumen financiero — solo admins (datos sensibles de costo/margen). */}
      {isAdmin && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Ingreso bruto · últimos 6 meses</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{formatCurrency(grossRevenue)}</p>
              {unconvertedSales > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {unconvertedSales === 1
                    ? "1 venta en dólares quedó fuera del total por falta de cotización"
                    : `${unconvertedSales} ventas en dólares quedaron fuera del total por falta de cotización`}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Ganancia neta · últimos 6 meses</CardDescription>
            </CardHeader>
            <CardContent>
              <p
                className={`text-2xl font-semibold ${
                  hasCostData && netProfit < 0 ? "text-destructive" : "text-emerald-600"
                }`}
              >
                {hasCostData ? formatCurrency(netProfit) : "—"}
              </p>
              {!hasCostData && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Sin costos cargados
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Margen</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">
                {marginPct !== null ? `${marginPct}%` : "—"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{marginNote}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts: 2 columnas en desktop, stack en mobile. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SalesByMonthChart data={stats.salesByMonth} />
        {/* Ganancia neta — solo admins (revela margen). */}
        {isAdmin && <NetProfitByMonthChart data={stats.netProfitByMonth} />}
        <StockByStatusChart data={stats.stockByStatus} />
        <StockByBrandChart data={stats.stockByBrand} />
      </div>

      {/* Antigüedad del stock — ancho completo, lee mejor extendido. */}
      <StockAgingChart data={stats.stockAging} />
    </div>
  );
}
