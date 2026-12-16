import { useCallback, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import {
  Button,
  CardSurface,
  ConfirmationSheet,
  ErrorState,
  Input,
  Typography,
} from "../../ui/nova";
import { MoneyModulePage, styles } from "../money/MoneyModuleUI";
import { useTransactionResource } from "../../../hooks/useTransactions";
import { useRecordMutation } from "../../../hooks/useMoneyRecords";
import {
  getTransaction,
  editTransactionDescription,
  getTransactionCategories,
} from "../../../services/transactions";
import { validRecordId } from "../../../utils/accountsCards";
import {
  parseTransaction,
  parseCategories,
  transactionDescriptionSchema,
  type TransactionRecord,
} from "../../../utils/transactions";
import { formatHomeDate } from "../../../utils/homeFinance";
import { TransactionStateView, TransactionSummary } from "./TransactionUI";
function DescriptionForm({ record, saved }: { record: TransactionRecord; saved: () => void }) {
  const [description, setDescription] = useState(record.description ?? "");
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mutation = useRecordMutation();
  const [editing, setEditing] = useState(false);
  return (
    <CardSurface style={styles.card}>
      {!editing ? (
        <Button
          label="ویرایش شرح رکورد"
          variant="secondary"
          disabled={!mutation.available || mutation.busy || mutation.error}
          onPress={() => setEditing(true)}
        />
      ) : (
        <>
          <Input
            label="شرح رکورد نوا"
            helper="حداکثر ۵۰۰ نویسه؛ اطلاعات محرمانه یا شماره کامل حساب/کارت ننویسید."
            multiline
            value={description}
            maxLength={500}
            disabled={confirm || mutation.busy || mutation.error}
            onChangeText={setDescription}
          />
          {error ? (
            <Typography accessibilityRole="alert" align="right">
              {error}
            </Typography>
          ) : null}
          {!confirm ? (
            <Button
              label="بررسی تغییر شرح"
              disabled={mutation.busy || mutation.error}
              onPress={() => {
                const parsed = transactionDescriptionSchema.safeParse({ description });
                if (parsed.success) {
                  setError(null);
                  setConfirm(true);
                } else setError("شرح معتبر حداکثر ۵۰۰ نویسه لازم است.");
              }}
            />
          ) : null}
          {confirm && !mutation.busy && !mutation.error ? (
            <ConfirmationSheet
              title="تأیید ویرایش شرح"
              description="فقط شرح رکورد نوا تغییر می‌کند؛ مبلغ، تاریخ و عملیات بانکی تغییر نمی‌کنند."
              onCancel={() => setConfirm(false)}
              onConfirm={() => {
                void mutation.run(
                  async (token, owner) => {
                    const raw = await editTransactionDescription(token, record.id, description);
                    const result = parseTransaction(raw, owner, record.id);
                    if ((result.description ?? "") !== description.trim())
                      throw new Error("Unconfirmed edit");
                  },
                  () => {
                    setEditing(false);
                    setConfirm(false);
                    saved();
                  }
                );
              }}
            />
          ) : null}
          <Button
            label="انصراف از ویرایش"
            variant="secondary"
            disabled={mutation.busy || mutation.error}
            onPress={() => {
              setEditing(false);
              setConfirm(false);
              setDescription(record.description ?? "");
            }}
          />
        </>
      )}
      {mutation.busy ? (
        <Typography align="right" accessibilityState={{ busy: true }}>
          در انتظار تأیید سرور…
        </Typography>
      ) : null}
      {mutation.error ? (
        <ErrorState
          title="ویرایش تأیید نشد"
          message="ممکن است درخواست ثبت شده باشد؛ ارسال مجدد خودکار انجام نمی‌شود. از فهرست، رکورد را دوباره بررسی کنید."
        />
      ) : null}
    </CardSurface>
  );
}
export function TransactionDetail({ id }: { id: string }) {
  const router = useRouter();
  const valid = validRecordId(id);
  const load = useCallback((token: string) => getTransaction(token, id), [id]);
  const parse = useCallback(
    (raw: unknown, owner: string) => parseTransaction(raw, owner, id),
    [id]
  );
  const resource = useTransactionResource(id, load, parse, valid);
  const categories = useTransactionResource(
    "transaction-categories",
    getTransactionCategories,
    parseCategories,
    valid
  );
  return (
    <MoneyModulePage
      title="جزئیات تراکنش"
      fallback="/money/transactions"
      testID="transaction-detail"
    >
      {!valid ? (
        <ErrorState title="شناسه مسیر معتبر نیست" message="تراکنش را از فهرست انتخاب کنید." />
      ) : (
        <TransactionStateView state={resource.state} retry={resource.retry}>
          {(record) => (
            <View style={styles.stack}>
              <TransactionSummary
                record={record}
                categories={categories.state.status === "ready" ? categories.state.data : null}
              />
              <CardSurface style={styles.card}>
                <Typography align="right">
                  تاریخ ثبت: {formatHomeDate(record.createdAt, true)}
                </Typography>
                <Typography align="right">
                  آخرین ویرایش: {formatHomeDate(record.updatedAt, true)}
                </Typography>
                <Typography align="right">
                  رسید، شماره پیگیری بانکی، وضعیت تسویه و یادداشت مستقل در قرارداد موجود نیستند.
                  شناسه داخلی رکورد، شماره پیگیری بانک نیست.
                </Typography>
              </CardSurface>
              <DescriptionForm
                key={`${record.id}/${record.updatedAt}`}
                record={record}
                saved={resource.retry}
              />
              <Typography align="right">
                ایجاد، تغییر مبلغ/تاریخ، حذف، لغو و برگشت وجه از این صفحه در دسترس نیستند.
              </Typography>
            </View>
          )}
        </TransactionStateView>
      )}
      <Button
        label="بازگشت به فهرست تراکنش‌ها"
        variant="secondary"
        onPress={() => router.replace("/money/transactions" as never)}
      />
    </MoneyModulePage>
  );
}
