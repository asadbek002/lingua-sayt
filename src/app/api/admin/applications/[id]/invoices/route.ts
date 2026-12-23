import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { prisma } from "@/lib/prisma";
import { invoicePayUrl, newInvoiceToken } from "@/lib/payments/invoices";

const MAX_AMOUNT = 100_000_000; // so'm

/** Creates a payment link for the application: { amount: so'm, description?: string }. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const amount = Number(body.amount);
  if (!Number.isInteger(amount) || amount < 1000 || amount > MAX_AMOUNT) {
    return NextResponse.json({ error: "Сумма — целое число от 1 000 до 100 000 000 сум" }, { status: 400 });
  }
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 200) || null : null;

  const application = await prisma.application.findUnique({ where: { id }, select: { id: true } });
  if (!application) return NextResponse.json({ error: "Application not found" }, { status: 404 });

  const invoice = await prisma.invoice.create({
    data: { applicationId: id, amount, description, token: newInvoiceToken() },
  });
  return NextResponse.json({ invoice: { ...invoice, payUrl: invoicePayUrl(invoice) } });
}
