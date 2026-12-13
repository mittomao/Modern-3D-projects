'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { CURRENCIES, convertCentsFromEur, formatCurrency } from '@/lib/currency';
import type { CurrencyCode } from '@/types';

export { CURRENCIES };
export type { CurrencyCode };

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatCents: (eurCents: number) => string;
  /** Convenience helper accepting whole-EUR amount (converted to cents internally). */
  formatPrice: (eurWholeAmount: number) => string;
  convertCents: (eurCents: number) => number;
}

const STORAGE_KEY = 'vela-currency-v1';
const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('EUR');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
      if (saved === 'EUR' || saved === 'USD' || saved === 'GBP') {
        setCurrencyState(saved);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore
    }
  };

  const formatCents = (eurCents: number) => formatCurrency(eurCents, currency);
  const formatPrice = (eurWholeAmount: number) => formatCurrency(eurWholeAmount * 100, currency);
  const convertCents = (eurCents: number) => convertCentsFromEur(eurCents, currency);

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, formatCents, formatPrice, convertCents }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
}
