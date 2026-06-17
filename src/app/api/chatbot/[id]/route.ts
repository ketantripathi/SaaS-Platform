import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, notFound, forbidden } from "@/lib/api-utils";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role === "Agent") return forbidden();

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.chatbotFlow.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!existing) return notFound("Flow not found");

  const flow = await prisma.chatbotFlow.update({
    where: { id },
    data: {
      ...(body.enabled !== undefined && { enabled: body.enabled }),
      ...(body.name !== undefined && { name: body.name }),
      ...(body.trigger !== undefined && { trigger: body.trigger }),
      ...(body.response !== undefined && { response: body.response }),
    },
  });

  return NextResponse.json({
    flow: {
      id: flow.id,
      name: flow.name,
      trigger: flow.trigger,
      response: flow.response,
      enabled: flow.enabled,
    },
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role !== "Admin") return forbidden();

  const { id } = await params;
  const existing = await prisma.chatbotFlow.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!existing) return notFound("Flow not found");

  await prisma.chatbotFlow.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
