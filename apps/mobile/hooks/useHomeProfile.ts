import { useCallback, useEffect, useState } from 'react';
import { getWithAuth } from '../services/api';
import { useAuthStore, type User } from '../stores/authStore';
import { requestHomeProfile, type HomeProfileState } from '../utils/home';

const getProfile = (token: string) => getWithAuth<User>('/users/me', token);

export function useHomeProfile() {
  const accessToken = useAuthStore(state => state.accessToken);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    token: string | null;
    attempt: number;
    state: HomeProfileState;
  }>({ token: null, attempt: -1, state: { status: 'loading' } });

  useEffect(() => requestHomeProfile(accessToken, getProfile, state => {
    setResult({ token: accessToken, attempt, state });
  }), [accessToken, attempt]);

  const retry = useCallback(() => setAttempt(value => value + 1), []);
  // Never display the preceding user's identity during token changes or logout.
  const state: HomeProfileState = !accessToken
    ? { status: 'unavailable' }
    : result.token === accessToken && result.attempt === attempt
      ? result.state
      : { status: 'loading' };
  return { state, retry };
}
