import { Dashboard } from "@/components/dashboard/dashboard";
import { getUsageDashboard, validateUsageQuery, type UsageQuery } from "@/lib/usage/service";

function pickParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query: UsageQuery = {
    service: pickParam(params.service),
    region: pickParam(params.region),
    from: pickParam(params.from),
    to: pickParam(params.to),
    search: pickParam(params.search),
  };

  const baseline = getUsageDashboard();
  const availableServices = baseline.services.map((item) => item.service).toSorted();
  const availableRegions = [...new Set(baseline.services.flatMap((item) => item.regions))].toSorted();
  const dateBounds = baseline.meta.dateRange;

  const hasFilters = Boolean(
    (query.service && query.service !== "all") ||
    (query.region && query.region !== "all") ||
    query.from ||
    query.to ||
    query.search?.trim(),
  );

  const queryError = validateUsageQuery(query);
  const initialData = hasFilters && !queryError ? getUsageDashboard(query) : baseline;

  return (
    <Dashboard
      initialData={initialData}
      initialQuery={query}
      initialError={queryError ?? undefined}
      availableServices={availableServices}
      availableRegions={availableRegions}
      dateBounds={dateBounds}
    />
  );
}
