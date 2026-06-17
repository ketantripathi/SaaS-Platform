"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import { BillingPlan, Invoice } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, CreditCard } from "lucide-react";
import { useEffect, useState } from "react";

export default function BillingContent() {
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.billing.get().then((data) => {
      setPlans(data.plans);
      setInvoices(data.invoices);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setProcessing(true);
    try {
      const { invoice } = await api.billing.subscribe(selectedPlan);
      setInvoices([invoice, ...invoices]);
      setSuccess(true);
      setTimeout(() => { setSelectedPlan(null); setSuccess(false); }, 2000);
    } finally {
      setProcessing(false);
    }
  };

  const plan = plans.find((p) => p.id === selectedPlan);

  if (loading) {
    return <main className="p-6 space-y-8"><div className="grid gap-6 md:grid-cols-3">{[1,2,3].map(i => <div key={i} className="h-80 rounded-xl shimmer" />)}</div></main>;
  }

  return (
    <main className="p-6 space-y-8">
      <div>
        <h2 className="text-lg font-semibold mb-4">Choose Your Plan</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className={cn("relative h-full flex flex-col", p.popular && "border-primary shadow-lg shadow-indigo-500/10")}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-white">Most Popular</span>}
                <h3 className="text-xl font-bold">{p.name}</h3>
                <div className="mt-3">
                  <span className="text-3xl font-bold">{formatCurrency(p.price)}</span>
                  <span className="text-muted-foreground">/{p.period}</span>
                </div>
                <ul className="mt-6 space-y-3 flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button className="w-full mt-6" variant={p.popular ? "primary" : "outline"} onClick={() => setSelectedPlan(p.id)}>Subscribe</Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-border"><h2 className="text-lg font-semibold">Invoice History</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Invoice</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Plan</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Amount</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50 transition-colors hover:bg-secondary/30 even:bg-secondary/10">
                  <td className="px-4 py-3 font-medium">{inv.id}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(inv.date)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{inv.plan}</td>
                  <td className="px-4 py-3">{formatCurrency(inv.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={inv.status === "Paid" ? "success" : inv.status === "Pending" ? "warning" : "danger"}>{inv.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!selectedPlan} onClose={() => { setSelectedPlan(null); setSuccess(false); }} title={success ? "Payment Successful" : `Subscribe to ${plan?.name}`}>
        {success ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
              <Check className="h-8 w-8 text-emerald-400" />
            </div>
            <p className="text-lg font-semibold">Subscription Activated!</p>
            <p className="text-sm text-muted-foreground mt-1">You are now subscribed to the {plan?.name} plan</p>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-4">
            <div className="rounded-lg bg-secondary/50 p-4 text-center">
              <p className="text-2xl font-bold">{plan && formatCurrency(plan.price)}</p>
              <p className="text-sm text-muted-foreground">per {plan?.period}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="card">Card Number</Label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="card" placeholder="4242 4242 4242 4242" className="pl-9" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="expiry">Expiry</Label><Input id="expiry" placeholder="MM/YY" required /></div>
              <div className="space-y-2"><Label htmlFor="cvc">CVC</Label><Input id="cvc" placeholder="123" required /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setSelectedPlan(null)}>Cancel</Button>
              <Button type="submit" disabled={processing}>{processing ? "Processing..." : "Pay Now"}</Button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  );
}
