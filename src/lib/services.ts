import { prisma } from "@/lib/db";

export async function logActivity(
  orgId: string,
  type: string,
  title: string,
  description: string
) {
  await prisma.activityLog.create({
    data: { organizationId: orgId, type, title, description },
  });
}

export async function runAutomations(
  orgId: string,
  event: "lead_qualified" | "call_missed" | "lead_created",
  context: { leadId?: string; callId?: string; leadName?: string }
) {
  const rules = await prisma.automationRule.findMany({
    where: { organizationId: orgId, enabled: true },
  });

  for (const rule of rules) {
    if (event === "lead_qualified" && rule.trigger.includes("Qualified")) {
      await logActivity(
        orgId,
        "automation",
        "Automation triggered",
        `${rule.name}: WhatsApp template sent to ${context.leadName || "lead"}`
      );
    }
    if (event === "call_missed" && rule.trigger.includes("Missed")) {
      await logActivity(
        orgId,
        "automation",
        "Automation triggered",
        `${rule.name}: Follow-up email sent for missed call`
      );
    }
    if (event === "lead_created" && rule.trigger.includes("New lead")) {
      const agents = await prisma.user.findMany({
        where: { organizationId: orgId, role: "Agent", status: "Active" },
        orderBy: { createdAt: "asc" },
      });
      if (agents.length > 0 && context.leadId) {
        const lastAssigned = await prisma.lead.findFirst({
          where: { organizationId: orgId, assignedToId: { not: null } },
          orderBy: { createdAt: "desc" },
        });
        const lastIndex = lastAssigned?.assignedToId
          ? agents.findIndex((a) => a.id === lastAssigned.assignedToId)
          : -1;
        const nextAgent = agents[(lastIndex + 1) % agents.length];
        await prisma.lead.update({
          where: { id: context.leadId },
          data: { assignedToId: nextAgent.id },
        });
        await logActivity(
          orgId,
          "automation",
          "Lead assigned",
          `${context.leadName} assigned to ${nextAgent.name} (Round Robin)`
        );
      }
    }
  }
}

export const billingPlans = [
  {
    id: "starter",
    name: "Starter",
    price: 2999,
    period: "month",
    features: [
      "Up to 3 agents",
      "500 calls/month",
      "WhatsApp Business API",
      "Basic CRM",
      "Email support",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    price: 7999,
    period: "month",
    popular: true,
    features: [
      "Up to 10 agents",
      "2,000 calls/month",
      "WhatsApp + Templates",
      "Advanced CRM + Automations",
      "Call recording",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 19999,
    period: "month",
    features: [
      "Unlimited agents",
      "Unlimited calls",
      "Full WhatsApp suite",
      "AI-powered insights",
      "White-label branding",
      "Dedicated account manager",
      "Custom integrations",
    ],
  },
];

export const permissions = [
  { feature: "CRM - View Leads", admin: true, manager: true, agent: true },
  { feature: "CRM - Edit Leads", admin: true, manager: true, agent: true },
  { feature: "CRM - Delete Leads", admin: true, manager: true, agent: false },
  { feature: "Calling - Make Calls", admin: true, manager: true, agent: true },
  { feature: "WhatsApp - Send Messages", admin: true, manager: true, agent: true },
  { feature: "WhatsApp - Broadcasts", admin: true, manager: true, agent: false },
  { feature: "Automations - Manage", admin: true, manager: true, agent: false },
  { feature: "Billing - View", admin: true, manager: false, agent: false },
  { feature: "Team - Manage", admin: true, manager: false, agent: false },
  { feature: "Settings - Branding", admin: true, manager: false, agent: false },
];

export const whatsappTemplates = [
  { id: "t1", name: "Welcome Message", content: "Hi {{name}}! Welcome to {{company}}. We're excited to have you on board!" },
  { id: "t2", name: "Follow-up Reminder", content: "Hi {{name}}, just following up on our conversation. Do you have any questions?" },
  { id: "t3", name: "Demo Invitation", content: "Hi {{name}}! We'd love to show you a live demo. Reply with your preferred time slot." },
  { id: "t4", name: "Payment Reminder", content: "Hi {{name}}, your invoice #{{invoice}} is due. Please complete payment at your earliest convenience." },
  { id: "t5", name: "Thank You", content: "Thank you for choosing us, {{name}}! Our team is here to support you." },
];
