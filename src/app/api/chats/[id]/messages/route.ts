import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, notFound, badRequest } from "@/lib/api-utils";
import { formatChat } from "@/lib/serializers";
import { runChatbotResponse } from "@/lib/ai";
import { logActivity } from "@/lib/services";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const { id } = await params;
  const body = await req.json();
  const { text } = body;

  if (!text?.trim()) return badRequest("Message text is required");

  const chat = await prisma.whatsAppChat.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!chat) return notFound("Chat not found");

  await prisma.whatsAppMessage.create({
    data: { text: text.trim(), outgoing: true, chatId: id },
  });

  await prisma.whatsAppChat.update({
    where: { id },
    data: { lastMessage: text.trim(), updatedAt: new Date() },
  });

  await logActivity(
    session.orgId,
    "whatsapp",
    "WhatsApp message sent",
    `Message sent to ${chat.contactName}`
  );

  // Simulate chatbot auto-reply for demo (when message contains trigger keywords)
  const botReply = await runChatbotResponse(text.trim(), session.orgId);
  if (botReply && chat.botEnabled !== false) {
    await prisma.whatsAppMessage.create({
      data: { text: botReply, outgoing: true, isBot: true, chatId: id },
    });
    await prisma.whatsAppChat.update({
      where: { id },
      data: { lastMessage: botReply, updatedAt: new Date() },
    });
  }

  const updated = await prisma.whatsAppChat.findUnique({
    where: { id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ chat: formatChat(updated!) });
}
