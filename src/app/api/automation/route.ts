import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse } from "@/lib/api-utils";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const rules = await prisma.automationRule.findMany({
    where: { organizationId: session.orgId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    rules: rules.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      trigger: r.trigger,
      action: r.action,
      enabled: r.enabled,
      isAiPowered: r.isAiPowered,
    })),
  });
}
