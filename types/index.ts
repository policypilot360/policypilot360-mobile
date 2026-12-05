// ─────────────────────────────────────────
// Enums (mirrors Prisma schema)
// ─────────────────────────────────────────

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete' | 'paused';
export type UserRole = 'super_admin' | 'admin' | 'agent' | 'staff';
export type ContactType = 'prospect' | 'client' | 'agent_recruit' | 'agent';
export type ClassType = 'virtual' | 'in_person';
export type ClassStatus = 'draft' | 'published' | 'completed' | 'cancelled';
export type RsvpStatus = 'pending' | 'confirmed' | 'declined' | 'no_show';
export type InviteChannel = 'email' | 'sms';
export type PolicyType = 'insurance' | 'annuity';
export type PolicyStatus = 'active' | 'lapsed' | 'surrendered';
export type ReviewStatus = 'pending' | 'scheduled' | 'completed' | 'missed';
export type ReviewTrigger = 'anniversary' | 'manual';
export type CommChannel = 'email' | 'sms' | 'voice';
export type CommDirection = 'outbound' | 'inbound';
export type CommStatus = 'sent' | 'delivered' | 'failed' | 'received';
export type TemplateCategory = 'class_invite' | 'reminder' | 'follow_up' | 'review_request' | 'recruitment';
export type RecruitStatus = 'lead' | 'contacted' | 'interested' | 'pre_licensing' | 'exam_scheduled' | 'licensed' | 'active' | 'inactive';
export type CampaignType = 'drip' | 'blast';
export type CampaignAudience = 'all' | 'clients' | 'prospects' | 'agents' | 'peer_agency';
export type EnrollmentStatus = 'active' | 'completed' | 'paused' | 'unsubscribed';
export type BookingStatus = 'confirmed' | 'cancelled' | 'completed' | 'no_show';
export type SocialPlatform = 'facebook' | 'instagram' | 'linkedin';

// ─────────────────────────────────────────
// Models
// ─────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  custom_domain?: string;
  logo_url?: string;
  brand_color?: string;
  primary_email?: string;
  primary_phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  subscription_status: SubscriptionStatus;
  subscription_plan?: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  tenant_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  tenant?: Tenant;
}

export interface Contact {
  id: string;
  tenant_id: string;
  type: ContactType;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  date_of_birth?: string;
  anniversary_date?: string;
  source?: string;
  referral_source?: string;
  date_attended?: string;
  status: string;
  notes?: string;
  assigned_to?: string;
  sms_opted_in: boolean;
  deleted_at?: string;
  created_at: string;
  updated_at: string;
  policies?: Policy[];
  assignee?: User;
  _count?: {
    policies: number;
    communications: number;
    annual_reviews: number;
  };
}

export interface Policy {
  id: string;
  tenant_id: string;
  contact_id: string;
  type: PolicyType;
  carrier: string;
  policy_number: string;
  face_value?: number;
  issue_date: string;
  anniversary_date: string;
  renewal_date?: string;
  conversion_due_date?: string;
  status: PolicyStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
  contact?: Contact;
}

export interface Class {
  id: string;
  tenant_id: string;
  title: string;
  type: ClassType;
  location?: string;
  meeting_url?: string;
  scheduled_at: string;
  created_by: string;
  status: ClassStatus;
  video_platform?: string;
  created_at: string;
  updated_at: string;
  creator?: User;
  invitations?: ClassInvitation[];
  _count?: {
    invitations: number;
  };
}

export interface ClassInvitation {
  id: string;
  class_id: string;
  contact_id: string;
  channel: InviteChannel;
  sent_at?: string;
  rsvp_status: RsvpStatus;
  rsvp_at?: string;
  contact?: Contact;
}

export interface AnnualReview {
  id: string;
  tenant_id: string;
  policy_id: string;
  contact_id: string;
  assigned_to?: string;
  scheduled_date?: string;
  status: ReviewStatus;
  notes?: string;
  triggered_by: ReviewTrigger;
  created_at: string;
  updated_at: string;
  policy?: Policy;
  contact?: Contact;
  assignee?: User;
}

export interface Communication {
  id: string;
  tenant_id: string;
  contact_id: string;
  channel: CommChannel;
  direction: CommDirection;
  subject?: string;
  body: string;
  status: CommStatus;
  sent_at: string;
  contact?: Contact;
}

export interface CommunicationTemplate {
  id: string;
  tenant_id: string;
  name: string;
  channel: CommChannel;
  subject?: string;
  body: string;
  category: TemplateCategory;
}

export interface Campaign {
  id: string;
  tenant_id: string;
  interest_id?: string;
  name: string;
  description?: string;
  type: CampaignType;
  audience: CampaignAudience;
  active: boolean;
  created_at: string;
  updated_at: string;
  _count?: {
    emails: number;
    enrollments: number;
  };
}

export interface Newsletter {
  id: string;
  tenant_id: string;
  subject: string;
  body: string;
  status: string;
  scheduled_at?: string;
  sent_at?: string;
  created_at: string;
  _count?: {
    subscribers: number;
  };
}

export interface AgentRecruit {
  id: string;
  tenant_id: string;
  contact_id: string;
  status: RecruitStatus;
  recruited_by?: string;
  license_number?: string;
  licensed_states: string[];
  exam_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  contact?: Contact;
  recruiter?: User;
}

export interface TrainingResource {
  id: string;
  tenant_id: string;
  title: string;
  description?: string;
  url: string;
  category?: string;
  order: number;
}

export interface SocialAccount {
  id: string;
  tenant_id: string;
  platform: SocialPlatform;
  account_name: string;
  connected: boolean;
}

export interface SocialPost {
  id: string;
  tenant_id: string;
  platform: SocialPlatform;
  content: string;
  image_url?: string;
  scheduled_at?: string;
  published_at?: string;
  status: string;
}

export interface EventType {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  duration: number;
  color?: string;
  active: boolean;
}

export interface Booking {
  id: string;
  tenant_id: string;
  event_type_id: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  start_time: string;
  end_time: string;
  status: BookingStatus;
  notes?: string;
  event_type?: EventType;
}

export interface BlogPost {
  id: string;
  tenant_id: string;
  author_id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  scheduled_time?: string;
  published_at?: string;
  wp_post_id?: number;
  wp_post_url?: string;
  seo_title?: string;
  meta_description?: string;
  tags: string[];
  ai_generated: boolean;
  created_at: string;
  updated_at: string;
  author: { full_name: string };
}

export interface SupportTicket {
  id: string;
  tenant_id: string;
  user_id: string;
  type: 'bug' | 'feature' | 'question';
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  screenshot_url?: string;
  created_at: string;
  updated_at: string;
  user?: { full_name: string; email: string };
}

export interface SmsConversation {
  id: string;
  tenant_id: string;
  contact_id: string;
  channel: string;
  last_message_at?: string;
  last_message_preview?: string;
  unread_count: number;
  blocked: boolean;
  contact?: Contact;
  messages?: SmsMessage[];
}

export interface SmsMessage {
  id: string;
  conversation_id: string;
  direction: string;
  body: string;
  from_number: string;
  to_number: string;
  status: string;
  created_at: string;
}

export interface InboxEmail {
  id: string;
  tenant_id: string;
  from_email: string;
  from_name?: string;
  to_email: string;
  subject: string;
  body_text: string;
  body_html?: string;
  status: string;
  read: boolean;
  ai_handled: boolean;
  ai_response?: string;
  escalated: boolean;
  created_at: string;
}

// ─────────────────────────────────────────
// API Response Types
// ─────────────────────────────────────────

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardStats {
  totalContacts: number;
  totalPolicies: number;
  totalClients: number;
  totalProspects: number;
  pendingReviews: number;
  upcomingClasses: number;
  upcomingBookings: number;
  activeCampaigns: number;
  recentCommunications: number;
  unreadInbox: number;
  unreadSms: number;
}
