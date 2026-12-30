import styles from './counter.css';

export const COUNTER_INDICATORS = ['critical', 'high', 'medium', 'low', 'informational'] as const;

export type CounterIndicator = (typeof COUNTER_INDICATORS)[number];

export interface CounterProps {
  label: string;
  /** Numbers are formatted with thousands separators; strings (for example `-`) are shown as they are. */
  value: number | string;
  /** Secondary text below the value. */
  description?: string;
  /** Coloured dot shown immediately before the label. */
  indicator?: CounterIndicator;
}

/** Stylesheet of the counters; include it in the widget's `<style>` element. */
export const counterStyles = styles;

export const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const formatNumber = (n: number): string => n.toLocaleString('en-US');

/** Renders a counter with a label, a prominent value and optionally a description and indicator. */
export const renderCounter = ({ label, value, description, indicator }: CounterProps): string => {
  const indicatorHtml =
    indicator && COUNTER_INDICATORS.includes(indicator)
      ? `<span class="counter-indicator severity-${indicator}" aria-hidden="true"></span>`
      : '';
  const descriptionHtml = description
    ? `<span class="counter-description">${escapeHtml(description)}</span>`
    : '';
  const valueText = typeof value === 'number' ? formatNumber(value) : value;

  return `<div class="counter"><span class="counter-label">${indicatorHtml}${escapeHtml(label)}</span><span class="counter-value">${escapeHtml(valueText)}</span>${descriptionHtml}</div>`;
};

/** Renders counters side by side with equal widths. */
export const renderCounterRow = (counters: CounterProps[]): string =>
  `<div class="counter-row">${counters.map(renderCounter).join('')}</div>`;
