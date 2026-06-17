import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import AutomationContent from "./automation-content";

export default function AutomationPage() {
  return (
    <DashboardShell>
      <Header title="Automation" subtitle="Configure workflow rules" />
      <AutomationContent />
    </DashboardShell>
  );
}
