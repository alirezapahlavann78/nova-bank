import type { RecordKind } from "../../../utils/accountsCards";
import { MoneyModulePage, listRoute } from "./MoneyModuleUI";
import { MoneyRecordForm } from "./MoneyRecordForm";
export function MoneyRecordCreate({ kind }: { kind: RecordKind }) {
  return <MoneyModulePage title={kind === "accounts" ? "ثبت حساب" : "ثبت رکورد کارت"} fallback={listRoute(kind)} testID={`${kind}-create`}><MoneyRecordForm kind={kind} /></MoneyModulePage>;
}
