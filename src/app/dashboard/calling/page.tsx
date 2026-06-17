import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import CallingContent from "./calling-content";

export default function CallingPage() {
  return (
    <DashboardShell>
      <Header title="Calling" subtitle="Manage calls and view analytics" />
      <CallingContent />
    </DashboardShell>
  );
}
