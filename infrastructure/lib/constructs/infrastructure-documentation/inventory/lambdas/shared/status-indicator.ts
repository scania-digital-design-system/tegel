import styles from './status-indicator.css';

export const STATUS_INDICATORS = [
  'success',
  'warning',
  'error',
  'neutral',
  'critical',
  'high',
  'medium',
  'low',
  'informational',
] as const;

/** Semantic states (success, warning, error, neutral) and finding severities. */
export type StatusIndicator = (typeof STATUS_INDICATORS)[number];

/** Stylesheet of the status indicators; included by `counterStyles` and `detailStyles`. */
export const statusIndicatorStyles = styles;

/** Renders a small coloured dot. Returns an empty string for an unsupported indicator. */
export const renderStatusIndicator = (indicator: StatusIndicator): string =>
  STATUS_INDICATORS.includes(indicator)
    ? `<span class="status-indicator status-${indicator}" aria-hidden="true"></span>`
    : '';
