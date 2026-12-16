import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAuthStore } from "../stores/authStore";
import { homeDashboardLoaders } from "../services/homeDashboard";
import {
  parseAccounts,
  parseTransactions,
  parseGoals,
  parseLoans,
  requestHomeResource,
  type ResourceState,
} from "../utils/homeFinance";

// Existing project strategy is effect/state + explicit refetch, not a query library.
// One resource instance per endpoint, shared by overview and preview sections.
function useHomeResource<T>(
  token: string | null,
  owner: string | null,
  load: (token: string) => Promise<unknown>,
  parse: (raw: unknown, owner: string) => T[]
) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    token: string | null;
    owner: string | null;
    attempt: number;
    state: ResourceState<T>;
  }>({ token: null, owner: null, attempt: -1, state: { status: "loading" } });
  useFocusEffect(
    useCallback(
      () =>
        requestHomeResource(token, owner, load, parse, (state) =>
          setResult({ token, owner, attempt, state })
        ),
      [token, owner, attempt, load, parse]
    )
  );
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const state: ResourceState<T> =
    !token || !owner
      ? { status: "unavailable" }
      : result.token === token && result.owner === owner && result.attempt === attempt
        ? result.state
        : { status: "loading" };
  return { state, retry };
}
export function useHomeDashboard(owner: string | null) {
  const token = useAuthStore((state) => state.accessToken);
  return {
    accounts: useHomeResource(token, owner, homeDashboardLoaders.accounts, parseAccounts),
    transactions: useHomeResource(
      token,
      owner,
      homeDashboardLoaders.transactions,
      parseTransactions
    ),
    goals: useHomeResource(token, owner, homeDashboardLoaders.goals, parseGoals),
    loans: useHomeResource(token, owner, homeDashboardLoaders.loans, parseLoans),
  };
}
export type HomeDashboard = ReturnType<typeof useHomeDashboard>;
