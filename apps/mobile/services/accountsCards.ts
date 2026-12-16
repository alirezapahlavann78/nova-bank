import { getWithAuth, postWithAuth, patchWithAuth, deleteWithAuth } from "./api";
import { validRecordId, type RecordKind } from "../utils/accountsCards";
const endpoint = (kind: RecordKind, id?: string) => {
  if (id !== undefined && !validRecordId(id)) throw new Error("Invalid route");
  return `/${kind}${id ? `/${encodeURIComponent(id)}` : ""}`;
};
export const readMoneyRecords = (kind: RecordKind, token: string, id?: string) => getWithAuth<unknown>(endpoint(kind, id), token);
export const createMoneyRecord = (kind: RecordKind, token: string, body: Record<string, string | number>) => postWithAuth<unknown>(endpoint(kind), body, token);
export const updateMoneyRecord = (kind: RecordKind, id: string, token: string, body: Record<string, string | number>) => patchWithAuth<unknown>(endpoint(kind, id), body, token);
export async function archiveMoneyRecord(kind: RecordKind, id: string, token: string) {
  const result = await deleteWithAuth<{ success?: boolean }>(endpoint(kind, id), token);
  if (result?.success !== true) throw new Error("Archive not confirmed");
}
