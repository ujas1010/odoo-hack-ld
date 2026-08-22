import {
  apiRoutes,
  dashboardSummarySchema,
  type DashboardSummary,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await apiClient.get(apiRoutes.dashboard.summary.path);
  return dashboardSummarySchema.parse(data.data);
}
