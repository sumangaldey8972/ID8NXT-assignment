import source from "./service-usage.json";
import type { RawUsageRecord } from "@/lib/usage/types";

/** Keeps the source replaceable without exposing raw JSON to the rest of the app. */
export function getRawUsageData(): RawUsageRecord[] {
  return source as RawUsageRecord[];
}
