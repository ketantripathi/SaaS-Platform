"use client";

import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { api } from "@/lib/api";
import { AutomationRule } from "@/lib/types";
import { motion } from "framer-motion";
import { Zap, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

export default function AutomationContent() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.automation.list().then((data) => {
      setRules(data.rules);
      setLoading(false);
    });
  }, []);

  const toggleRule = async (id: string, enabled: boolean) => {
    const { rule } = await api.automation.toggle(id, enabled);
    setRules(rules.map((r) => (r.id === id ? rule : r)));
  };

  if (loading) {
    return <main className="p-6 space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-32 rounded-xl shimmer" />)}</main>;
  }

  return (
    <main className="p-6 space-y-6">
      <Card className="bg-primary/5 border-primary/20">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Workflow Automations</p>
            <p className="text-xs text-muted-foreground">Automate repetitive tasks to save time and improve response rates</p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {rules.map((rule, i) => (
          <motion.div key={rule.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className={rule.enabled ? "border-primary/20" : ""}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-semibold">{rule.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${rule.enabled ? "bg-emerald-500/20 text-emerald-400" : "bg-secondary text-muted-foreground"}`}>
                      {rule.enabled ? "Active" : "Inactive"}
                    </span>
                    {rule.isAiPowered && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">AI</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{rule.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-secondary px-2.5 py-1.5 font-medium">{rule.trigger}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="rounded-md bg-primary/10 px-2.5 py-1.5 font-medium text-primary">{rule.action}</span>
                  </div>
                </div>
                <Toggle enabled={rule.enabled} onChange={(enabled) => toggleRule(rule.id, enabled)} label={`Toggle ${rule.name}`} />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
