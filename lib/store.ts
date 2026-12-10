import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { supabase } from './supabase';
import { api } from './api';
import type { User, Tenant, DashboardStats } from '@/types';
import type { Session } from '@supabase/supabase-js';

// ─────────────────────────────────────────
// Auth Store
// ─────────────────────────────────────────

interface AuthState {
  session: Session | null;
  user: User | null;
  tenant: Tenant | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  initialize: () => Promise<void>;
  setSession: (session: Session | null) => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loadUserProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  tenant: null,
  isLoading: true,
  isAuthenticated: false,

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      set({ session, isAuthenticated: !!session });
      if (session) {
        await get().loadUserProfile();
      }
    } catch (error) {
      console.error('Auth init error:', error);
    } finally {
      set({ isLoading: false });
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, isAuthenticated: !!session });
      if (session) {
        get().loadUserProfile();
      } else {
        set({ user: null, tenant: null });
      }
    });
  },

  setSession: (session) => {
    set({ session, isAuthenticated: !!session });
  },

  signInWithEmail: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  signUpWithEmail: async (email, password, fullName) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, tenant: null, isAuthenticated: false });
  },

  deleteAccount: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error('Not authenticated');

    const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://app.policypilot360.com';
    const response = await fetch(`${API_URL}/api/user/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to delete account');
    }

    // Clean up local auth state
    await supabase.auth.signOut();
    set({ session: null, user: null, tenant: null, isAuthenticated: false });
  },

  resetPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  loadUserProfile: async () => {
    try {
      const user = await api.get<User>('/api/user/me');
      const tenantRes = await api.get<{ tenant: Tenant }>('/api/settings/tenant');
      set({ user, tenant: tenantRes.tenant });
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  },
}));

// ─────────────────────────────────────────
// Dashboard Store
// ─────────────────────────────────────────

interface DashboardState {
  stats: DashboardStats | null;
  isLoading: boolean;
  error: string | null;
  fetchStats: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: null,
  isLoading: false,
  error: null,

  fetchStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const stats = await api.get<DashboardStats>('/api/dashboard/stats');
      set({ stats });
    } catch (error) {
      set({ error: (error as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },
}));

// ─────────────────────────────────────────
// Contact Labels Store (persisted locally)
// ─────────────────────────────────────────

type BadgeVariant = 'success' | 'info' | 'warning' | 'secondary' | 'destructive';

export interface ContactLabelConfig {
  label: string;
  variant: BadgeVariant;
}

export interface ContactLabelsState {
  labels: Record<string, ContactLabelConfig>;
  filterLabels: { key: string; label: string }[];
  isLoaded: boolean;

  initialize: () => Promise<void>;
  updateLabel: (key: string, label: string) => void;
  updateVariant: (key: string, variant: BadgeVariant) => void;
  updateFilterLabel: (key: string, label: string) => void;
  resetDefaults: () => void;
}

const DEFAULT_BADGE_LABELS: Record<string, ContactLabelConfig> = {
  client: { label: 'Client', variant: 'success' },
  prospect: { label: 'Prospect', variant: 'info' },
  agent_recruit: { label: 'Recruit', variant: 'warning' },
  agent: { label: 'Agent', variant: 'secondary' },
};

const DEFAULT_FILTER_LABELS = [
  { key: 'all', label: 'All' },
  { key: 'client', label: 'Clients' },
  { key: 'prospect', label: 'Prospects' },
  { key: 'agent', label: 'Agents' },
];

const LABELS_STORAGE_KEY = 'policypilot_contact_labels';

async function loadLabelsFromStorage(): Promise<{
  labels: Record<string, ContactLabelConfig>;
  filterLabels: { key: string; label: string }[];
} | null> {
  try {
    let raw: string | null = null;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        raw = window.localStorage.getItem(LABELS_STORAGE_KEY);
      }
    } else {
      raw = await SecureStore.getItemAsync(LABELS_STORAGE_KEY);
    }
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

async function saveLabelsToStorage(data: {
  labels: Record<string, ContactLabelConfig>;
  filterLabels: { key: string; label: string }[];
}) {
  try {
    const raw = JSON.stringify(data);
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(LABELS_STORAGE_KEY, raw);
      }
    } else {
      await SecureStore.setItemAsync(LABELS_STORAGE_KEY, raw);
    }
  } catch {}
}

export const useContactLabelsStore = create<ContactLabelsState>((set, get) => ({
  labels: DEFAULT_BADGE_LABELS,
  filterLabels: DEFAULT_FILTER_LABELS,
  isLoaded: false,

  initialize: async () => {
    const saved = await loadLabelsFromStorage();
    if (saved) {
      set({
        labels: { ...DEFAULT_BADGE_LABELS, ...saved.labels },
        filterLabels: saved.filterLabels || DEFAULT_FILTER_LABELS,
        isLoaded: true,
      });
    } else {
      set({ isLoaded: true });
    }
  },

  updateLabel: (key, label) => {
    const { labels, filterLabels } = get();
    const newLabels = { ...labels, [key]: { ...labels[key], label } };
    const newFilterLabels = filterLabels.map((f) =>
      f.key === key ? { ...f, label } : f
    );
    set({ labels: newLabels, filterLabels: newFilterLabels });
    saveLabelsToStorage({ labels: newLabels, filterLabels: newFilterLabels });
  },

  updateVariant: (key, variant) => {
    const { labels, filterLabels } = get();
    const newLabels = { ...labels, [key]: { ...labels[key], variant } };
    set({ labels: newLabels });
    saveLabelsToStorage({ labels: newLabels, filterLabels });
  },

  updateFilterLabel: (key, label) => {
    const { labels, filterLabels } = get();
    const newFilterLabels = filterLabels.map((f) =>
      f.key === key ? { ...f, label } : f
    );
    set({ filterLabels: newFilterLabels });
    saveLabelsToStorage({ labels, filterLabels: newFilterLabels });
  },

  resetDefaults: () => {
    set({ labels: DEFAULT_BADGE_LABELS, filterLabels: DEFAULT_FILTER_LABELS });
    saveLabelsToStorage({ labels: DEFAULT_BADGE_LABELS, filterLabels: DEFAULT_FILTER_LABELS });
  },
}));
