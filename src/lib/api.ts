const BASE_URL = 'https://b2blife.com';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${res.status}: ${text.slice(0, 200)}`);
  }

  return res.json();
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
  name: string;
  description: string;
  status: string;
  category: string;
}

export interface Signal {
  id: number;
  company_id: number;
  company_name: string;
  signal_type: string;
  title: string;
  summary: string;
  confidence_score: number;
  detected_at: string;
  source_url?: string;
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
    request<Company[]>('/intelligence/discover', {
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
};

export const webUrl = {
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
