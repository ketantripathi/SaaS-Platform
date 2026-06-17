import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import BillingContent from "./billing-content";

export default function BillingPage() {
  return (
    <DashboardShell>
      <Header title="Billing" subtitle="Manage your subscription and invoices" />
      <BillingContent />
    </DashboardShell>
  );
}
