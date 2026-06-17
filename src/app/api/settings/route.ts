import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse } from "@/lib/api-utils";
import { whatsappTemplates } from "@/lib/services";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const org = await prisma.organization.findUnique({
    where: { id: session.orgId },
  });

  if (!org) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  return NextResponse.json({
    settings: {
      companyName: org.name,
      timezone: org.timezone,
      logoUrl: org.logoUrl,
      brandColor: org.brandColor,
      apiKey: org.apiKey,
      webhookUrl: org.webhookUrl,
      whatsappApiKey: org.whatsappApiKey,
      whatsappBusinessId: org.whatsappBusinessId,
      aiEnabled: org.aiEnabled,
      subscriptionPlan: org.subscriptionPlan,
    },
    templates: whatsappTemplates,
  });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role !== "Admin") {
    return NextResponse.json({ error: "Only admins can update settings" }, { status: 403 });
  }

  const body = await req.json();

  const org = await prisma.organization.update({
    where: { id: session.orgId },
    data: {
      ...(body.companyName !== undefined && { name: body.companyName }),
      ...(body.timezone !== undefined && { timezone: body.timezone }),
      ...(body.logoUrl !== undefined && { logoUrl: body.logoUrl }),
      ...(body.brandColor !== undefined && { brandColor: body.brandColor }),
      ...(body.webhookUrl !== undefined && { webhookUrl: body.webhookUrl }),
      ...(body.whatsappApiKey !== undefined && { whatsappApiKey: body.whatsappApiKey }),
      ...(body.whatsappBusinessId !== undefined && { whatsappBusinessId: body.whatsappBusinessId }),
      ...(body.aiEnabled !== undefined && { aiEnabled: body.aiEnabled }),
    },
  });

  return NextResponse.json({
    settings: {
      companyName: org.name,
      timezone: org.timezone,
      logoUrl: org.logoUrl,
      brandColor: org.brandColor,
      apiKey: org.apiKey,
      webhookUrl: org.webhookUrl,
      whatsappApiKey: org.whatsappApiKey,
      whatsappBusinessId: org.whatsappBusinessId,
      aiEnabled: org.aiEnabled,
      subscriptionPlan: org.subscriptionPlan,
    },
  });
}
