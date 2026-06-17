import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse } from "@/lib/api-utils";
import { formatChat } from "@/lib/serializers";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const chats = await prisma.whatsAppChat.findMany({
    where: { organizationId: session.orgId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ chats: chats.map(formatChat) });
}
