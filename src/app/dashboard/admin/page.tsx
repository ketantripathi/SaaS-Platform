import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import AdminContent from "./admin-content";

export default function AdminPage() {
  return (
    <DashboardShell>
      <Header title="Admin Panel" subtitle="Organization overview and multi-user management" />
      <AdminContent />
    </DashboardShell>
  );
}
