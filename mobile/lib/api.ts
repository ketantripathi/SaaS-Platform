// Change to your machine IP when testing on physical device
// e.g. http://192.168.1.5:3000
export const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...options?.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data as T;
}

export const mobileApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { name: string; role: string } }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  dashboard: () => request<{ stats: { totalLeads: number; activeCalls: number; unreadWhatsApp: number; revenue: number } }>("/api/dashboard"),
  leads: () => request<{ leads: { id: string; name: string; company: string; status: string }[] }>("/api/leads"),
  calls: () => request<{ calls: { id: string; number: string; status: string; callType: string }[] }>("/api/calls"),
  chats: () => request<{ chats: { id: string; contactName: string; lastMessage: string; unread: number }[] }>("/api/chats"),
};
