"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { saveCatalogReturnUrl } from "@/lib/catalog-return";

/** Guarda la URL actual del catálogo cada vez que cambian filtros, orden o página. */
export function CatalogReturnTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    saveCatalogReturnUrl(pathname, search);
  }, [pathname, search]);

  return null;
}
