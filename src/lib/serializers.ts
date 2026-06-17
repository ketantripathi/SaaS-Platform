import { Prisma } from "@prisma/client";

type LeadWithActivities = Prisma.LeadGetPayload<{ include: { activities: true } }>;

export function formatLead(lead: LeadWithActivities) {
  return {
    id: lead.id,
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    status: lead.status,
    date: lead.createdAt.toISOString().split("T")[0],
    notes: lead.notes,
    activities: lead.activities.map((a) => ({
      id: a.id,
      type: a.type,
      description: a.description,
      date: a.createdAt.toISOString(),
    })),
    followUp:
      lead.followUpDate && lead.followUpNote
        ? { date: lead.followUpDate, note: lead.followUpNote }
        : null,
  };
}

export function formatCall(
  call: Prisma.CallRecordGetPayload<{ include: { agent: true } }>
) {
  return {
    id: call.id,
    date: call.createdAt.toISOString(),
    number: call.number,
    duration: call.duration,
    agent: call.agent.name,
    status: call.status,
    callType: call.callType,
  };
}

export function formatChat(
  chat: Prisma.WhatsAppChatGetPayload<{ include: { messages: true } }>
) {
  const lastMsg = chat.messages[chat.messages.length - 1];
  return {
    id: chat.id,
    contactName: chat.contactName,
    phone: chat.phone,
    lastMessage: chat.lastMessage,
    time: (lastMsg?.createdAt || chat.updatedAt).toISOString(),
    unread: chat.unread,
    messages: chat.messages.map((m) => ({
      id: m.id,
      text: m.text,
      time: m.createdAt.toISOString(),
      outgoing: m.outgoing,
    })),
  };
}

export function formatUser(user: Prisma.UserGetPayload<object>) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || user.name.split(" ").map((n) => n[0]).join("").slice(0, 2),
    status: user.status,
  };
}

export function formatInvoice(inv: Prisma.InvoiceGetPayload<object>) {
  return {
    id: inv.invoiceNumber,
    date: inv.createdAt.toISOString().split("T")[0],
    amount: inv.amount,
    status: inv.status,
    plan: inv.plan,
  };
}
