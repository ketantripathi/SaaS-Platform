import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, notFound } from "@/lib/api-utils";
import { formatLead } from "@/lib/serializers";
import { logActivity, runAutomations } from "@/lib/services";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const { id } = await params;
  const lead = await prisma.lead.findFirst({
    where: { id, organizationId: session.orgId },
    include: { activities: { orderBy: { createdAt: "desc" } } },
  });

  if (!lead) return notFound("Lead not found");
  return NextResponse.json({ lead: formatLead(lead) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.lead.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!existing) return notFound("Lead not found");

  const lead = await prisma.lead.update({
    where: { id },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.company !== undefined && { company: body.company }),
      ...(body.email !== undefined && { email: body.email }),
      ...(body.phone !== undefined && { phone: body.phone }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.notes !== undefined && { notes: body.notes }),
    },
    include: { activities: { orderBy: { createdAt: "desc" } } },
  });

  if (body.status && body.status !== existing.status) {
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        type: "Status",
        description: `Status changed to ${body.status}`,
      },
    });
    await logActivity(
      session.orgId,
      "lead",
      "Lead status updated",
      `${lead.name} moved to ${body.status}`
    );
    if (body.status === "Qualified") {
      await runAutomations(session.orgId, "lead_qualified", {
        leadId: id,
        leadName: lead.name,
      });
    }
  }

  const refreshed = await prisma.lead.findUnique({
    where: { id },
    include: { activities: { orderBy: { createdAt: "desc" } } },
  });

  return NextResponse.json({ lead: formatLead(refreshed!) });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const { id } = await params;
  const existing = await prisma.lead.findFirst({
    where: { id, organizationId: session.orgId },
  });
  if (!existing) return notFound("Lead not found");

  if (session.role === "Agent") {
    return NextResponse.json({ error: "Agents cannot delete leads" }, { status: 403 });
  }

  await prisma.lead.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
