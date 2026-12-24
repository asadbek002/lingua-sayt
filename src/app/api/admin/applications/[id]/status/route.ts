import { NextRequest, NextResponse, after } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";
import { sendClientSms } from "@/lib/services/clientSms";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const body = await req.json();
  const { status } = body;

  const validStatuses = Object.values(ApplicationStatus);
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const before = await prisma.application.findUnique({ where: { id }, select: { status: true } });
    const application = await prisma.application.update({
      where: { id },
      data: { status },
    });
    // Tell the client their translation is ready, once, when the staff first mark it completed
    if (status === "COMPLETED" && before && before.status !== "COMPLETED") {
      after(() => sendClientSms(application.phone, "ready", { city: application.city }));
    }

    return NextResponse.json({ success: true, application });
  } catch {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }
}
