class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error || "Request failed", res.status);
  }

  return data as T;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: { id: string; name: string; email: string; role: string; avatar: string; organization: string } }>(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify({ email, password }) }
      ),
    logout: () => request("/api/auth/logout", { method: "POST" }),
    me: () =>
      request<{ user: { id: string; name: string; email: string; role: string; avatar: string; organization: string } }>(
        "/api/auth/me"
      ),
  },

  dashboard: {
    get: () =>
      request<{
        stats: { totalLeads: number; activeCalls: number; unreadWhatsApp: number; revenue: number };
        recentActivity: { id: string; type: string; title: string; description: string; time: string }[];
      }>("/api/dashboard"),
  },

  leads: {
    list: (search?: string, status?: string) => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const qs = params.toString();
      return request<{ leads: import("./types").Lead[] }>(`/api/leads${qs ? `?${qs}` : ""}`);
    },
    create: (data: { name: string; company: string; email: string; phone: string; status?: string }) =>
      request<{ lead: import("./types").Lead }>("/api/leads", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<import("./types").Lead>) =>
      request<{ lead: import("./types").Lead }>(`/api/leads/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request(`/api/leads/${id}`, { method: "DELETE" }),
  },

  calls: {
    list: () =>
      request<{
        calls: import("./types").CallRecord[];
        analytics: { totalCalls: number; answered: number; missed: number; avgDuration: string };
      }>("/api/calls"),
    create: (number: string, callType: "SIM" | "Internet" = "Internet") =>
      request<{ call: import("./types").CallRecord }>("/api/calls", {
        method: "POST",
        body: JSON.stringify({ number, callType }),
      }),
  },

  chats: {
    list: () => request<{ chats: import("./types").WhatsAppChat[] }>("/api/chats"),
    markRead: (id: string) =>
      request(`/api/chats/${id}`, { method: "PATCH" }),
    sendMessage: (id: string, text: string) =>
      request<{ chat: import("./types").WhatsAppChat }>(`/api/chats/${id}/messages`, {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
  },

  automation: {
    list: () => request<{ rules: import("./types").AutomationRule[] }>("/api/automation"),
    toggle: (id: string, enabled: boolean) =>
      request<{ rule: import("./types").AutomationRule }>(`/api/automation/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled }),
      }),
  },

  billing: {
    get: () =>
      request<{
        plans: import("./types").BillingPlan[];
        invoices: import("./types").Invoice[];
      }>("/api/billing"),
    subscribe: (planId: string) =>
      request<{ invoice: import("./types").Invoice; message: string }>("/api/billing/subscribe", {
        method: "POST",
        body: JSON.stringify({ planId }),
      }),
  },

  team: {
    list: () =>
      request<{
        members: import("./types").TeamMember[];
        permissions: { feature: string; admin: boolean; manager: boolean; agent: boolean }[];
      }>("/api/team"),
    create: (data: { name: string; email: string; role: string }) =>
      request<{ member: import("./types").TeamMember }>("/api/team", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  settings: {
    get: () =>
      request<{
        settings: import("./types").OrgSettings;
        templates: { id: string; name: string; content: string }[];
      }>("/api/settings"),
    update: (data: Partial<import("./types").OrgSettings & { companyName: string }>) =>
      request<{ settings: import("./types").OrgSettings }>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  ai: {
    get: () =>
      request<{
        aiEnabled: boolean;
        interactions: { id: string; prompt: string; response: string; context: string; time: string }[];
        capabilities: string[];
      }>("/api/ai"),
    ask: (prompt: string, context?: string) =>
      request<{ interaction: { id: string; prompt: string; response: string; time: string } }>("/api/ai", {
        method: "POST",
        body: JSON.stringify({ prompt, context }),
      }),
  },

  chatbot: {
    get: () =>
      request<{
        flows: import("./types").ChatbotFlow[];
        whatsappConfig: { apiKey: string; businessId: string; connected: boolean };
      }>("/api/chatbot"),
    create: (data: { name: string; trigger: string; response: string }) =>
      request<{ flow: import("./types").ChatbotFlow }>("/api/chatbot", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    toggle: (id: string, enabled: boolean) =>
      request<{ flow: import("./types").ChatbotFlow }>(`/api/chatbot/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled }),
      }),
  },

  admin: {
    get: () =>
      request<{
        organization: { name: string; plan: string; status: string; aiEnabled: boolean };
        stats: { leads: number; calls: number; chats: number; automations: number; invoices: number };
        users: { id: string; name: string; email: string; role: string; status: string }[];
      }>("/api/admin"),
  },
};

export { ApiError };
