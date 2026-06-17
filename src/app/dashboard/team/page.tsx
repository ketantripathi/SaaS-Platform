import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import TeamContent from "./team-content";

export default function TeamPage() {
  return (
    <DashboardShell>
      <Header title="Team" subtitle="Manage team members and permissions" />
      <TeamContent />
    </DashboardShell>
  );
}
