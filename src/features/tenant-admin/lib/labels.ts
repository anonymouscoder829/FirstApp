import { BUSINESS_TYPES, getBusinessTypeManifest } from "@/config/business-types";
import type { BusinessCategory } from "@/types/template";

export interface BusinessOwnerLabels {
  catalogueNav: string;
  catalogueTitle: string;
  catalogueSubtitle: string;
  addItemLabel: string;
  highlightsNav: string;
  highlightsTitle: string;
  highlightsSubtitle: string;
  addHighlightLabel: string;
  highlightSingular: string;
  requestsNav: string;
  requestsTitle: string;
  requestsSubtitle: string;
  scheduleNav: string;
  scheduleTitle: string;
  scheduleSubtitle: string;
  addScheduleLabel: string;
  teamNav: string;
  teamTitle: string;
  teamSubtitle: string;
  addTeamLabel: string;
  teamOptional: boolean;
  quickPostAction: string;
  quickAddItemAction: string;
}

/** Built dynamically from the Business Type plugin registry. */
export const businessLabels: Record<BusinessCategory, BusinessOwnerLabels> =
  Object.fromEntries(BUSINESS_TYPES.map((bt) => [bt.key, bt.adminLabels]));

export function getBusinessOwnerLabels(
  key: string | null | undefined
): BusinessOwnerLabels {
  return getBusinessTypeManifest(key).adminLabels;
}
