import type { User } from '../stores/authStore';

/** Only identity fields from the verified /users/me contract; never phone-as-name. */
export function homeDisplayName(user: Pick<User, 'firstName' | 'lastName'> | null): string {
  return [user?.firstName, user?.lastName]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .map(part => part.trim())
    .join(' ');
}

export const HOME_SHORTCUTS = [
  { label: 'پول', route: '/money', icon: 'wallet-outline' },
  { label: 'پرداخت', route: '/pay', icon: 'card-outline' },
  { label: 'رشد', route: '/grow', icon: 'trending-up-outline' },
  { label: 'اعتبار', route: '/credit', icon: 'shield-checkmark-outline' },
  { label: 'هوش مالی', route: '/ai', icon: 'sparkles-outline' },
] as const;

export type HomeProfileState =
  | { status: 'loading' }
  | { status: 'ready'; user: User }
  | { status: 'empty'; user: User }
  | { status: 'error' }
  | { status: 'unavailable' };

/** Cancellable delivery prevents late requests updating an unmounted/changed session. */
export function requestHomeProfile(
  accessToken: string | null,
  load: (token: string) => Promise<User>,
  publish: (state: HomeProfileState) => void,
  timeoutMs = 15000,
): () => void {
  let active = true;
  if (!accessToken) {
    publish({ status: 'unavailable' });
    return () => { active = false; };
  }
  publish({ status: 'loading' });
  const timer = setTimeout(() => {
    if (active) publish({ status: 'error' });
    active = false;
  }, timeoutMs);
  void (async () => {
    try {
      const user = await load(accessToken);
      // A successful HTTP response with an invalid identity is not an empty account.
      if (!user || typeof user.id !== 'string' || !user.id.trim()) throw new Error('Invalid profile');
      if (active) publish({ status: homeDisplayName(user) ? 'ready' : 'empty', user });
    } catch {
      // Do not expose raw API errors, tokens or personal details in UI state.
      if (active) publish({ status: 'error' });
    } finally {
      clearTimeout(timer);
    }
  })();
  return () => { active = false; clearTimeout(timer); };
}
