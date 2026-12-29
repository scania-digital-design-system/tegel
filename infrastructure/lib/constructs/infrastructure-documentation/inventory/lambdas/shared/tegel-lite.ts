// The `.css` imports are inlined as text by esbuild (see `tegelLiteBundling` in the function constructs).
import scaniaVariables from '@scania/tegel-lite/scania-variables.css';
import globalTokens from '@scania/tegel-lite/global.css';
import card from '@scania/tegel-lite/tl-card.css';
import message from '@scania/tegel-lite/tl-message.css';

/**
 * Tegel Lite styles, in the order the package requires: brand variables, component tokens, then
 * component styles. Add the component stylesheets a widget needs here to make them available to
 * every inventory widget.
 */
const STYLESHEETS = [scaniaVariables, globalTokens, card, message];

/**
 * `<style>` element to prepend to a custom widget's HTML so Tegel Lite classes can be used.
 * CloudWatch sanitises widget HTML and drops a `<style>` whose text looks like markup, which
 * `syntax: "<length-percentage>"` in global.css does, so `<` is written as the CSS escape `\3c `.
 */
export const tegelLiteStyles = (): string =>
  `<style>${STYLESHEETS.join('\n').replaceAll('<', '\\3c ')}</style>`;

/** Context CloudWatch passes to a custom widget Lambda (only the fields used here). */
export interface WidgetEvent {
  widgetContext?: { theme?: string; height?: number };
}

/**
 * Wraps widget content in the Tegel Lite brand and the light or dark mode of the dashboard. The
 * wrapper is at least as tall as the widget so its background and content can fill it.
 */
export const tegelLiteThemed = (
  event: WidgetEvent | undefined,
  content: string,
  className = '',
): string => {
  const { theme, height } = event?.widgetContext ?? {};
  const mode = theme === 'dark' ? 'tl-mode-dark' : 'tl-mode-light';
  const minHeight = height ? `min-height:${Math.floor(height)}px;` : '';
  return `<div class="scania ${mode} ${className}" style="${minHeight}">${content}</div>`;
};
