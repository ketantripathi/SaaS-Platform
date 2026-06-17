import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, badRequest, forbidden } from "@/lib/api-utils";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const flows = await prisma.chatbotFlow.findMany({
    where: { organizationId: session.orgId },
    orderBy: { createdAt: "asc" },
  });

  const org = await prisma.organization.findUnique({ where: { id: session.orgId } });

  return NextResponse.json({
    flows: flows.map((f) => ({
      id: f.id,
      name: f.name,
      trigger: f.trigger,
      response: f.response,
      enabled: f.enabled,
    })),
    whatsappConfig: {
      apiKey: org?.whatsappApiKey ? "••••••••" + org.whatsappApiKey.slice(-4) : "",
      businessId: org?.whatsappBusinessId || "",
      connected: !!(org?.whatsappApiKey && org?.whatsappBusinessId),
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role === "Agent") return forbidden();

  const body = await req.json();
  const { name, trigger, response } = body;
  if (!name || !trigger || !response) {
    return badRequest("Name, trigger, and response are required");
  }

  const flow = await prisma.chatbotFlow.create({
    data: { name, trigger, response, organizationId: session.orgId },
  });

  return NextResponse.json(
    {
      flow: {
        id: flow.id,
        name: flow.name,
        trigger: flow.trigger,
        response: flow.response,
        enabled: flow.enabled,
      },
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role !== "Admin") {
    return NextResponse.json({ error: "Only admins can update WhatsApp API config" }, { status: 403 });
  }

  const body = await req.json();
  await prisma.organization.update({
    where: { id: session.orgId },
    data: {
      ...(body.whatsappApiKey !== undefined && { whatsappApiKey: body.whatsappApiKey }),
      ...(body.whatsappBusinessId !== undefined && { whatsappBusinessId: body.whatsappBusinessId }),
    },
  });

  return NextResponse.json({ success: true });
}
