import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, notFound } from "@/lib/api-utils";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const { id } = await params;
  const chat = await prisma.whatsAppChat.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!chat) return notFound("Chat not found");

  await prisma.whatsAppChat.update({
    where: { id },
    data: { unread: 0 },
  });

  return NextResponse.json({ success: true });
}
