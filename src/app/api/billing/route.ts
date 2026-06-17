import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse } from "@/lib/api-utils";
import { billingPlans } from "@/lib/services";
import { formatInvoice } from "@/lib/serializers";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role === "Agent" || session.role === "Manager") {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const invoices = await prisma.invoice.findMany({
    where: { organizationId: session.orgId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    plans: billingPlans,
    invoices: invoices.map(formatInvoice),
  });
}
