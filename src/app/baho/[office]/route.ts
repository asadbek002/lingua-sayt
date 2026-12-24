import { NextResponse } from "next/server";
import { company } from "@/data/company";

// Short review links for SMS, business cards and QR codes: /baho/namangan, /baho/toshkent.
// They redirect to the office's "write a review" page (GOOGLE_REVIEW_URL_* in .env, e.g. the
// g.page/r/.../review link from Google Business Profile), or to the office on the map until one is set.
const OFFICES: Record<string, { city: string; env: string }> = {
  namangan: { city: "Наманган", env: "GOOGLE_REVIEW_URL_NAMANGAN" },
  toshkent: { city: "Ташкент", env: "GOOGLE_REVIEW_URL_TASHKENT" },
};

export async function GET(_req: Request, { params }: { params: Promise<{ office: string }> }) {
  const { office } = await params;
  const entry = OFFICES[office];
  if (!entry) return new NextResponse("Not found", { status: 404 });
  const target = process.env[entry.env] || company.offices.find((o) => o.city === entry.city)?.mapUrl;
  if (!target) return new NextResponse("Not found", { status: 404 });
  return NextResponse.redirect(target, 302);
}
