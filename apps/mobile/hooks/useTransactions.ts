import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAuthStore } from "../stores/authStore";
import { requestTransaction, type TransactionState } from "../utils/transactions";
export function useTransactionResource<T>(
  key: string,
  load: (token: string) => Promise<unknown>,
  parse: (raw: unknown, owner: string) => T,
  enabled = true
) {
  const token = useAuthStore((state) => state.accessToken);
  const owner = useAuthStore((state) => state.user?.id ?? null);
  const [attempt, setAttempt] = useState(0);
  const identity = `${token}/${owner}/${key}/${attempt}`;
  const [result, setResult] = useState<{ identity: string; state: TransactionState<T> } | null>(
    null
  );
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !token || !owner) return;
      return requestTransaction(
        () => load(token),
        (raw) => parse(raw, owner),
        (state) => setResult({ identity, state })
      );
    }, [enabled, token, owner, identity, load, parse])
  );
  const state: TransactionState<T> =
    !enabled || !token || !owner
      ? { status: "unavailable" }
      : result?.identity === identity
        ? result.state
        : { status: "loading" };
  return { state, retry: () => setAttempt((value) => value + 1) };
}
