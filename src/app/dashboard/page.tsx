import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import DashboardContent from "./dashboard-content";

export default function DashboardPage() {
  return (
    <DashboardShell>
      <Header title="Dashboard" subtitle="Overview of your business activity" />
      <DashboardContent />
    </DashboardShell>
  );
}
