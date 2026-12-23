import { NextRequest, NextResponse } from "next/server";
import { handleClickRequest } from "@/lib/payments/click";

/** Click SHOP API endpoint: set it as both the Prepare URL and the Complete URL in the Click merchant cabinet. */
export async function POST(req: NextRequest) {
  const form = new URLSearchParams(await req.text());
  return NextResponse.json(await handleClickRequest(form));
}
