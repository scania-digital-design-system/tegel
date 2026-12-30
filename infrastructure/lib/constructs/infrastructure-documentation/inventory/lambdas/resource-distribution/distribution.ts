import {
  classifyResourceType,
  RESOURCE_CATEGORIES,
  RESOURCE_TYPE_DEFINITIONS,
  VERIFIED_RESOURCE_TYPES,
} from '../resource-inventory/resource-categories.ts';
import {
  escapeHtml,
  format,
  GLOBAL_REGION,
  type DiscoveredResource,
} from '../resource-inventory/inventory.ts';
import { MAX_DISPLAYED_REGIONS, rankRegions } from '../resource-inventory/regions.ts';

export const OTHER_REGIONS = 'Other regions';

/** Resource counts keyed by column: `global`, a Region code or `Other regions`. */
type Counts = Map<string, number>;

export interface DistributionRow {
  label: string;
  counts: Counts;
  total: number;
  /** Zero is not trustworthy: the type is unsupported or the inventory is incomplete. */
  unavailable: boolean;
  /** Aggregates the category's resource types that are not shown individually. */
  isOthers: boolean;
}

export interface CategoryGroup {
  id: string;
  label: string;
  rows: DistributionRow[];
}

export interface Distribution {
  /** Region columns in display order, including `Other regions` when needed. */
  regionColumns: string[];
  groups: CategoryGroup[];
}

const newRow = (label: string, isOthers: boolean): DistributionRow => ({
  label,
  counts: new Map(),
  total: 0,
  unavailable: false,
  isOthers,
});

/** Builds the category matrix; every resource lands in exactly one row and one column. */
export const buildDistribution = (
  resources: readonly DiscoveredResource[],
  isComplete: boolean,
): Distribution => {
  const regionTotals = new Map<string, number>();
  resources.forEach(({ region }) => {
    if (region !== GLOBAL_REGION) regionTotals.set(region, (regionTotals.get(region) ?? 0) + 1);
  });

  const ranked = rankRegions(
    [...regionTotals].map(([region, count]) => ({ region, resources: count })),
  );
  const shown = new Set(ranked.slice(0, MAX_DISPLAYED_REGIONS).map(({ region }) => region));
  const hasOtherRegions = ranked.length > shown.size;
  const regionColumns = [...shown, ...(hasOtherRegions ? [OTHER_REGIONS] : [])];
  const columnOf = (region: string): string =>
    region === GLOBAL_REGION || shown.has(region) ? region : OTHER_REGIONS;

  const typeToDefinition = new Map<string, string>();
  RESOURCE_TYPE_DEFINITIONS.forEach(({ id, resourceTypes }) =>
    resourceTypes.forEach((type) => typeToDefinition.set(type, id)),
  );

  const definitionRows = new Map(
    RESOURCE_TYPE_DEFINITIONS.map(({ id, label }) => [id, newRow(label, false)]),
  );
  const othersRows = new Map(RESOURCE_CATEGORIES.map(({ id }) => [id, newRow('Others', true)]));

  resources.forEach(({ type, region }) => {
    const definitionId = typeToDefinition.get(type);
    const row =
      definitionId === undefined
        ? othersRows.get(classifyResourceType(type))
        : definitionRows.get(definitionId);
    if (!row) return;

    const column = columnOf(region);
    row.counts.set(column, (row.counts.get(column) ?? 0) + 1);
    row.total++;
  });

  const groups = RESOURCE_CATEGORIES.map(({ id, label }) => {
    const rows = RESOURCE_TYPE_DEFINITIONS.filter(({ categoryId }) => categoryId === id).map(
      (definition) => {
        const row = definitionRows.get(definition.id)!;
        const isVerified = definition.resourceTypes.some((type) =>
          VERIFIED_RESOURCE_TYPES.has(type),
        );
        // Zero is only trustworthy for a supported type found in complete results.
        row.unavailable = row.total === 0 && (!isVerified || !isComplete);

        return row;
      },
    );
    const others = othersRows.get(id)!;
    if (others.total > 0) rows.push(others);

    return { id, label, rows };
  }).filter(({ rows }) => rows.length > 0);

  return { regionColumns, groups };
};

const countCell = (value: number | undefined, className = ''): string =>
  `<td${className ? ` class="${className}"` : ''}>${format(value ?? 0)}</td>`;

/** Renders an individual resource type row or an aggregated "Others" row. */
const resourceTypeRow = (row: DistributionRow, regionColumns: string[]): string => {
  const columnCount = regionColumns.length + 2;

  const cells = row.unavailable
    ? `<td class="unavailable-count" colspan="${columnCount}">Unavailable</td>`
    : [
        countCell(row.counts.get(GLOBAL_REGION)),
        ...regionColumns.map((column) => countCell(row.counts.get(column))),
        countCell(row.total, 'total-column'),
      ].join('');

  return `
      <tr class="resource-type-row${row.isOthers ? ' other-resources' : ''}">
        <th scope="row">${escapeHtml(row.label)}</th>
        ${cells}
      </tr>`;
};

export const renderDistribution = (
  { regionColumns, groups }: Distribution,
  incompleteRegions: readonly string[],
): string => {
  // Resource type, Global, the Region columns and Total.
  const columnCount = regionColumns.length + 3;
  const titles = ['Resource type', 'Global', ...regionColumns, 'Total'];
  const isComplete = incompleteRegions.length === 0;

  const body = groups
    .map(
      ({ label, rows }) => `
    <tbody class="category-group">
      <tr class="category-heading">
        <th scope="rowgroup" colspan="${columnCount}">${escapeHtml(label)}</th>
      </tr>${rows.map((row) => resourceTypeRow(row, regionColumns)).join('')}
    </tbody>`,
    )
    .join('');

  const summary = isComplete
    ? 'Selected resource types are displayed individually. Remaining resources are grouped within their categories.'
    : `Distribution is partial: no complete Resource Explorer results for ${incompleteRegions.join(', ')}. Counts are based only on the resources successfully retrieved, and Unavailable means no complete results.`;

  return `
    <section class="widget-section resource-distribution">
      <table class="distribution-table">
        <colgroup>
          <col class="label-column" />
        </colgroup>
        <thead>
          <tr>${titles.map((title) => `<th scope="col">${escapeHtml(title)}</th>`).join('')}</tr>
        </thead>${body}
      </table>
      <p class="distribution-summary">${escapeHtml(summary)}</p>
    </section>`;
};
