import { showToast, translateText } from "./Utils";

export type UnderDevelopmentFeature =
  | "authentication"
  | "store"
  | "inventory"
  | "clans"
  | "ranked"
  | "leaderboard"
  | "multiplayer";

const PAGE_FEATURES: Readonly<Record<string, UnderDevelopmentFeature>> = {
  "page-account": "authentication",
  "page-item-store": "store",
  "page-store": "store",
  "page-inventory": "inventory",
  "page-clan": "clans",
  "page-clans": "clans",
  "page-ranked": "ranked",
  "page-leaderboard": "leaderboard",
  "page-detailed-view": "multiplayer",
};

export function underDevelopmentFeatureForPage(
  pageId: string,
): UnderDevelopmentFeature | null {
  return PAGE_FEATURES[pageId] ?? null;
}

export function showUnderDevelopment(
  feature: UnderDevelopmentFeature,
): void {
  const label = translateText(`openpixel_home.feature_${feature}`);
  const message = translateText("openpixel_home.under_development", {
    feature: label,
  });
  showToast(message, "green", 4200);
}
