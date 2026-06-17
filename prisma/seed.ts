import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.aiInteraction.deleteMany();
  await prisma.chatbotFlow.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.whatsAppMessage.deleteMany();
  await prisma.whatsAppChat.deleteMany();
  await prisma.leadActivity.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.callRecord.deleteMany();
  await prisma.automationRule.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const org = await prisma.organization.create({
    data: {
      name: "EnvisionStudio",
      timezone: "Asia/Kolkata",
      brandColor: "#6366f1",
      apiKey: "evs_live_sk_demo_key_placeholder",
      whatsappApiKey: "demo_whatsapp_token",
      whatsappBusinessId: "1234567890",
      aiEnabled: true,
      subscriptionPlan: "Professional",
      subscriptionStatus: "active",
    },
  });

  const password = await bcrypt.hash("password123", 10);

  const users = await Promise.all([
    prisma.user.create({
      data: { email: "amit@envisionstudio.in", password, name: "Amit Kumar", role: "Admin", avatar: "AK", organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "sneha@envisionstudio.in", password, name: "Sneha Rao", role: "Agent", avatar: "SR", organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "raj@envisionstudio.in", password, name: "Raj Patel", role: "Agent", avatar: "RP", organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "neha@envisionstudio.in", password, name: "Neha Sharma", role: "Manager", avatar: "NS", organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "karan@envisionstudio.in", password, name: "Karan Malhotra", role: "Agent", avatar: "KM", status: "Inactive", organizationId: org.id },
    }),
  ]);

  const [amit, sneha, raj] = users;

  const leadsData = [
    { name: "Priya Sharma", company: "TechNova Solutions", email: "priya@technova.in", phone: "+91 98765 43210", status: "New", notes: "Interested in enterprise plan. Referred by existing client.", followUpDate: "2025-06-18", followUpNote: "Send product brochure via WhatsApp", daysAgo: 0 },
    { name: "Rahul Mehta", company: "GreenLeaf Retail", email: "rahul@greenleaf.com", phone: "+91 87654 32109", status: "Contacted", notes: "Had a 15-min discovery call. Needs pricing for 10 agents.", followUpDate: "2025-06-19", followUpNote: "Follow up on pricing proposal", daysAgo: 1 },
    { name: "Ananya Patel", company: "BrightPath Education", email: "ananya@brightpath.edu", phone: "+91 76543 21098", status: "Qualified", notes: "Ready to sign. Decision maker confirmed.", followUpDate: "2025-06-20", followUpNote: "Product demo at 3 PM", daysAgo: 2 },
    { name: "Vikram Singh", company: "Singh & Associates", email: "vikram@singhassoc.in", phone: "+91 65432 10987", status: "Qualified", notes: "Legal firm — needs CRM + calling integration.", daysAgo: 3 },
    { name: "Kavita Reddy", company: "HealthFirst Clinics", email: "kavita@healthfirst.in", phone: "+91 54321 09876", status: "Contacted", notes: "Healthcare vertical. HIPAA compliance questions.", followUpDate: "2025-06-18", followUpNote: "Check compliance questions", daysAgo: 4 },
    { name: "Arjun Desai", company: "Desai Logistics", email: "arjun@desailogistics.com", phone: "+91 43210 98765", status: "New", notes: "Inbound from LinkedIn campaign.", followUpDate: "2025-06-17", followUpNote: "First outreach call", daysAgo: 5 },
    { name: "Meera Iyer", company: "Iyer Textiles", email: "meera@iyertextiles.in", phone: "+91 32109 87654", status: "Lost", notes: "Budget constraints. May revisit Q3.", daysAgo: 7 },
    { name: "Sanjay Gupta", company: "Gupta Real Estate", email: "sanjay@guptare.com", phone: "+91 21098 76543", status: "Contacted", notes: "Real estate CRM use case. Wants WhatsApp integration.", followUpDate: "2025-06-21", followUpNote: "Send case study", daysAgo: 8 },
    { name: "Deepa Nair", company: "Nair Consulting", email: "deepa@nairconsulting.in", phone: "+91 10987 65432", status: "New", notes: "Consulting firm with 5-person sales team.", followUpDate: "2025-06-19", followUpNote: "Intro call", daysAgo: 9 },
    { name: "Rohit Khanna", company: "Khanna Motors", email: "rohit@khannamotors.in", phone: "+91 99887 76655", status: "Qualified", notes: "Auto dealership — 20 agents needed.", followUpDate: "2025-06-22", followUpNote: "Contract review meeting", daysAgo: 10 },
  ];

  for (const l of leadsData) {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - l.daysAgo);
    await prisma.lead.create({
      data: {
        name: l.name,
        company: l.company,
        email: l.email,
        phone: l.phone,
        status: l.status,
        notes: l.notes,
        followUpDate: l.followUpDate,
        followUpNote: l.followUpNote,
        organizationId: org.id,
        createdAt,
        activities: {
          create: [{ type: "Created", description: "Lead created", createdAt }],
        },
      },
    });
  }

  const callsData = [
    { number: "+91 87654 32109", duration: "4:12", status: "Answered", callType: "Internet", agentId: amit.id, hoursAgo: 2 },
    { number: "+91 76543 21098", duration: "0:00", status: "Missed", callType: "SIM", agentId: sneha.id, hoursAgo: 3 },
    { number: "+91 98765 43210", duration: "2:45", status: "Answered", callType: "SIM", agentId: amit.id, hoursAgo: 4 },
    { number: "+91 65432 10987", duration: "6:30", status: "Answered", callType: "Internet", agentId: raj.id, hoursAgo: 30 },
    { number: "+91 87654 32109", duration: "15:00", status: "Answered", callType: "Internet", agentId: amit.id, hoursAgo: 32 },
    { number: "+91 54321 09876", duration: "0:00", status: "Missed", callType: "SIM", agentId: sneha.id, hoursAgo: 35 },
    { number: "+91 43210 98765", duration: "3:18", status: "Answered", callType: "SIM", agentId: raj.id, hoursAgo: 38 },
    { number: "+91 76543 21098", duration: "8:22", status: "Answered", callType: "Internet", agentId: amit.id, hoursAgo: 55 },
    { number: "+91 32109 87654", duration: "1:05", status: "Voicemail", callType: "SIM", agentId: sneha.id, hoursAgo: 58 },
    { number: "+91 21098 76543", duration: "5:40", status: "Answered", callType: "Internet", agentId: raj.id, hoursAgo: 62 },
    { number: "+91 65432 10987", duration: "22:00", status: "Answered", callType: "Internet", agentId: amit.id, hoursAgo: 80 },
    { number: "+91 10987 65432", duration: "0:00", status: "Missed", callType: "SIM", agentId: sneha.id, hoursAgo: 85 },
    { number: "+91 54321 09876", duration: "7:15", status: "Answered", callType: "SIM", agentId: raj.id, hoursAgo: 100 },
    { number: "+91 43210 98765", duration: "4:50", status: "Answered", callType: "Internet", agentId: amit.id, hoursAgo: 120 },
    { number: "+91 99887 76655", duration: "30:00", status: "Answered", callType: "Internet", agentId: sneha.id, hoursAgo: 130 },
    { number: "+91 87654 32109", duration: "0:00", status: "Missed", callType: "SIM", agentId: raj.id, hoursAgo: 135 },
    { number: "+91 32109 87654", duration: "2:30", status: "Answered", callType: "SIM", agentId: amit.id, hoursAgo: 150 },
    { number: "+91 21098 76543", duration: "5:00", status: "Answered", callType: "Internet", agentId: sneha.id, hoursAgo: 170 },
    { number: "+91 10987 65432", duration: "0:45", status: "Voicemail", callType: "SIM", agentId: raj.id, hoursAgo: 190 },
    { number: "+91 99887 76655", duration: "30:00", status: "Answered", callType: "Internet", agentId: amit.id, hoursAgo: 210 },
  ];

  for (const c of callsData) {
    const createdAt = new Date();
    createdAt.setHours(createdAt.getHours() - c.hoursAgo);
    await prisma.callRecord.create({
      data: { number: c.number, duration: c.duration, status: c.status, callType: c.callType, agentId: c.agentId, organizationId: org.id, createdAt },
    });
  }

  const chatsData = [
    {
      contactName: "Ananya Patel", phone: "+91 76543 21098", unread: 2,
      messages: [
        { text: "Hi! I saw your platform demo video. Very impressive!", outgoing: false, minsAgo: 90 },
        { text: "Thank you Ananya! I'd be happy to walk you through a live demo.", outgoing: true, minsAgo: 85 },
        { text: "Can we schedule a demo?", outgoing: false, minsAgo: 75 },
      ],
    },
    {
      contactName: "Sanjay Gupta", phone: "+91 21098 76543", unread: 0,
      messages: [
        { text: "Hi Sanjay, here's our WhatsApp integration overview.", outgoing: true, minsAgo: 10000 },
        { text: "Thanks for the feature overview!", outgoing: false, minsAgo: 9995 },
      ],
    },
    {
      contactName: "Priya Sharma", phone: "+91 98765 43210", unread: 1,
      messages: [
        { text: "Hi Priya! Welcome to EnvisionStudio. How can we help you today?", outgoing: true, minsAgo: 65 },
        { text: "Looking forward to hearing from you", outgoing: false, minsAgo: 60 },
      ],
    },
    {
      contactName: "Kavita Reddy", phone: "+91 54321 09876", unread: 0,
      messages: [
        { text: "Hi Kavita, I've sent the compliance docs to your email.", outgoing: true, minsAgo: 5000 },
        { text: "Got it, will review the docs", outgoing: false, minsAgo: 4970 },
      ],
    },
    {
      contactName: "Rohit Khanna", phone: "+91 99887 76655", unread: 0,
      messages: [
        { text: "Great demo today Rohit! I'll send the contract by EOD.", outgoing: true, minsAgo: 15000 },
        { text: "Perfect, see you on the 22nd!", outgoing: false, minsAgo: 14970 },
      ],
    },
    {
      contactName: "Deepa Nair", phone: "+91 10987 65432", unread: 3,
      messages: [
        { text: "Hi Deepa! Thanks for your interest in EnvisionStudio.", outgoing: true, minsAgo: 8000 },
        { text: "What are your team pricing tiers?", outgoing: false, minsAgo: 7970 },
      ],
    },
    {
      contactName: "Arjun Desai", phone: "+91 43210 98765", unread: 1,
      messages: [
        { text: "Hi Arjun! Saw you downloaded our logistics case study.", outgoing: true, minsAgo: 6000 },
        { text: "Interested in the logistics CRM module", outgoing: false, minsAgo: 5970 },
      ],
    },
    {
      contactName: "Meera Iyer", phone: "+91 32109 87654", unread: 0,
      messages: [
        { text: "Hi Meera, just checking in on our proposal.", outgoing: true, minsAgo: 12000 },
        { text: "We'll revisit in Q3, thanks", outgoing: false, minsAgo: 11970 },
      ],
    },
  ];

  for (const ch of chatsData) {
    const lastMsg = ch.messages[ch.messages.length - 1];
    const updatedAt = new Date();
    updatedAt.setMinutes(updatedAt.getMinutes() - lastMsg.minsAgo);
    await prisma.whatsAppChat.create({
      data: {
        contactName: ch.contactName,
        phone: ch.phone,
        lastMessage: lastMsg.text,
        unread: ch.unread,
        organizationId: org.id,
        updatedAt,
        messages: {
          create: ch.messages.map((m) => {
            const createdAt = new Date();
            createdAt.setMinutes(createdAt.getMinutes() - m.minsAgo);
            return { text: m.text, outgoing: m.outgoing, createdAt };
          }),
        },
      },
    });
  }

  await prisma.automationRule.createMany({
    data: [
      { name: "Qualified Lead WhatsApp", description: "When lead status changes to Qualified → Send WhatsApp template", trigger: "Lead status → Qualified", action: "Send WhatsApp template: Demo Invitation", enabled: true, isAiPowered: true, organizationId: org.id },
      { name: "Missed Call Follow-up", description: "When call is missed → Send follow-up email", trigger: "Call status → Missed", action: "Send email: Follow-up Reminder", enabled: true, isAiPowered: false, organizationId: org.id },
      { name: "New Lead Assignment", description: "When new lead is added → Assign to agent Round Robin", trigger: "New lead created", action: "Assign to next available agent (Round Robin)", enabled: false, isAiPowered: true, organizationId: org.id },
    ],
  });

  await prisma.chatbotFlow.createMany({
    data: [
      { name: "Greeting", trigger: "hello", response: "Hello! Welcome to EnvisionStudio. How can we assist you today?", enabled: true, organizationId: org.id },
      { name: "Pricing Inquiry", trigger: "price", response: "Our plans start at ₹2,999/month. Would you like a detailed quote?", enabled: true, organizationId: org.id },
      { name: "Demo Request", trigger: "demo", response: "We'd love to schedule a demo! Please share your preferred date and time.", enabled: true, organizationId: org.id },
      { name: "Support", trigger: "help", response: "Our support team is available 9 AM–6 PM IST. Describe your issue and we'll get back shortly.", enabled: true, organizationId: org.id },
    ],
  });

  await prisma.aiInteraction.create({
    data: {
      prompt: "Which leads should I prioritize this week?",
      response: "Focus on 3 Qualified leads (Ananya Patel, Vikram Singh, Rohit Khanna) — they are closest to conversion.",
      context: "dashboard",
      organizationId: org.id,
      userId: amit.id,
    },
  });

  const invoices = [
    { invoiceNumber: "INV-2025-006", amount: 7999, status: "Paid", plan: "Professional", monthsAgo: 0 },
    { invoiceNumber: "INV-2025-005", amount: 7999, status: "Paid", plan: "Professional", monthsAgo: 1 },
    { invoiceNumber: "INV-2025-004", amount: 7999, status: "Paid", plan: "Professional", monthsAgo: 2 },
    { invoiceNumber: "INV-2025-003", amount: 2999, status: "Paid", plan: "Starter", monthsAgo: 3 },
    { invoiceNumber: "INV-2025-002", amount: 2999, status: "Paid", plan: "Starter", monthsAgo: 4 },
    { invoiceNumber: "INV-2025-001", amount: 2999, status: "Paid", plan: "Starter", monthsAgo: 5 },
  ];

  for (const inv of invoices) {
    const createdAt = new Date();
    createdAt.setMonth(createdAt.getMonth() - inv.monthsAgo);
    await prisma.invoice.create({
      data: { invoiceNumber: inv.invoiceNumber, amount: inv.amount, status: inv.status, plan: inv.plan, organizationId: org.id, createdAt },
    });
  }

  const activities = [
    { type: "lead", title: "New lead added", description: "Priya Sharma from TechNova Solutions", hoursAgo: 1 },
    { type: "call", title: "Call completed", description: "4:12 min call with Rahul Mehta — Answered", hoursAgo: 2 },
    { type: "whatsapp", title: "WhatsApp message received", description: "Ananya Patel: Can we schedule a demo?", hoursAgo: 3 },
    { type: "automation", title: "Automation triggered", description: "Follow-up email sent for missed call", hoursAgo: 4 },
    { type: "lead", title: "Lead status updated", description: "Vikram Singh moved to Qualified", hoursAgo: 5 },
  ];

  for (const a of activities) {
    const createdAt = new Date();
    createdAt.setHours(createdAt.getHours() - a.hoursAgo);
    await prisma.activityLog.create({
      data: { type: a.type, title: a.title, description: a.description, organizationId: org.id, createdAt },
    });
  }

  console.log("Seed complete!");
  console.log("Login: amit@envisionstudio.in / password123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
