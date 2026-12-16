import { getAccounts } from "./accounts";
import { getGoals } from "./goals";
import { getLoans } from "./lending";
import { getWithAuth } from "./api";

// Audited existing reads only. No reports/budgets/mock market/score calls.
export const homeDashboardLoaders = {
  accounts: getAccounts,
  transactions: (token: string) => getWithAuth<unknown>("/transactions?page=1&limit=5", token),
  goals: getGoals,
  loans: getLoans,
};
