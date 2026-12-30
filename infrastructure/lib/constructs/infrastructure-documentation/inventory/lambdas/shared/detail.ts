import { escapeHtml } from './counter.ts';
import styles from './detail.css';
import {
  renderStatusIndicator,
  statusIndicatorStyles,
  type StatusIndicator,
} from './status-indicator.ts';

export interface DetailProps {
  label: string;
  /** Shown exactly as provided (no number formatting), for example account IDs. */
  value: string;
  /** Secondary text below the value. */
  description?: string;
  /** Coloured dot shown immediately before the value. */
  indicator?: StatusIndicator;
}

/** Stylesheet of the details; include it in the widget's `<style>` element. */
export const detailStyles = statusIndicatorStyles + styles;

/** Renders a label with its value and optionally a status indicator and a description. */
export const renderDetail = ({ label, value, description, indicator }: DetailProps): string => {
  const indicatorHtml = indicator ? renderStatusIndicator(indicator) : '';
  const descriptionHtml = description
    ? `<span class="detail-description">${escapeHtml(description)}</span>`
    : '';

  return `<div class="detail"><span class="detail-label">${escapeHtml(label)}</span><span class="detail-value">${indicatorHtml}${escapeHtml(value)}</span>${descriptionHtml}</div>`;
};

/** Renders details side by side with equal widths. */
export const renderDetailRow = (details: DetailProps[]): string =>
  `<div class="detail-row">${details.map(renderDetail).join('')}</div>`;
