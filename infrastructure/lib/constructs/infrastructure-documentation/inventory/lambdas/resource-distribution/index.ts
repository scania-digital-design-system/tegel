import { readResourceInventory } from '../resource-inventory/inventory.ts';
import { buildDistribution, renderDistribution } from './distribution.ts';
import styles from './styles.css';

export const handler = async (): Promise<string> => {
  const result = await readResourceInventory();

  if (!result.ok) {
    return `
      <style>${styles}</style>
      <section class="resource-distribution">
        <p class="distribution-summary">Resource distribution is unavailable.</p>
      </section>`;
  }

  const { resources, incompleteRegions } = result.value;
  const distribution = buildDistribution(resources, incompleteRegions.length === 0);

  return `
    <style>${styles}</style>
    ${renderDistribution(distribution, incompleteRegions)}`;
};
