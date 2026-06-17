import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, badRequest } from "@/lib/api-utils";
import { generateAiResponse } from "@/lib/ai";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const [interactions, org] = await Promise.all([
    prisma.aiInteraction.findMany({
      where: { organizationId: session.orgId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.organization.findUnique({ where: { id: session.orgId } }),
  ]);

  return NextResponse.json({
    aiEnabled: org?.aiEnabled ?? true,
    interactions: interactions.map((i) => ({
      id: i.id,
      prompt: i.prompt,
      response: i.response,
      context: i.context,
      time: i.createdAt.toISOString(),
    })),
    capabilities: [
      "Lead scoring & prioritization",
      "Smart follow-up suggestions",
      "Call summary generation",
      "WhatsApp reply drafting",
      "Workflow automation recommendations",
    ],
  });
}

export async function POST(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const body = await req.json();
  const { prompt, context = "" } = body;
  if (!prompt?.trim()) return badRequest("Prompt is required");

  const response = await generateAiResponse(prompt, session.orgId);

  const interaction = await prisma.aiInteraction.create({
    data: {
      prompt: prompt.trim(),
      response,
      context,
      organizationId: session.orgId,
      userId: session.userId,
    },
  });

  return NextResponse.json({
    interaction: {
      id: interaction.id,
      prompt: interaction.prompt,
      response: interaction.response,
      time: interaction.createdAt.toISOString(),
    },
  });
}
