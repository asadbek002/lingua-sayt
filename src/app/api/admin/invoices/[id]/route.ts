import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { prisma } from "@/lib/prisma";

/** Cancels an unpaid invoice, so its link stops accepting payments. */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const open = await prisma.paymentTransaction.count({ where: { invoiceId: id, provider: "PAYME", state: 1 } });
  if (open > 0) {
    return NextResponse.json({ error: "Клиент сейчас оплачивает этот счёт в Payme — отмена невозможна" }, { status: 409 });
  }
  const { count } = await prisma.invoice.updateMany({ where: { id, status: "PENDING" }, data: { status: "CANCELLED" } });
  if (count === 0) return NextResponse.json({ error: "Отменить можно только неоплаченный счёт" }, { status: 409 });
  return NextResponse.json({ success: true });
}
