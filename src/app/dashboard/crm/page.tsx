import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import CRMContent from "./crm-content";

export default function CRMPage() {
  return (
    <DashboardShell>
      <Header title="CRM" subtitle="Manage and track your leads" />
      <CRMContent />
    </DashboardShell>
  );
}
