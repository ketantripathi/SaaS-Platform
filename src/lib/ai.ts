import { prisma } from "@/lib/db";

const MOCK_RESPONSES: Record<string, string> = {
  default:
    "Based on your CRM data, I recommend prioritizing qualified leads for follow-up this week. Your conversion rate is trending upward.",
  leads:
    "You have leads across New, Contacted, and Qualified stages. Focus on moving Contacted leads to Qualified with a demo call.",
  calls:
    "Your call analytics show a healthy answer rate. Consider enabling the missed-call automation to recover lost opportunities.",
  whatsapp:
    "WhatsApp engagement is strong. Enable chatbot flows for after-hours inquiries to improve response time.",
  automation:
    "Your AI-powered automations can save ~4 hours/week. Enable Round Robin assignment for faster lead distribution.",
};

export async function generateAiResponse(prompt: string, orgId: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are EnvisionStudio AI assistant for a CRM + Calling + WhatsApp SaaS platform. Give concise, actionable business advice.",
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 300,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.choices?.[0]?.message?.content || MOCK_RESPONSES.default;
      }
    } catch {
      // fall through to mock
    }
  }

  const lower = prompt.toLowerCase();
  if (lower.includes("lead")) return MOCK_RESPONSES.leads;
  if (lower.includes("call")) return MOCK_RESPONSES.calls;
  if (lower.includes("whatsapp")) return MOCK_RESPONSES.whatsapp;
  if (lower.includes("automat")) return MOCK_RESPONSES.automation;

  const [leadCount, callCount] = await Promise.all([
    prisma.lead.count({ where: { organizationId: orgId } }),
    prisma.callRecord.count({ where: { organizationId: orgId } }),
  ]);

  return `You currently have ${leadCount} leads and ${callCount} calls logged. ${MOCK_RESPONSES.default}`;
}

export async function runChatbotResponse(
  message: string,
  orgId: string
): Promise<string | null> {
  const flows = await prisma.chatbotFlow.findMany({
    where: { organizationId: orgId, enabled: true },
  });

  const lower = message.toLowerCase();
  for (const flow of flows) {
    if (lower.includes(flow.trigger.toLowerCase())) {
      return flow.response;
    }
  }

  if (lower.includes("hello") || lower.includes("hi")) {
    return "Hello! Thanks for reaching out. How can we help you today?";
  }
  if (lower.includes("price") || lower.includes("pricing")) {
    return "Our plans start at ₹2,999/month. Would you like a detailed quote?";
  }
  if (lower.includes("demo")) {
    return "We'd love to show you a demo! Please share your preferred date and time.";
  }

  return null;
}
