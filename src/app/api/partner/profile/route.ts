import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { getActiveUser } from "@/lib/active-user";
import { getPartnerProfile, savePartnerProfile } from "@/lib/partner-portal";

export const dynamic = "force-dynamic";

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function GET() {
  const user = await getActiveUser([Role.PARTNER, Role.SUPER_ADMIN]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const profile = await getPartnerProfile(user.id);
  return NextResponse.json({ success: true, profile });
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getActiveUser([Role.PARTNER, Role.SUPER_ADMIN]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    participationIntent?: unknown;
    organizationName?: unknown;
    commitmentAmountRwf?: unknown;
    investmentHorizonYears?: unknown;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const intent =
    body.participationIntent === "DONATE" || body.participationIntent === "INVEST"
      ? body.participationIntent
      : undefined;

  const organizationName =
    body.organizationName !== undefined
      ? String(body.organizationName ?? "").trim().slice(0, 140) || null
      : undefined;

  let commitmentAmountRwf: number | undefined;
  if (body.commitmentAmountRwf !== undefined) {
    const parsed = Number(body.commitmentAmountRwf);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10_000_000_000) {
      return NextResponse.json(
        { error: "Please enter a valid contribution amount between 0 and 10,000,000,000 RWF." },
        { status: 400 }
      );
    }
    commitmentAmountRwf = Math.round(parsed);
  }

  let investmentHorizonYears: number | undefined;
  if (body.investmentHorizonYears !== undefined) {
    const parsed = Number(body.investmentHorizonYears);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 5) {
      return NextResponse.json(
        { error: "Investment horizon must be between 1 and 5 years." },
        { status: 400 }
      );
    }
    investmentHorizonYears = Math.round(parsed);
  }

  const updated = await savePartnerProfile(user.id, {
    participationIntent: intent,
    organizationName,
    commitmentAmountRwf,
    investmentHorizonYears,
  });

  return NextResponse.json({ success: true, profile: updated });
}
