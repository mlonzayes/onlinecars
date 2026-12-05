"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useTableTransition } from "@/components/dashboard/table-transition";



interface TableSearchProps {
  placeholder?: string;
  ariaLabel?: string;
}

// Input de búsqueda genérico para listas server-rendered. Actualiza ?q= en la
// URL con debounce y resetea ?page=1 al cambiar la búsqueda. Reusable en
// cualquier listado (Clientes, Vehículos, Leads, Ventas).
//
// type="text" en vez de "search" para evitar la X nativa del browser que se
// superpone con la X custom y crea lag al borrar.
export function TableSearch({
  placeholder = "Buscar...",
  ariaLabel = "Buscar",
}: TableSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, localStartTransition] = useTransition();
  // Compartimos la transición con la tabla cuando hay provider, así buscar
  // también dispara el loader (no solo filtrar y ordenar).
  const shared = useTableTransition();
  const startTransition = shared?.startTransition ?? localStartTransition;

  // Inicializamos desde la URL pero NO re-sincronizamos en cambios posteriores
  // de searchParams: cada keystroke disparaba un render extra cuando router.push
  // actualizaba la URL y eso se sentía como lag al escribir.
  const initial = searchParams?.get("q") ?? "";
  const [value, setValue] = useState(initial);
  // Lo último que se buscó: sirve para mostrar el aviso de "Enter" solo si hay algo sin buscar.
  const [submitted, setSubmitted] = useState(initial);
  const [tooShort, setTooShort] = useState(false);

  function executeSearch(searchTerm: string) {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    const trimmed = searchTerm.trim();
    
    // Evitar búsquedas de menos de 3 caracteres (salvo que sea para vaciar)
    if (trimmed.length > 0 && trimmed.length < 3) {
      setTooShort(true);
      return;
    }
    setTooShort(false);
    setSubmitted(trimmed);

    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    params.delete("page");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `?${qs}` : "?", { scroll: false });
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      executeSearch(value);
    }
  }

  function clearSearch() {
    setValue("");
    executeSearch("");
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="text"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setTooShort(false);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        title="Presioná Enter para buscar"
        className="pl-9 pr-20"
        aria-label={ariaLabel}
      />
      {value.trim() !== submitted && value.trim().length > 0 && (
        <kbd className="pointer-events-none absolute right-9 top-1/2 -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          Enter
        </kbd>
      )}
      {tooShort && (
        <p className="absolute left-0 top-full mt-1 text-xs text-muted-foreground">
          Escribí al menos 3 letras.
        </p>
      )}
      {value && (
        <button
          type="button"
          onClick={clearSearch}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Limpiar búsqueda"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
