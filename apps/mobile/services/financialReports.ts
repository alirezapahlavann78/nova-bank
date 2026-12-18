import { getWithAuth } from "./api";
import type { ReportSelection } from "../utils/financialReports";
export const getFinancialReport = (token: string, selection: ReportSelection) =>
  getWithAuth<unknown>(`/reports/financial?${new URLSearchParams(selection).toString()}`, token);
export const getBankReferences = (token: string) => getWithAuth<unknown>("/banks", token);
