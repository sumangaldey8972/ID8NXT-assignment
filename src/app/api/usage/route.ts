import { NextRequest, NextResponse } from "next/server";
import { getUsageDashboard, validateUsageQuery } from "@/lib/usage/service";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const from = params.get("from")?.trim() || undefined;
  const to = params.get("to")?.trim() || undefined;
  const validationError = validateUsageQuery({ from, to });

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  try {
    const data = getUsageDashboard({
      service: params.get("service") ?? undefined,
      region: params.get("region") ?? undefined,
      from,
      to,
      search: params.get("search") ?? undefined,
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to load usage dashboard data." }, { status: 500 });
  }
}
