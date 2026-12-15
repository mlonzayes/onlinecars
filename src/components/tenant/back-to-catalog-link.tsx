"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { readCatalogReturnUrl } from "@/lib/catalog-return";

interface BackToCatalogLinkProps {
  basePath: string;
}

/**
 * "Volver al catálogo" de la ficha. Arranca apuntando al catálogo limpio (la
 * ficha es ISR, el HTML es el mismo para todos) y, si el visitante venía de un
 * catálogo filtrado o paginado, después de montar apunta a esa URL.
 */
export function BackToCatalogLink({ basePath }: BackToCatalogLinkProps) {
  const catalogPath = `${basePath}/catalogo`;
  const [href, setHref] = useState(catalogPath);

  useEffect(() => {
    setHref(readCatalogReturnUrl(catalogPath) ?? catalogPath);
  }, [catalogPath]);

  return (
    <Link
      href={href}
      className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tenant-fg-muted)] transition-colors hover:text-[var(--tenant-primary-text)]"
    >
      <ArrowLeft className="h-4 w-4" />
      Volver al catálogo
    </Link>
  );
}
