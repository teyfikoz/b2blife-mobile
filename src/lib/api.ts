const BASE_URL = 'https://b2blife.com';

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(status === 401 ? 'Sign in required' : 'Request failed (' + status + ')');
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit & { timeoutMs?: number }): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const { timeoutMs = 20000, ...fetchOptions } = options ?? {};
  const controller = new AbortController();
  const timer = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      ...fetchOptions,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new ApiError(res.status);
    if (res.status === 204) return undefined as T;
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export interface LandingStats {
  total_analyzed: number;
  recent_companies: string[];
}

export interface Company {
  id: number;
  slug: string;
  name: string;
  sector?: string;
  country?: string;
  city?: string;
  website?: string;
  description?: string;
  employee_count?: number;
  revenue_range?: string;
  trust_score?: number;
  created_at?: string;
}

export interface AgentStatus {
  agents: AgentInfo[];
}

export interface AgentInfo {
  id: string;
  name?: string;
  label?: string;
  description: string;
  status?: string;
  active?: boolean;
  category?: string;
}

export interface Signal {
  id: number;
  company_id: number;
  company_name: string;
  company_slug?: string;
  signal_type: string;
  title: string;
  summary: string;
  confidence_score: number;
  detected_at: string;
  source_url?: string;
  source?: string;
  category?: string;
  severity?: string;
}

export interface WatchlistItem {
  company_id: number;
  company_name: string;
  domain?: string;
  added_at: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt?: string;
  published_at?: string;
  read_time?: number;
  tags?: string[];
}

export const api = {
  getLandingStats: () => request<LandingStats>('/api/stats/landing'),

  discoverCompanies: (query: string, sector?: string, country?: string) =>
    request<Company[]>('/api/mobile/discover', {
      method: 'POST',
      body: JSON.stringify({ query, sector, country }),
    }),

  getCompanyAgents: (slug: string) =>
    request<{ agents: AgentInfo[]; company: Company }>(`/api/agents/company/${slug}`),

  getAgentStatus: () => request<AgentStatus>('/api/agents/status'),

  getFounderSignals: (limit = 20) =>
    request<{ signals: Signal[] }>(`/api/v1/founder-signal/signals?limit=${limit}`),

  getSignalDetail: (signalId: number) =>
    request<Signal>(`/api/v1/founder-signal/signals/${signalId}`),

  getWatchlist: () =>
    request<{ items: WatchlistItem[] }>('/api/v1/founder-signal/watchlist'),

  addToWatchlist: (companyId: number) =>
    request('/api/v1/founder-signal/watchlist', {
      method: 'POST',
      body: JSON.stringify({ company_id: companyId }),
    }),

  removeFromWatchlist: (companyId: number) =>
    request(`/api/v1/founder-signal/watchlist/${companyId}`, { method: 'DELETE' }),

  scanCompany: (domain: string) =>
    request<Signal[]>('/api/v1/founder-signal/scan', {
      method: 'POST',
      body: JSON.stringify({ domain }),
    }),

  getDigest: () =>
    request<{ digest: string; generated_at: string }>('/api/v1/founder-signal/digest'),

  runAgent: (agentId: string, input: string) =>
    request<{ result?: string; reply?: string }>('/api/mobile/agent/run', {
      method: 'POST',
      body: JSON.stringify({ agent_id: agentId, input }),
    }),
};

export const ai = {
  chat: (message: string, companySlug?: string) =>
    request<{ reply: string }>('/api/mobile/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, company_slug: companySlug }),
      timeoutMs: 60_000,
    }),

  searchInsight: (query: string, companyNames: string[]) =>
    request<{ reply: string }>('/api/mobile/ai/search-insight', {
      method: 'POST',
      body: JSON.stringify({ query, company_names: companyNames }),
      timeoutMs: 60_000,
    }),
};

export const webUrl = {
  privacyPolicy: () => `${BASE_URL}/legal/privacy`,
  intelligence: () => `${BASE_URL}/intelligence`,
  company: (slug: string) => `${BASE_URL}/intelligence/company/${slug}`,
  agents: () => `${BASE_URL}/agents`,
  competitorIntel: () => `${BASE_URL}/agents/competitor-intel`,
  websiteGap: () => `${BASE_URL}/website-gap`,
  fileXpert: () => `${BASE_URL}/file-xpert`,
  pricing: () => `${BASE_URL}/pricing`,
  blog: () => `${BASE_URL}/blog`,
  blogPost: (slug: string) => `${BASE_URL}/blog/${slug}`,
  founderSignal: () => `${BASE_URL}/founder-signal`,
  signal: (id: number) => `${BASE_URL}/founder-signal/signal/${id}`,
  localSuite: () => `${BASE_URL}/local-suite`,
};
