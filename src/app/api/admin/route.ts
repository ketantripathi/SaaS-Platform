import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, forbidden } from "@/lib/api-utils";
import { billingPlans } from "@/lib/services";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role !== "Admin") return forbidden();

  const org = await prisma.organization.findUnique({
    where: { id: session.orgId },
    include: {
      users: { orderBy: { createdAt: "asc" } },
      _count: {
        select: {
          leads: true,
          calls: true,
          chats: true,
          automations: true,
          invoices: true,
        },
      },
    },
  });

  if (!org) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  return NextResponse.json({
    organization: {
      name: org.name,
      plan: org.subscriptionPlan,
      status: org.subscriptionStatus,
      aiEnabled: org.aiEnabled,
      brandColor: org.brandColor,
      createdAt: org.createdAt.toISOString(),
    },
    stats: org._count,
    users: org.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
    })),
    plans: billingPlans,
  });
}
