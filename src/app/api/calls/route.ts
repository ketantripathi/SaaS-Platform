import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, badRequest } from "@/lib/api-utils";
import { formatCall } from "@/lib/serializers";
import { logActivity, runAutomations } from "@/lib/services";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const calls = await prisma.callRecord.findMany({
    where: { organizationId: session.orgId },
    include: { agent: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const allCalls = await prisma.callRecord.findMany({
    where: { organizationId: session.orgId },
  });

  const answered = allCalls.filter((c) => c.status === "Answered").length;
  const missed = allCalls.filter((c) => c.status === "Missed").length;

  const answeredCalls = allCalls.filter((c) => c.status === "Answered" && c.duration !== "0:00");
  let avgDuration = "0:00";
  if (answeredCalls.length > 0) {
    const totalSecs = answeredCalls.reduce((sum, c) => {
      const [min, sec] = c.duration.split(":").map(Number);
      return sum + min * 60 + (sec || 0);
    }, 0);
    const avg = Math.floor(totalSecs / answeredCalls.length);
    avgDuration = `${Math.floor(avg / 60)}:${String(avg % 60).padStart(2, "0")}`;
  }

  return NextResponse.json({
    calls: calls.map(formatCall),
    analytics: {
      totalCalls: allCalls.length,
      answered,
      missed,
      avgDuration,
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const body = await req.json();
  const { number, callType = "Internet" } = body;
  if (!number) return badRequest("Phone number is required");
  if (!["SIM", "Internet"].includes(callType)) {
    return badRequest("callType must be SIM or Internet");
  }

  const statuses = ["Answered", "Missed", "Voicemail"] as const;
  const status = statuses[Math.floor(Math.random() * 2)] as string;
  const durations = ["1:30", "2:45", "4:12", "6:30", "0:00"];
  const duration = status === "Answered" ? durations[Math.floor(Math.random() * 4)] : "0:00";

  const call = await prisma.callRecord.create({
    data: {
      number,
      duration,
      status,
      callType,
      agentId: session.userId,
      organizationId: session.orgId,
    },
    include: { agent: true },
  });

  await logActivity(
    session.orgId,
    "call",
    status === "Answered" ? "Call completed" : "Call missed",
    `${duration} call to ${number} — ${status}`
  );

  if (status === "Missed") {
    await runAutomations(session.orgId, "call_missed", { callId: call.id });
  }

  return NextResponse.json({ call: formatCall(call) }, { status: 201 });
}
