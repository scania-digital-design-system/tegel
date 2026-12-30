import {
  summarizeCategories,
  summarizeKeyResourceTypes,
  OTHER_CATEGORY_ID,
  type CategoryTotal,
  type KeyResourceTypeTotal,
} from '../resource-inventory/resource-categories.ts';
import { escapeHtml, format, readResourceInventory } from '../resource-inventory/inventory.ts';
import { counterStyles, renderCounterRow, type CounterProps } from '../shared/counter.ts';
import { sectionStyles } from '../shared/section.ts';
import styles from './styles.css';

/** Renders a table row for a category. */
const categoryRow = ({ definition, count, percentage }: CategoryTotal): string => {
  const percentageText = `${percentage.toFixed(1)}%`;

  return `
    <tr${definition.id === OTHER_CATEGORY_ID ? ' class="other-resources"' : ''}>
      <th scope="row">
        <span class="category-name">${escapeHtml(definition.label)}</span>
        <span class="category-description">${escapeHtml(definition.description)}</span>
      </th>
      <td>
        <div class="distribution">
          <div class="distribution-track" aria-hidden="true">
            <div class="distribution-fill" style="width:${percentage}%"></div>
          </div>
          <span class="distribution-percentage">${percentageText}</span>
        </div>
      </td>
      <td class="resource-count">${format(count)}</td>
    </tr>`;
};

/** Maps a key resource type to a counter; unavailable counts stay distinguishable from zero. */
const resourceTypeCounter = ({
  definition,
  count,
  atLeast,
}: KeyResourceTypeTotal): CounterProps => ({
  label: definition.label,
  value: count === undefined ? 'Unavailable' : `${format(count)}${atLeast ? '+' : ''}`,
});

/** Splits the items into two rows of equal size (the first one gets the extra item), keeping their order. */
const splitInTwo = <T>(items: T[]): [T[], T[]] => {
  const half = Math.ceil(items.length / 2);

  return [items.slice(0, half), items.slice(half)];
};

const summary = (text: string): string => `<p class="section-summary">${escapeHtml(text)}</p>`;

export const handler = async (): Promise<string> => {
  const result = await readResourceInventory();

  if (!result.ok) {
    return `
      <style>${sectionStyles}${counterStyles}${styles}</style>
      <section class="widget-section resources-overview">
        ${summary('Resources overview is unavailable.')}
      </section>`;
  }

  const { total, typeCounts, incompleteRegions } = result.value;
  const isComplete = incompleteRegions.length === 0;
  const categories = summarizeCategories(typeCounts);
  const [firstRow, secondRow] = splitInTwo(
    summarizeKeyResourceTypes(typeCounts, isComplete).map(resourceTypeCounter),
  );
  const categorySummary = isComplete
    ? `Distribution of ${format(total)} resources across functional categories.`
    : `Distribution of ${format(total)} retrieved resources across functional categories.`;
  const partialNote = isComplete
    ? ''
    : summary(
        `Distribution is partial: no complete Resource Explorer results for ${incompleteRegions.join(', ')}. Percentages are based only on the resources successfully retrieved.`,
      );
  const keyTypesSummary = isComplete
    ? ''
    : summary('Counts marked + may be incomplete and Unavailable means no complete results.');

  return `
    <style>${sectionStyles}${counterStyles}${styles}</style>
    <div class="resources-overview">
      <section class="widget-section resources-by-category">
        <h3 class="section-heading">Resources by category</h3>
        <table class="category-distribution">
          <colgroup>
            <col class="category-column" />
            <col class="distribution-column" />
            <col class="resources-column" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Distribution</th>
              <th scope="col">Resources</th>
            </tr>
          </thead>
          <tbody>${categories.map(categoryRow).join('')}</tbody>
        </table>
        ${summary(categorySummary)}
        ${partialNote}
      </section>
      <hr class="section-divider" />
      <section class="widget-section key-resource-types">
        <h3 class="section-heading">Key resource types</h3>
        ${renderCounterRow(firstRow)}
        <hr class="section-divider" />
        ${renderCounterRow(secondRow)}
        ${keyTypesSummary}
      </section>
    </div>`;
};
