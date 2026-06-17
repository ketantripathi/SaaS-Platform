import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Header } from "@/components/layout/header";
import WhatsAppContent from "./whatsapp-content";

export default function WhatsAppPage() {
  return (
    <DashboardShell>
      <Header title="WhatsApp Inbox" subtitle="Manage conversations and broadcasts" />
      <WhatsAppContent />
    </DashboardShell>
  );
}
