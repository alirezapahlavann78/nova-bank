import { Button, CardSurface, EmptyState, Typography } from "../../ui/nova";
import { useRouter } from "expo-router";
import { MoneyInsightsPage, InsightsState } from "../categoriesCashFlow/MoneyInsightsUI";
import { useMoneyLocale } from "../../../hooks/useCategoriesCashFlow";
import { useTransactionResource } from "../../../hooks/useTransactions";
import { getBankReferences } from "../../../services/financialReports";
import { parseBankReferences } from "../../../utils/financialReports";
import { styles } from "../money/MoneyModuleUI";
export function BankConnectionsScreen() {
  const { english, label } = useMoneyLocale();
  const align = english ? "left" : "right";
  const router = useRouter();
  const resource = useTransactionResource(
    "bank-reference-catalogue",
    getBankReferences,
    parseBankReferences
  );
  return (
    <MoneyInsightsPage
      title={label("بانک‌ها و وضعیت اتصال", "Banks and connection availability")}
      testID="bank-connections"
    >
      <CardSurface style={styles.card}>
        <Typography variant="sectionTitle" align={align}>
          {label("اتصال بانکی خارجی در دسترس نیست", "External bank connections unavailable")}
        </Typography>
        <Typography align={align}>
          {label(
            "هیچ قرارداد ارائه‌دهنده، رضایت/OAuth، نگهداری و تمدید توکن، همگام‌سازی یا لغو اتصال تأیید نشده است. نام بانک در حساب نوا فقط اطلاعات مرجع است؛ اتصال یا موجودی بانکی زنده نیست.",
            "No verified provider, consent/OAuth, token custody/refresh, synchronization or revocation contract exists. Bank metadata on a Nova account is reference information, not a connection or live bank balance."
          )}
        </Typography>
        <Button
          label={label("حساب‌های ثبت‌شده نوا", "Manually registered Nova accounts")}
          variant="secondary"
          onPress={() => router.push("/money/accounts" as never)}
        />
      </CardSurface>
      <Typography variant="sectionTitle" align={align}>
        {label(
          "فهرست مرجع بانک‌ها؛ نه ارائه‌دهندگان متصل",
          "Bank reference catalogue, not connected providers"
        )}
      </Typography>
      <Button
        label={label("به‌روزرسانی فهرست مرجع", "Refresh reference catalogue")}
        variant="secondary"
        onPress={resource.retry}
      />
      <InsightsState state={resource.state} retry={resource.retry}>
        {(banks) =>
          !banks.length ? (
            <EmptyState title={label("بانک مرجعی بازگردانده نشد", "No bank references returned")} />
          ) : (
            banks.map((bank) => (
              <CardSurface key={bank.id} style={styles.card}>
                <Typography align={align}>{english ? bank.nameEn : bank.name}</Typography>
                <Typography variant="caption" align={align}>
                  {label(
                    "فقط اطلاعات مرجع؛ وضعیت اتصال وجود ندارد",
                    "Reference only; no connection status exists"
                  )}
                </Typography>
              </CardSurface>
            ))
          )
        }
      </InsightsState>
    </MoneyInsightsPage>
  );
}
