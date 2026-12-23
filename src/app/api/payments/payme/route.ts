import { NextRequest, NextResponse } from "next/server";
import { handlePaymeRequest } from "@/lib/payments/payme";

/** Payme Merchant API endpoint (set it as the cashbox's endpoint URL in the Payme business cabinet). */
export async function POST(req: NextRequest) {
  const result = await handlePaymeRequest(req.headers.get("authorization"), await req.text());
  return NextResponse.json(result);
}
