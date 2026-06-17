"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { CallRecord } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";
import { motion } from "framer-motion";
import { Phone, PhoneCall, PhoneMissed, Clock, PhoneOutgoing } from "lucide-react";
import { useEffect, useState } from "react";

export default function CallingContent() {
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [analytics, setAnalytics] = useState({ totalCalls: 0, answered: 0, missed: 0, avgDuration: "0:00" });
  const [showCallModal, setShowCallModal] = useState(false);
  const [calling, setCalling] = useState(false);
  const [callSuccess, setCallSuccess] = useState(false);
  const [callType, setCallType] = useState<"SIM" | "Internet">("Internet");
  const [loading, setLoading] = useState(true);

  const fetchCalls = async () => {
    const data = await api.calls.list();
    setCalls(data.calls);
    setAnalytics(data.analytics);
    setLoading(false);
  };

  useEffect(() => {
    fetchCalls();
  }, []);

  const analyticsCards = [
    { label: "Total Calls", value: analytics.totalCalls, icon: Phone, color: "from-indigo-500 to-indigo-600" },
    { label: "Answered", value: analytics.answered, icon: PhoneCall, color: "from-emerald-500 to-emerald-600" },
    { label: "Missed", value: analytics.missed, icon: PhoneMissed, color: "from-red-500 to-red-600" },
    { label: "Avg Duration", value: analytics.avgDuration, icon: Clock, color: "from-purple-500 to-purple-600" },
  ];

  const handleMakeCall = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const number = form.get("phone") as string;
    setCalling(true);
    try {
      const { call } = await api.calls.create(number, callType);
      setCalls([call, ...calls]);
      setCallSuccess(true);
      setTimeout(() => {
        setShowCallModal(false);
        setCallSuccess(false);
        fetchCalls();
      }, 1500);
    } finally {
      setCalling(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 rounded-xl shimmer" />)}
        </div>
        <div className="h-96 rounded-xl shimmer" />
      </main>
    );
  }

  return (
    <main className="p-6 space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowCallModal(true)}>
          <PhoneOutgoing className="h-4 w-4" />
          Make Call
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {analyticsCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold">{stat.value}</p>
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

      <Card className="overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold">Call Log</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Number</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Duration</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Agent</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {calls.map((call, i) => (
                <motion.tr key={call.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="border-b border-border/50 transition-colors hover:bg-secondary/30 even:bg-secondary/10">
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(call.date)} {formatTime(call.date)}</td>
                  <td className="px-4 py-3 font-medium">{call.number}</td>
                  <td className="px-4 py-3 text-muted-foreground">{call.duration}</td>
                  <td className="px-4 py-3 text-muted-foreground">{call.agent}</td>
                  <td className="px-4 py-3"><Badge variant="default">{call.callType || "Internet"}</Badge></td>
                  <td className="px-4 py-3"><Badge variant={call.status}>{call.status}</Badge></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showCallModal} onClose={() => setShowCallModal(false)} title="Make a Call" size="sm">
        {callSuccess ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
              <PhoneCall className="h-8 w-8 text-emerald-400" />
            </div>
            <p className="text-lg font-semibold">Call Connected!</p>
            <p className="text-sm text-muted-foreground mt-1">Your call is now in progress</p>
          </div>
        ) : (
          <form onSubmit={handleMakeCall} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="call-type">Call Type</Label>
              <Select id="call-type" value={callType} onChange={(e) => setCallType(e.target.value as "SIM" | "Internet")}>
                <option value="Internet">Internet (VoIP)</option>
                <option value="SIM">SIM Based</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone-number">Phone Number</Label>
              <Input id="phone-number" name="phone" placeholder="+91 XXXXX XXXXX" defaultValue="+91 98765 43210" required />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCallModal(false)}>Cancel</Button>
              <Button type="submit" disabled={calling}>{calling ? "Connecting..." : "Start Call"}</Button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  );
}
