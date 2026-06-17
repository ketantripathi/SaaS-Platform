import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, badRequest } from "@/lib/api-utils";
import { formatLead } from "@/lib/serializers";
import { logActivity, runAutomations } from "@/lib/services";

export async function GET(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const { searchParams } = new URL(req.url);
  const search = (searchParams.get("search") || "").toLowerCase();
  const status = searchParams.get("status");

  const leads = await prisma.lead.findMany({
    where: {
      organizationId: session.orgId,
      ...(status && status !== "all" ? { status } : {}),
    },
    include: { activities: { orderBy: { createdAt: "desc" } } },
    orderBy: { createdAt: "desc" },
  });

  const filtered = search
    ? leads.filter(
        (l) =>
          l.name.toLowerCase().includes(search) ||
          l.company.toLowerCase().includes(search) ||
          l.email.toLowerCase().includes(search)
      )
    : leads;

  return NextResponse.json({ leads: filtered.map(formatLead) });
}

export async function POST(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const body = await req.json();
  const { name, company, email, phone, status } = body;

  if (!name || !company || !email || !phone) {
    return badRequest("Name, company, email, and phone are required");
  }

  const lead = await prisma.lead.create({
    data: {
      name,
      company,
      email,
      phone,
      status: status || "New",
      organizationId: session.orgId,
      activities: {
        create: { type: "Created", description: "Lead created manually" },
      },
    },
    include: { activities: true },
  });

  await logActivity(session.orgId, "lead", "New lead added", `${name} from ${company}`);
  await runAutomations(session.orgId, "lead_created", { leadId: lead.id, leadName: name });

  return NextResponse.json({ lead: formatLead(lead) }, { status: 201 });
}
