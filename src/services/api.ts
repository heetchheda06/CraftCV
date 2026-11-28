import type { ResumeData, ResumeDocument } from '../types/resume';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface AiAnalysisResult {
  overallScore: number;
  verdict: string;
  strengths: string[];
  missingSuggestions: Array<{
    section: string;
    title: string;
    reason: string;
  }>;
  summaryRewrite: string;
  bulletUpgrades: Array<{
    original: string;
    improved: string;
    reason: string;
  }>;
  recommendedSkills: string[];
  atsKeywordsMissing: string[];
}

export interface HealthStatus {
  ok: boolean;
  databaseConnected: boolean;
  aiConfigured: boolean;
  aiProvider: string;
}

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, '') || '';

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let json: Record<string, unknown> | null = null;
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = null;
  }

  if (!res.ok) {
    const message =
      (json && typeof json.message === 'string' && json.message) ||
      (json && typeof json.error === 'string' && json.error) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  if (!json) {
    throw new Error(
      'Received an unexpected response from the server. Please refresh the page and try again.'
    );
  }

  return json as T;
}

export const api = {
  health: () => apiRequest<HealthStatus>('/api/health'),

  register: (payload: { name: string; email: string; password: string }) =>
    apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  googleAuth: (idToken: string) =>
    apiRequest<AuthResponse>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),

  me: (token: string) => apiRequest<{ user: AuthUser }>('/api/auth/me', {}, token),

  listResumes: (token: string) =>
    apiRequest<{ resumes: ResumeDocument[] }>('/api/resumes', {}, token),

  syncResumes: (token: string, resumes: ResumeDocument[]) =>
    apiRequest<{ resumes: ResumeDocument[] }>(
      '/api/resumes/sync',
      {
        method: 'POST',
        body: JSON.stringify({ resumes }),
      },
      token
    ),

  upsertResume: (token: string, resume: ResumeDocument) =>
    apiRequest<{ resume: ResumeDocument }>(
      `/api/resumes/${encodeURIComponent(resume.id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(resume),
      },
      token
    ),

  upsertResumeKeepalive: (token: string, resume: ResumeDocument) => {
    fetch(`${API_BASE}/api/resumes/${encodeURIComponent(resume.id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(resume),
      keepalive: true,
    }).catch(() => {});
  },

  deleteResume: (token: string, clientId: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/resumes/${encodeURIComponent(clientId)}`,
      { method: 'DELETE' },
      token
    ),

  analyzeResume: (payload: {
    domain: string;
    mode: 'resume' | 'cv';
    targetRole?: string;
    jobDescription?: string;
    resumeData: ResumeData;
  }) =>
    apiRequest<{ provider: string; analysis: AiAnalysisResult }>('/api/ai/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
