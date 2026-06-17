import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import SettingsContent from "./settings-content";

export default function SettingsPage() {
  return (
    <DashboardShell>
      <Header title="Settings" subtitle="Configure your platform preferences" />
      <SettingsContent />
    </DashboardShell>
  );
}
