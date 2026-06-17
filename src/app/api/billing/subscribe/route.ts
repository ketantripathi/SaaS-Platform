import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, badRequest } from "@/lib/api-utils";
import { billingPlans } from "@/lib/services";
import { formatInvoice } from "@/lib/serializers";

export async function POST(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role !== "Admin") {
    return NextResponse.json({ error: "Only admins can manage billing" }, { status: 403 });
  }

  const body = await req.json();
  const { planId } = body;
  if (!planId) return badRequest("Plan ID is required");

  const plan = billingPlans.find((p) => p.id === planId);
  if (!plan) return badRequest("Invalid plan");

  const count = await prisma.invoice.count({ where: { organizationId: session.orgId } });
  const invoiceNumber = `INV-2025-${String(count + 1).padStart(3, "0")}`;

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      amount: plan.price,
      status: "Paid",
      plan: plan.name,
      organizationId: session.orgId,
    },
  });

  return NextResponse.json({
    invoice: formatInvoice(invoice),
    message: `Subscribed to ${plan.name} plan`,
  });
}
