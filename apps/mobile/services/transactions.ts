import { getWithAuth, patchWithAuth } from "./api";
import { validRecordId } from "../utils/accountsCards";
import {
  transactionQuery,
  transactionDescriptionSchema,
  type TransactionFilters,
} from "../utils/transactions";
export const getTransactionPage = (token: string, filters: TransactionFilters, page: number) =>
  getWithAuth<unknown>(`/transactions?${transactionQuery(filters, page)}`, token);
export function getTransaction(token: string, id: string) {
  if (!validRecordId(id)) throw new Error("Invalid ID");
  return getWithAuth<unknown>(`/transactions/${id}`, token);
}
export function editTransactionDescription(token: string, id: string, description: string) {
  if (!validRecordId(id)) throw new Error("Invalid ID");
  return patchWithAuth<unknown>(
    `/transactions/${id}`,
    transactionDescriptionSchema.parse({ description }),
    token
  );
}
export const getTransactionCategories = (token: string) =>
  getWithAuth<unknown>("/categories", token);
