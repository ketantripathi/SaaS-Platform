"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { Building2, Users, Phone, MessageCircle, Workflow, Shield } from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminContent() {
  const [data, setData] = useState<{
    organization: { name: string; plan: string; status: string; aiEnabled: boolean };
    stats: { leads: number; calls: number; chats: number; automations: number; invoices: number };
    users: { id: string; name: string; email: string; role: string; status: string }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.admin.get()
      .then(setData)
      .catch(() => setError("Admin access required"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="p-6"><div className="h-96 rounded-xl shimmer" /></main>;
  if (error || !data) {
    return (
      <main className="p-6">
        <Card className="p-8 text-center">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">{error || "Unable to load admin panel"}</p>
        </Card>
      </main>
    );
  }

  const statCards = [
    { label: "Leads", value: data.stats.leads, icon: Users },
    { label: "Calls", value: data.stats.calls, icon: Phone },
    { label: "Chats", value: data.stats.chats, icon: MessageCircle },
    { label: "Automations", value: data.stats.automations, icon: Workflow },
    { label: "Invoices", value: data.stats.invoices, icon: Workflow },
  ];

  return (
    <main className="p-6 space-y-6">
      <Card className="bg-primary/5 border-primary/20">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            <div>
              <h2 className="text-xl font-bold">{data.organization.name}</h2>
              <p className="text-sm text-muted-foreground">Organization Admin Panel</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant="success">{data.organization.plan}</Badge>
            <Badge variant={data.organization.status === "active" ? "success" : "warning"}>
              {data.organization.status}
            </Badge>
            {data.organization.aiEnabled && <Badge variant="default">AI Enabled</Badge>}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-2xl font-bold mt-1">{s.value}</p>
                  </div>
                  <Icon className="h-5 w-5 text-primary" />
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="font-semibold">Team Members ({data.users.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u.id} className="border-b border-border/50 even:bg-secondary/10">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3"><Badge>{u.role}</Badge></td>
                  <td className="px-4 py-3"><Badge variant={u.status === "Active" ? "success" : "default"}>{u.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
