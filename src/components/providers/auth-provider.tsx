"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import { CurrentUser } from "@/lib/types";
import { useRouter, usePathname } from "next/navigation";

interface AuthContextType {
  user: CurrentUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  logout: async () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refresh = async () => {
    try {
      const { user: u } = await api.auth.me();
      setUser(u as CurrentUser);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    if (pathname === "/login") {
      setLoading(false);
      return;
    }
    refresh().finally(() => setLoading(false));
  }, [pathname]);

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
