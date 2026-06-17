import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, notFound } from "@/lib/api-utils";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role === "Agent") {
    return NextResponse.json({ error: "Agents cannot manage automations" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.automationRule.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!existing) return notFound("Rule not found");

  const rule = await prisma.automationRule.update({
    where: { id },
    data: { enabled: body.enabled },
  });

  return NextResponse.json({
    rule: {
      id: rule.id,
      name: rule.name,
      description: rule.description,
      trigger: rule.trigger,
      action: rule.action,
      enabled: rule.enabled,
      isAiPowered: rule.isAiPowered,
    },
  });
}
