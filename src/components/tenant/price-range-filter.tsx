"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { formatAmount, onlyDigits } from "@/lib/price-input";

interface PriceRangeFilterProps {
  idPrefix: string;
  currencies: string[];
  currency: string;
  minPrice: string;
  maxPrice: string;
  onCommit: (range: { min: string; max: string; currency: string }) => void;
  fieldClass: string;
  labelClass: string;
}

/**
 * Rango de precio con dos campos libres ("Desde" / "Hasta"), sin techo fijo.
 * Reemplaza al slider de 0 a 50M, que dejaba afuera todo lo que costaba más.
 * Si el stock tiene precios en más de una moneda, se elige en cuál se filtra:
 * un rango en pesos nunca se compara contra precios en dólares.
 */
export function PriceRangeFilter({
  idPrefix,
  currencies,
  currency,
  minPrice,
  maxPrice,
  onCommit,
  fieldClass,
  labelClass,
}: PriceRangeFilterProps) {
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);
  const [selectedCurrency, setSelectedCurrency] = useState(currency);

  useEffect(() => setMin(minPrice), [minPrice]);
  useEffect(() => setMax(maxPrice), [maxPrice]);
  useEffect(() => setSelectedCurrency(currency), [currency]);

  function commit(nextCurrency = selectedCurrency) {
    // Si cargan el rango al revés, lo damos vuelta en vez de devolver 0 resultados.
    const [lo, hi] =
      min && max && Number(min) > Number(max) ? [max, min] : [min, max];
    if (lo === minPrice && hi === maxPrice && nextCurrency === currency) return;
    onCommit({ min: lo, max: hi, currency: nextCurrency });
  }

  function selectCurrency(next: string) {
    setSelectedCurrency(next);
    // Sin rango cargado la moneda no filtra nada: no hace falta navegar.
    if (min || max) commit(next);
  }

  const symbol = selectedCurrency === "USD" ? "US$" : "$";

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className={cn(labelClass, "mb-0")}>Precio</span>
        {currencies.length > 1 && (
          <div
            role="radiogroup"
            aria-label="Moneda del precio"
            className="inline-flex rounded-md border border-[var(--tenant-border-strong)] p-0.5"
          >
            {currencies.map((c) => {
              const active = c === selectedCurrency;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => selectCurrency(c)}
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? "bg-[var(--tenant-primary)] text-white"
                      : "text-[var(--tenant-fg-muted)] hover:text-[var(--tenant-fg)]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <form
        className="grid grid-cols-2 gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          commit();
        }}
      >
        <PriceInput
          id={`${idPrefix}-min`}
          label="Desde"
          symbol={symbol}
          value={min}
          onChange={setMin}
          onBlur={() => commit()}
          fieldClass={fieldClass}
        />
        <PriceInput
          id={`${idPrefix}-max`}
          label="Hasta"
          symbol={symbol}
          value={max}
          onChange={setMax}
          onBlur={() => commit()}
          fieldClass={fieldClass}
        />
        {/* Enter en cualquiera de los dos campos aplica el rango. */}
        <button type="submit" className="sr-only">
          Aplicar precio
        </button>
      </form>
    </div>
  );
}

interface PriceInputProps {
  id: string;
  label: string;
  symbol: string;
  value: string;
  onChange: (digits: string) => void;
  onBlur: () => void;
  fieldClass: string;
}

function PriceInput({ id, label, symbol, value, onChange, onBlur, fieldClass }: PriceInputProps) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {`Precio ${label.toLowerCase()}`}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-[var(--tenant-fg-subtle)]">
          {symbol}
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={label}
          value={formatAmount(value)}
          onChange={(e) => onChange(onlyDigits(e.target.value))}
          onBlur={onBlur}
          className={cn(fieldClass, symbol.length > 1 ? "pl-10" : "pl-6")}
        />
      </div>
    </div>
  );
}
