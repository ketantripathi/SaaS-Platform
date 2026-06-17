import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import AIContent from "./ai-content";

export default function AIPage() {
  return (
    <DashboardShell>
      <Header title="AI Automation" subtitle="AI-powered insights and smart automations" />
      <AIContent />
    </DashboardShell>
  );
}
