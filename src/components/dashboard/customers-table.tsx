"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Customer } from "@prisma/client";
import type { PlanLimits } from "@/lib/plans";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface CustomersTableProps {
  customers: Customer[];
  limits: PlanLimits;
}

const TOAST_DURATION = 2000;

export function CustomersTable({ customers, limits }: CustomersTableProps) {
  const router = useRouter();
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);

  const isAllSelected = selectedIds.size > 0 && selectedIds.size === customers.length;
  const isSomeSelected = selectedIds.size > 0 && selectedIds.size < customers.length;

  function setLoading(id: string, loading: boolean) {
    setLoadingIds((prev) => {
      const next = new Set(prev);
      if (loading) next.add(id); else next.delete(id);
      return next;
    });
  }

  async function handleDeleteConfirmed() {
    if (!confirmDeleteId) return;
    const id = confirmDeleteId;
    setLoading(id, true);
    try {
      const res = await fetch(`/api/clientes/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "Error al eliminar el cliente", {
          duration: TOAST_DURATION,
        });
        return;
      }
      toast.success("Cliente eliminado", { duration: TOAST_DURATION });
      router.refresh();
    } finally {
      setLoading(id, false);
      setConfirmDeleteId(null);
    }
  }

  async function handleBulkDeleteConfirmed() {
    const ids = Array.from(selectedIds);
    try {
      const results = await Promise.allSettled(
        ids.map((id) => fetch(`/api/clientes/${id}`, { method: "DELETE" }))
      );
      const failed = results.filter((r) => r.status === "rejected" || !r.value.ok).length;
      const ok = ids.length - failed;
      if (ok > 0) {
        toast.success(ok === 1 ? "1 cliente eliminado" : `${ok} clientes eliminados`, {
          duration: TOAST_DURATION,
        });
      }
      if (failed > 0) {
        // El caso típico es un cliente con una venta asociada (no se puede borrar).
        toast.error(
          failed === 1
            ? "1 cliente no se pudo eliminar (puede tener una venta asociada)"
            : `${failed} clientes no se pudieron eliminar (pueden tener ventas asociadas)`,
          { duration: TOAST_DURATION }
        );
      }
      setSelectedIds(new Set());
      router.refresh();
    } finally {
      setConfirmBulkOpen(false);
    }
  }

  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
        <Users className="mb-3 h-10 w-10 text-muted-foreground" />
        <p className="font-medium text-muted-foreground">No tenés clientes cargados</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Agregá tu primer cliente para empezar.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-2">
          <span className="text-sm font-medium">{selectedIds.size} seleccionados</span>
          <Button variant="destructive" size="sm" onClick={() => setConfirmBulkOpen(true)}>
            <Trash2 className="mr-2 h-4 w-4" /> Eliminar seleccionados
          </Button>
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40px] px-4">
              <Checkbox
                checked={isAllSelected}
                indeterminate={isSomeSelected}
                onCheckedChange={(checked) => {
                  if (!limits.allowBulkActions) {
                    return toast("Mejorá tu plan", { description: "Las acciones masivas están disponibles a partir del plan Media." });
                  }
                  if (checked) {
                    setSelectedIds(new Set(customers.map((c) => c.id)));
                  } else {
                    setSelectedIds(new Set());
                  }
                }}
              />
            </TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Documento</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead className="w-[40px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => {
            const displayName =
              customer.type === "company"
                ? customer.businessName ?? customer.firstName
                : [customer.firstName, customer.lastName].filter(Boolean).join(" ");

            return (
              <TableRow key={customer.id} className={selectedIds.has(customer.id) ? "bg-muted/50" : ""}>
                <TableCell className="px-4">
                  <Checkbox 
                    checked={selectedIds.has(customer.id)}
                    onCheckedChange={(checked) => {
                      if (!limits.allowBulkActions) {
                        return toast("Mejorá tu plan", { description: "Las acciones masivas están disponibles a partir del plan Media." });
                      }
                      const next = new Set(selectedIds);
                      if (checked) next.add(customer.id);
                      else next.delete(customer.id);
                      setSelectedIds(next);
                    }}
                  />
                </TableCell>
                <TableCell>
                  <p className="font-medium leading-tight">{displayName}</p>
                  {customer.type === "company" && (
                    <p className="text-xs text-muted-foreground">
                      Contacto: {[customer.firstName, customer.lastName].filter(Boolean).join(" ")}
                    </p>
                  )}
                </TableCell>

                <TableCell>
                  <span className="text-sm">
                    {customer.documentType} {customer.documentNumber}
                  </span>
                </TableCell>

                <TableCell>
                  <Badge
                    className={cn(
                      "text-xs",
                      customer.type === "individual"
                        ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                        : "bg-purple-100 text-purple-800 hover:bg-purple-100"
                    )}
                  >
                    {customer.type === "individual" ? "Particular" : "Empresa"}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="text-sm">
                    {customer.email && (
                      <p className="truncate max-w-[220px]">{customer.email}</p>
                    )}
                    {customer.phone && (
                      <p className="text-xs text-muted-foreground">{customer.phone}</p>
                    )}
                    {!customer.email && !customer.phone && (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm hover:bg-muted outline-none disabled:opacity-50"
                      disabled={loadingIds.has(customer.id)}
                    >
                      {loadingIds.has(customer.id) ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <MoreHorizontal className="h-4 w-4" />
                      )}
                      <span className="sr-only">Acciones</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        render={<Link href={`/dashboard/clientes/${customer.id}`} />}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => setConfirmDeleteId(customer.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>

      <ConfirmDialog
        open={confirmDeleteId !== null}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
        title="Eliminar cliente"
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDeleteConfirmed}
      />

      <ConfirmDialog
        open={confirmBulkOpen}
        onOpenChange={setConfirmBulkOpen}
        title="Eliminar clientes seleccionados"
        description={`Se van a eliminar ${selectedIds.size} clientes. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleBulkDeleteConfirmed}
      />
    </div>
  );
}
