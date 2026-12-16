import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAuthStore } from "../stores/authStore";
import { readMoneyRecords } from "../services/accountsCards";
import { parseMoneyRecord, parseMoneyList, validRecordId, createMutationGate, type RecordKind, type MoneyRecord } from "../utils/accountsCards";
import { requestHomeResource, type ResourceState } from "../utils/homeFinance";

export function useMoneyRecords(kind: RecordKind, id?: string, enabled = true) {
  const token = useAuthStore(state => state.accessToken);
  const owner = useAuthStore(state => state.user?.id || null);
  const [attempt, setAttempt] = useState(0);
  const key = `${kind}/${id ?? "list"}/${attempt}`;
  const [result, setResult] = useState<{ token: string | null; owner: string | null; key: string; state: ResourceState<MoneyRecord> } | null>(null);
  const invalidId = id !== undefined && !validRecordId(id);
  useFocusEffect(useCallback(() => {
    if (!enabled || invalidId) return;
    return requestHomeResource(token, owner,
      value => readMoneyRecords(kind, value, id),
      (raw, user) => id ? [parseMoneyRecord(raw, user, kind, id)] : parseMoneyList(raw, user, kind),
      state => setResult({ token, owner, key, state }));
  }, [enabled, invalidId, token, owner, kind, id, key]));
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  const state: ResourceState<MoneyRecord> = !enabled || !token || !owner ? { status: "unavailable" }
    : invalidId ? { status: "error" }
      : result?.token === token && result.owner === owner && result.key === key ? result.state : { status: "loading" };
  return { state, retry, invalidId };
}

export function useRecordMutation() {
  const token = useAuthStore(state => state.accessToken);
  const owner = useAuthStore(state => state.user?.id || null);
  const identity = `${token}/${owner}`;
  const current = useRef(identity); current.current = identity;
  const instance = useRef({ identity, gate: createMutationGate() });
  if (instance.current.identity !== identity) instance.current = { identity, gate: createMutationGate() };
  const [outcome, setOutcome] = useState<{ identity: string; busy: boolean; error: boolean }>({ identity, busy: false, error: false });
  const alive = useRef(true);
  const focused = useRef(false);
  const epoch = useRef(0);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useFocusEffect(useCallback(() => { focused.current = true; epoch.current += 1; return () => { focused.current = false; epoch.current += 1; }; }, []));
  const run = async (operation: (token: string, owner: string) => Promise<void>, success: () => void) => {
    if (!token || !owner || !alive.current || !focused.current) return;
    const started = epoch.current;
    setOutcome({ identity, busy: true, error: false });
    const status = await instance.current.gate.run(() => operation(token, owner));
    if (!alive.current || current.current !== identity) return;
    // A second click must not unlock the first request or report its success.
    if (status === "busy") return;
    const accepted = status === "success" && focused.current && started === epoch.current;
    setOutcome({ identity, busy: false, error: !accepted });
    if (accepted) success();
  };
  return { run, available: Boolean(token && owner), busy: outcome.identity === identity && outcome.busy, error: outcome.identity === identity && outcome.error };
}
