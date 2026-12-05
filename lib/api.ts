import { supabase } from './supabase';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://app.policypilot360.com';

type RequestMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface RequestOptions {
  method?: RequestMethod;
  body?: Record<string, unknown>;
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const { data: { session } } = await supabase.auth.getSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }
    return headers;
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${API_URL}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      });
    }
    return url.toString();
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, params } = options;
    const headers = await this.getAuthHeaders();
    const url = this.buildUrl(path, params);

    console.log(`[API] ${method} ${path}`, { hasAuth: !!headers['Authorization'] });

    const config: RequestInit = {
      method,
      headers,
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, config);

      console.log(`[API] ${method} ${path} -> ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.error || errorData.message || `Request failed: ${response.status}`;
        console.error(`[API] Error: ${msg}`);
        throw new Error(msg);
      }

      if (response.status === 204) {
        return {} as T;
      }

      return response.json();
    } catch (error) {
      console.error(`[API] ${method} ${path} FAILED:`, (error as Error).message);
      throw error;
    }
  }

  // Convenience methods
  get<T>(path: string, params?: Record<string, string | number | boolean | undefined>) {
    return this.request<T>(path, { method: 'GET', params });
  }

  post<T>(path: string, body?: Record<string, unknown>) {
    return this.request<T>(path, { method: 'POST', body });
  }

  patch<T>(path: string, body?: Record<string, unknown>) {
    return this.request<T>(path, { method: 'PATCH', body });
  }

  put<T>(path: string, body?: Record<string, unknown>) {
    return this.request<T>(path, { method: 'PUT', body });
  }

  delete<T>(path: string) {
    return this.request<T>(path, { method: 'DELETE' });
  }
}

export const api = new ApiClient();

// ─────────────────────────────────────────
// Domain-Specific API Functions
// ─────────────────────────────────────────

import type {
  Contact, Policy, Class, AnnualReview, Communication,
  CommunicationTemplate, Campaign, Newsletter, AgentRecruit,
  TrainingResource, SocialPost, EventType, Booking,
  SmsConversation, InboxEmail, DashboardStats, User, Tenant,
} from '@/types';

// Dashboard
export const fetchDashboardStats = () => api.get<DashboardStats>('/api/dashboard/stats');

// User & Tenant
export const fetchCurrentUser = () => api.get<User>('/api/user/me');
export const fetchTenant = async () => {
  const res = await api.get<{ tenant: Tenant }>('/api/settings/tenant');
  return res.tenant;
};
export const updateTenant = (data: Partial<Tenant>) => api.patch<Tenant>('/api/settings/tenant', data as Record<string, unknown>);

// Contacts
export const fetchContacts = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ contacts: Contact[]; total: number }>('/api/contacts', params);
export const fetchContact = async (id: string) => {
  const res = await api.get<{ contact: Contact }>(`/api/contacts/${id}`);
  return res.contact;
};
export const createContact = (data: Partial<Contact>) => api.post<Contact>('/api/contacts', data as Record<string, unknown>);
export const updateContact = (id: string, data: Partial<Contact>) => api.patch<Contact>(`/api/contacts/${id}`, data as Record<string, unknown>);
export const deleteContact = (id: string) => api.delete(`/api/contacts/${id}`);

// Policies
export const fetchPolicies = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ policies: Policy[] }>('/api/policies', params);
export const fetchPolicy = async (id: string) => {
  const res = await api.get<{ policy: Policy }>(`/api/policies/${id}`);
  return res.policy;
};
export const createPolicy = (data: Partial<Policy>) => api.post<Policy>('/api/policies', data as Record<string, unknown>);
export const updatePolicy = (id: string, data: Partial<Policy>) => api.patch<Policy>(`/api/policies/${id}`, data as Record<string, unknown>);
export const deletePolicy = (id: string) => api.delete(`/api/policies/${id}`);

// Classes
export const fetchClasses = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ classes: Class[] }>('/api/classes', params);
export const fetchClass = async (id: string) => {
  const res = await api.get<{ class: Class }>(`/api/classes/${id}`);
  return (res as any).class;
};
export const createClass = (data: Partial<Class>) => api.post<Class>('/api/classes', data as Record<string, unknown>);
export const updateClass = (id: string, data: Partial<Class>) => api.patch<Class>(`/api/classes/${id}`, data as Record<string, unknown>);

// Annual Reviews
export const fetchReviews = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ reviews: AnnualReview[] }>('/api/reviews', params);
export const fetchReview = async (id: string) => {
  const res = await api.get<{ review: AnnualReview }>(`/api/reviews/${id}`);
  return res.review;
};
export const updateReview = (id: string, data: Partial<AnnualReview>) => api.patch<AnnualReview>(`/api/reviews/${id}`, data as Record<string, unknown>);

// Communications
export const fetchCommunications = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ communications: Communication[]; total: number }>('/api/communications', params);
export const sendEmail = (data: Record<string, unknown>) => api.post('/api/communications/email', data);
export const sendSms = (data: Record<string, unknown>) => api.post('/api/communications/sms', data);

// Templates
export const fetchTemplates = async () => {
  const res = await api.get<{ templates: CommunicationTemplate[] }>('/api/templates');
  return res.templates;
};
export const createTemplate = (data: Partial<CommunicationTemplate>) => api.post<CommunicationTemplate>('/api/templates', data as Record<string, unknown>);

// Campaigns
export const fetchCampaigns = () => api.get<{ campaigns: Campaign[] }>('/api/campaigns');
export const fetchCampaign = async (id: string) => {
  const res = await api.get<{ campaign: Campaign }>(`/api/campaigns/${id}`);
  return res.campaign;
};
export const createCampaign = (data: Partial<Campaign>) => api.post<Campaign>('/api/campaigns', data as Record<string, unknown>);
export const updateCampaign = (id: string, data: Partial<Campaign>) => api.patch<Campaign>(`/api/campaigns/${id}`, data as Record<string, unknown>);

// Newsletters
export const fetchNewsletters = () => api.get<{ newsletters: Newsletter[] }>('/api/newsletters');
export const fetchNewsletter = async (id: string) => {
  const res = await api.get<{ newsletter: Newsletter }>(`/api/newsletters/${id}`);
  return res.newsletter;
};
export const createNewsletter = (data: Partial<Newsletter>) => api.post<Newsletter>('/api/newsletters', data as Record<string, unknown>);

// Recruits
export const fetchRecruits = () => api.get<{ recruits: AgentRecruit[] }>('/api/recruits');
export const fetchRecruit = async (id: string) => {
  const res = await api.get<{ recruit: AgentRecruit }>(`/api/recruits/${id}`);
  return res.recruit;
};
export const updateRecruit = (id: string, data: Partial<AgentRecruit>) => api.patch<AgentRecruit>(`/api/recruits/${id}`, data as Record<string, unknown>);

// Training
export const fetchTrainingResources = async () => {
  const res = await api.get<{ resources: TrainingResource[] }>('/api/training');
  return (res as any).resources || (res as any).training || [];
};

// Blog
export const fetchBlogPosts = () => api.get<{ posts: import('@/types').BlogPost[] }>('/api/blog');
export const fetchBlogPost = async (id: string) => {
  const res = await api.get<{ post: import('@/types').BlogPost }>(`/api/blog/${id}`);
  return res.post;
};

// Support Tickets
export const fetchSupportTickets = () => api.get<{ tickets: import('@/types').SupportTicket[] }>('/api/support');
export const createSupportTicket = (data: Partial<import('@/types').SupportTicket>) =>
  api.post<{ ticket: import('@/types').SupportTicket }>('/api/support', data as Record<string, unknown>);

// Social
export const fetchSocialPosts = () => api.get<{ posts: SocialPost[] }>('/api/social/posts');
export const createSocialPost = (data: Partial<SocialPost>) => api.post<SocialPost>('/api/social/posts', data as Record<string, unknown>);

// Bookings
export const fetchEventTypes = async () => {
  const res = await api.get<{ eventTypes: EventType[] }>('/api/event-types');
  return res.eventTypes;
};
export const fetchBookings = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ bookings: Booking[]; timezone?: string }>('/api/bookings', params);

// SMS
export const fetchSmsConversations = async () => {
  const res = await api.get<{ conversations: SmsConversation[] }>('/api/sms/conversations');
  return res.conversations;
};
export const fetchSmsConversation = async (id: string) => {
  const res = await api.get<{ conversation: SmsConversation }>(`/api/sms/conversations/${id}`);
  return res.conversation;
};
export const sendSmsMessage = (conversationId: string, body: string) =>
  api.post(`/api/sms/conversations/${conversationId}/messages`, { body });

// Inbox
export const fetchInboxEmails = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get<{ emails: InboxEmail[] }>('/api/inbox', params);
export const fetchInboxEmail = async (id: string) => {
  const res = await api.get<{ email: InboxEmail }>(`/api/inbox/${id}`);
  return res.email;
};
export const markInboxRead = (id: string) => api.patch(`/api/inbox/${id}`, { status: 'needs_response' });

// Agents (team members)
export const fetchAgents = async () => {
  const res = await api.get<{ agents: User[] } | User[]>('/api/agents');
  return Array.isArray(res) ? res : (res as any).agents || (res as any).users || [];
};
