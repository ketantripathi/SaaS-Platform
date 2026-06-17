export type LeadStatus = "New" | "Contacted" | "Qualified" | "Lost";
export type CallStatus = "Answered" | "Missed" | "Voicemail";
export type UserRole = "Admin" | "Agent" | "Manager";

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: LeadStatus;
  date: string;
  notes: string;
  activities: { id: string; type: string; description: string; date: string }[];
  followUp: { date: string; note: string } | null;
}

export interface CallRecord {
  id: string;
  date: string;
  number: string;
  duration: string;
  agent: string;
  status: CallStatus;
  callType: "SIM" | "Internet";
}

export interface WhatsAppMessage {
  id: string;
  text: string;
  time: string;
  outgoing: boolean;
}

export interface WhatsAppChat {
  id: string;
  contactName: string;
  phone: string;
  lastMessage: string;
  time: string;
  unread: number;
  messages: WhatsAppMessage[];
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: string;
  action: string;
  enabled: boolean;
  isAiPowered?: boolean;
}

export interface ChatbotFlow {
  id: string;
  name: string;
  trigger: string;
  response: string;
  enabled: boolean;
}

export interface BillingPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular?: boolean;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "Paid" | "Pending" | "Failed";
  plan: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  status: "Active" | "Inactive";
}

export interface ActivityItem {
  id: string;
  type: "lead" | "call" | "whatsapp" | "automation";
  title: string;
  description: string;
  time: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  organization: string;
}

export interface OrgSettings {
  companyName: string;
  timezone: string;
  logoUrl: string | null;
  brandColor: string;
  apiKey: string | null;
  webhookUrl: string | null;
  whatsappApiKey?: string | null;
  whatsappBusinessId?: string | null;
  aiEnabled?: boolean;
  subscriptionPlan?: string;
}
