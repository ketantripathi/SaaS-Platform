import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, isErrorResponse, badRequest } from "@/lib/api-utils";
import { permissions } from "@/lib/services";
import { formatUser } from "@/lib/serializers";
import { hashPassword } from "@/lib/password";

export async function GET() {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  const members = await prisma.user.findMany({
    where: { organizationId: session.orgId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    members: members.map(formatUser),
    permissions,
  });
}

export async function POST(req: NextRequest) {
  const session = await requireAuth();
  if (isErrorResponse(session)) return session;

  if (session.role !== "Admin") {
    return NextResponse.json({ error: "Only admins can add team members" }, { status: 403 });
  }

  const body = await req.json();
  const { name, email, role } = body;

  if (!name || !email || !role) {
    return badRequest("Name, email, and role are required");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return badRequest("Email already in use");

  const password = await hashPassword("password123");
  const avatar = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password,
      role,
      avatar,
      organizationId: session.orgId,
    },
  });

  return NextResponse.json({ member: formatUser(user) }, { status: 201 });
}
