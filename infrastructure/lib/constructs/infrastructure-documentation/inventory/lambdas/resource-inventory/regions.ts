/** Number of Regions shown individually before the rest are grouped together. */
export const MAX_DISPLAYED_REGIONS = 5;

export interface RegionUsage {
  region: string;
  resources: number;
}

/** Regions with resources, busiest first, with the Region code as the tie-breaker. */
export const rankRegions = (usage: readonly RegionUsage[]): RegionUsage[] =>
  usage
    .filter(({ resources }) => resources > 0)
    .sort((a, b) => b.resources - a.resources || a.region.localeCompare(b.region));
