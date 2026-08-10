import { config } from './config';

const API_BASE_URL = config.apiUrl;

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface Changelog {
  _id: string;
  project: string | {
    _id: string;
    name: string;
    slug: string;
  };
  version: string;
  title: string; // Changelog title
  releaseDate: string;
  commits: Array<{
    type: string;
    scope?: string;
    message: string;
    description: string;
    author: string;
    sha: string;
    timestamp: string;
  }>;
  categorizedEntries: {
    features: string[];
    bugFixes: string[];
    breaking: string[];
    documentation: string[];
    other: string[];
  };
  content?: string; // Raw markdown content
  published: boolean;
  autoSynced?: boolean; // True if created via GitHub webhook/release
  createdAt: string;
}

interface Project {
  _id: string;
  name: string;
  slug: string;
  githubRepoUrl?: string;
  apiKey: string;
  githubWebhookSecret?: string;
  settings: {
    emailNotifications: {
      enabled: boolean;
      recipients: string[];
    };
  };
  createdAt: string;
  changelogs?: Changelog[];
}

interface CreateProjectData {
  name: string;
  githubRepoUrl?: string;
  emailNotifications?: {
    enabled: boolean;
    recipients: string[];
  };
}

interface AllUserChangelogsResponse {
  projects: Project[];
  changelogs: Changelog[];
}

interface CreateChangelogData {
  version: string;
  title: string; // Changelog title
  releaseDate: string;
  commits?: any[];
  categorizedEntries?: {
    features: string[];
    bugFixes: string[];
    breaking: string[];
    documentation: string[];
    other: string[];
  };
  content?: string; // Raw markdown content
}

interface UpdateChangelogData {
  version?: string;
  title?: string;
  content?: string;
  releaseDate?: string;
  commits?: any[];
  categorizedEntries?: {
    features: string[];
    bugFixes: string[];
    breaking: string[];
    documentation: string[];
    other: string[];
  };
  published?: boolean;
}

interface AnalyticsStats {
  total: number;
  published: number;
  draft: number;
  autoSynced: number;
}

interface AnalyticsChanges {
  published: string;
  draft: string;
  autoSynced: string;
}

interface AnalyticsTrend {
  _id: string; // date
  count: number;
  published: number;
  autoSynced: number;
}

interface AnalyticsResponse {
  stats: AnalyticsStats;
  changes: AnalyticsChanges;
  changelogsByDay: AnalyticsTrend[];
  dateRange: string;
  projectCount: number;
}

interface ViewsEngagementDay {
  date: string;
  fullDate: string;
  views: number;
  engagement: number;
}

interface ViewsEngagementResponse {
  totalViews: number;
  totalEngagement: number;
  byDay: ViewsEngagementDay[];
}

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  tier?: 'free' | 'pro' | 'enterprise';
  lastUsed?: string;
  expiresAt?: string;
  isActive: boolean;
  isExpired: boolean;
  createdAt: string;
  updatedAt: string;
  rateLimit?: {
    requestsPerMonth: number;
    currentPeriodStart: string;
    currentPeriodEnd: string;
  };
  usage?: {
    totalRequests: number;
    currentPeriodRequests: number;
    lastResetAt: string;
  };
}

interface ApiKeyAnalytics {
  keyName: string;
  keyPrefix: string;
  tier?: 'free' | 'pro' | 'enterprise';
  isActive: boolean;
  usage: {
    currentPeriod: {
      used: number;
      limit: number | 'unlimited';
      remaining: number | 'unlimited';
      percentage: number;
      periodStart: string;
      periodEnd: string;
      daysUntilReset: number;
    };
    lifetime: {
      totalRequests: number;
    };
  };
  lastUsed?: string;
  createdAt: string;
  expiresAt?: string;
}

interface ApiKeyGenerate {
  name: string;
  expiresInDays?: number;
}

interface ApiKeyGenerateResponse {
  id: string;
  name: string;
  key: string; // Full key shown only once
  prefix: string;
  expiresAt?: string;
  createdAt: string;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    if (typeof window !== 'undefined') {
      // Check both localStorage and cookies for token
      this.token = localStorage.getItem('authToken') || this.getCookie('authToken');
    }
  }

  private getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null
    const nameEQ = name + '='
    const ca = document.cookie.split(';')
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i]
      while (c.charAt(0) === ' ') c = c.substring(1, c.length)
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length)
    }
    return null
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText };
      }
      
      const error = new Error(`API Error: ${response.status} ${response.statusText}`) as any;
      error.response = {
        status: response.status,
        statusText: response.statusText,
        data: errorData
      };
      throw error;
    }

    return response.json();
  }

  // Changelog API methods
  async getAllUserChangelogs(): Promise<AllUserChangelogsResponse> {
    const response = await this.request<AllUserChangelogsResponse>(
      `/changelogs/user/all`
    );
    return response.data;
  }

  async getProjectChangelogs(projectId: string): Promise<Changelog[]> {
    // For demo purposes, use the public endpoint since we don't have auth yet
    if (projectId === 'demo-project-id') {
      const response = await this.request<Changelog[]>(
        `/changelogs/demo-project`
      );
      return response.data;
    }
    
    const response = await this.request<{ changelogs: Changelog[] }>(
      `/changelogs/project/${projectId}`
    );
    return response.data.changelogs;
  }

  async getChangelogById(projectId: string, changelogId: string): Promise<Changelog> {
    const response = await this.request<{ changelog: Changelog }>(
      `/changelogs/project/${projectId}/${changelogId}`
    );
    return response.data.changelog;
  }

  async createChangelog(projectId: string, data: CreateChangelogData): Promise<Changelog> {
    const response = await this.request<{ changelog: Changelog }>(
      `/changelogs/project/${projectId}`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data.changelog;
  }

  async updateChangelog(
    projectId: string,
    changelogId: string,
    data: UpdateChangelogData
  ): Promise<Changelog> {
    console.log('Updating changelog with:', { projectId, changelogId, data })
    const response = await this.request<{ changelog: Changelog }>(
      `/changelogs/project/${projectId}/${changelogId}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
    return response.data.changelog;
  }

  async deleteChangelog(projectId: string, changelogId: string): Promise<void> {
    await this.request(`/changelogs/project/${projectId}/${changelogId}`, {
      method: 'DELETE',
    });
  }

  async publishChangelog(projectId: string, changelogId: string): Promise<Changelog> {
    const response = await this.request<{ changelog: Changelog }>(
      `/changelogs/project/${projectId}/${changelogId}/publish`,
      {
        method: 'POST',
      }
    );
    return response.data.changelog;
  }

  // Public changelog methods (no auth required)
  async getPublicChangelogs(projectSlug: string): Promise<Changelog[]> {
    const response = await this.request<Changelog[]>(`/changelogs/${projectSlug}`);
    return response.data;
  }

  async getPublicChangelogByVersion(projectSlug: string, version: string): Promise<Changelog> {
    const response = await this.request<Changelog>(`/changelogs/${projectSlug}/${version}`);
    return response.data;
  }

  // Widget methods (no auth required)
  async getLatestChangelog(projectSlug: string): Promise<any> {
    const response = await this.request<any>(`/widget/${projectSlug}/latest`);
    return response.data;
  }

  async getUnreadChangelogs(projectSlug: string, since?: string): Promise<any> {
    const url = since ? `/widget/${projectSlug}/unread?since=${since}` : `/widget/${projectSlug}/unread`;
    const response = await this.request<any>(url);
    return response.data;
  }

  async getChangelogStats(projectSlug: string): Promise<any> {
    const response = await this.request<any>(`/widget/${projectSlug}/stats`);
    return response.data;
  }

  // Project methods
  async getProjects(page: number = 1, limit: number = 6): Promise<{ projects: Project[]; pagination: { currentPage: number; totalPages: number; totalProjects: number; limit: number; hasNextPage: boolean; hasPreviousPage: boolean } }> {
    const response = await this.request<{ projects: Project[]; pagination: { currentPage: number; totalPages: number; totalProjects: number; limit: number; hasNextPage: boolean; hasPreviousPage: boolean } }>(`/projects?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getProject(projectId: string): Promise<Project> {
    const response = await this.request<{ project: Project }>(`/projects/${projectId}`);
    return response.data.project;
  }

  async createProject(data: CreateProjectData): Promise<Project> {
    const response = await this.request<{ project: Project }>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data.project;
  }

  async updateProject(projectId: string, data: { name?: string; githubRepoUrl?: string; settings?: any }): Promise<Project> {
    const response = await this.request<{ project: Project }>(`/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data.project;
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.request(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  }

  async regenerateApiKey(projectId: string): Promise<{ apiKey: string }> {
    const response = await this.request<{ apiKey: string }>(`/projects/${projectId}/regenerate-api-key`, {
      method: 'POST',
    });
    return response.data;
  }

  async regenerateWebhookSecret(projectId: string): Promise<{ webhookSecret: string }> {
    const response = await this.request<{ webhookSecret: string }>(`/projects/${projectId}/regenerate-webhook-secret`, {
      method: 'POST',
    });
    return response.data;
  }

  async importGitHubReleases(projectId: string, githubToken: string): Promise<{ imported: number; skipped: number; total: number }> {
    const response = await this.request<{ imported: number; skipped: number; total: number }>(`/projects/${projectId}/import-github-releases`, {
      method: 'POST',
      body: JSON.stringify({ githubToken }),
    });
    return response.data;
  }

  // Auth methods
  async login(email: string, password: string): Promise<{ user: any; token: string }> {
    const response = await this.request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response.data;
  }

  async register(firstName: string, lastName: string, email: string, password: string, company: string): Promise<{ user: any; token: string }> {
    const response = await this.request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ firstName, lastName, email, password, company }),
    });
    return response.data;
  }

  async getMe(): Promise<any> {
    const response = await this.request<{ user: any }>('/auth/me');
    return response.data.user;
  }

  async updateProfile(data: { firstName?: string; lastName?: string; email?: string; company?: string }): Promise<any> {
    const response = await this.request<{ user: any }>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data.user;
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
      // Also set cookie for consistency
      const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      document.cookie = `authToken=${token};expires=${expires.toUTCString()};path=/;secure;samesite=strict`;
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      // Also clear cookie
      document.cookie = 'authToken=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;secure;samesite=strict';
    }
  }

  getToken() {
    return this.token;
  }

  getBaseURL() {
    return this.baseURL;
  }

  // Analytics methods
  async getAnalytics(dateRange: string = '7days', changelogId?: string, projectId?: string): Promise<AnalyticsResponse> {
    const params = new URLSearchParams({ dateRange });
    if (projectId && projectId !== 'all') {
      params.append('projectId', projectId);
    }
    if (changelogId && changelogId !== 'all') {
      params.append('changelogId', changelogId);
    }
    
    const response = await this.request<AnalyticsResponse>(
      `/analytics/stats?${params.toString()}`
    );
    return response.data;
  }

  async getViewsEngagement(dateRange: string = '7days', changelogId?: string, projectId?: string): Promise<ViewsEngagementResponse> {
    const params = new URLSearchParams({ dateRange });
    if (projectId && projectId !== 'all') {
      params.append('projectId', projectId);
    }
    if (changelogId && changelogId !== 'all') {
      params.append('changelogId', changelogId);
    }
    
    const response = await this.request<ViewsEngagementResponse>(
      `/analytics/views-engagement?${params.toString()}`
    );
    return response.data;
  }

  async trackEvent(projectId: string, eventType: 'view' | 'engagement', changelogId?: string): Promise<void> {
    try {
      await this.request<{ success: boolean }>(
        '/analytics/track',
        {
          method: 'POST',
          body: JSON.stringify({ projectId, eventType, changelogId }),
        }
      );
    } catch (error) {
      // Silently fail - don't disrupt user experience if tracking fails
      console.error('Failed to track event:', error);
    }
  }

  async getChangelogAnalytics(changelogId: string, dateRange: string = '30days'): Promise<ViewsEngagementResponse> {
    const params = new URLSearchParams({ dateRange });
    
    const response = await this.request<ViewsEngagementResponse>(
      `/analytics/changelog/${changelogId}?${params.toString()}`
    );
    return response.data;
  }

  // API Key Management Methods
  
  /**
   * Generate a new API key
   */
  async generateApiKey(data: ApiKeyGenerate): Promise<ApiKeyGenerateResponse> {
    const response = await this.request<ApiKeyGenerateResponse>(
      '/keys/generate',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  }

  /**
   * Get all API keys for the authenticated user
   */
  async getApiKeys(): Promise<ApiKey[]> {
    const response = await this.request<ApiKey[]>('/keys/list');
    return response.data;
  }

  /**
   * Revoke/delete an API key
   */
  async revokeApiKey(keyId: string): Promise<{ message: string }> {
    const response = await this.request<{ message: string }>(
      `/keys/${keyId}`,
      {
        method: 'DELETE',
      }
    );
    return response.data;
  }

  /**
   * Get analytics for a specific API key
   */
  async getApiKeyAnalytics(keyId: string): Promise<ApiKeyAnalytics> {
    const response = await this.request<ApiKeyAnalytics>(`/keys/${keyId}/analytics`);
    return response.data;
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export type { Changelog, Project, CreateProjectData, AllUserChangelogsResponse, CreateChangelogData, UpdateChangelogData, AnalyticsResponse, AnalyticsStats, AnalyticsChanges, AnalyticsTrend, ApiKey, ApiKeyGenerate, ApiKeyGenerateResponse, ApiKeyAnalytics };
