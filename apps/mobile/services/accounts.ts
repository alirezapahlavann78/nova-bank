import { getWithAuth } from './api';

export interface AccountSummary { id: string; name: string; type: string; currency: string; balance: number; isActive: boolean; }
export async function getAccounts(accessToken: string): Promise<AccountSummary[]> { return getWithAuth<AccountSummary[]>('/accounts', accessToken); }
