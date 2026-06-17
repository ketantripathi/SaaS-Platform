"use client";

import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { formatCurrency, formatTime } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Users,
  Phone,
  MessageCircle,
  IndianRupee,
  UserPlus,
  PhoneCall,
  MessageSquare,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

const activityIcons: Record<string, typeof UserPlus> = {
  lead: UserPlus,
  call: PhoneCall,
  whatsapp: MessageSquare,
  automation: Zap,
};

export default function DashboardContent() {
  const [stats, setStats] = useState({ totalLeads: 0, activeCalls: 0, unreadWhatsApp: 0, revenue: 0 });
  const [recentActivity, setRecentActivity] = useState<{ id: string; type: string; title: string; description: string; time: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.dashboard.get().then((data) => {
      setStats(data.stats);
      setRecentActivity(data.recentActivity);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Leads", value: stats.totalLeads.toString(), icon: Users, color: "from-blue-500 to-blue-600" },
    { label: "Active Calls", value: stats.activeCalls.toString(), icon: Phone, color: "from-emerald-500 to-emerald-600" },
    { label: "Unread WhatsApp", value: stats.unreadWhatsApp.toString(), icon: MessageCircle, color: "from-green-500 to-green-600" },
    { label: "Revenue", value: formatCurrency(stats.revenue), icon: IndianRupee, color: "from-purple-500 to-purple-600" },
  ];

  if (loading) {
    return (
      <main className="p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl shimmer" />
          ))}
        </div>
        <div className="h-64 rounded-xl shimmer" />
      </main>
    );
  }

  return (
    <main className="p-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {recentActivity.map((item, i) => {
            const Icon = activityIcons[item.type] || UserPlus;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="flex items-start gap-4 rounded-lg p-3 transition-colors hover:bg-secondary/50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatTime(item.time)}
                </span>
              </motion.div>
            );
          })}
        </div>
      </Card>
    </main>
  );
}
