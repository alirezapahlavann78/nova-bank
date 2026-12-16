import { useCallback } from "react";
import { useAuthStore } from "../stores/authStore";
import { getCategories } from "../services/categoriesCashFlow";
import { getTransactionPage } from "../services/transactions";
import { EMPTY_FILTERS, parseTransactionPage } from "../utils/transactions";
import { parseOwnedCategories, type PeriodRange } from "../utils/categoriesCashFlow";
import { useTransactionResource } from "./useTransactions";
export function useMoneyLocale() {
  const english = useAuthStore((state) => state.user?.locale?.startsWith("en") ?? false);
  return { english, label: (fa: string, en: string) => (english ? en : fa) };
}
export const useOwnedCategories = () =>
  useTransactionResource("categories-cash-flow", getCategories, parseOwnedCategories);
const parseActivity = (raw: unknown, owner: string) => parseTransactionPage(raw, owner, 1).total;
export function usePeriodActivity(range: PeriodRange | null) {
  const load = useCallback(
    (token: string) => {
      if (!range) return Promise.reject(new Error("Invalid period"));
      return getTransactionPage(token, { ...EMPTY_FILTERS, ...range }, 1);
    },
    [range]
  );
  return useTransactionResource(JSON.stringify(range), load, parseActivity, Boolean(range));
}
