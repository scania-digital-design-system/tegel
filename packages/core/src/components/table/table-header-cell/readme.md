# tds-table-header-cell

## Column Filtering

Enable `filterable` with a stable `cell-key`. It can be combined with `sortable`;
the filter control appears before the sort control.

Set `filterOptions` and `filterValues` as JavaScript properties or framework
bindings, not HTML attributes. Option values must be unique strings. Options
may include `disabled: true`.

```javascript
const header = document.querySelector('tds-header-cell[cell-key="station"]');
header.filterOptions = [
  { value: 'eol-1', label: 'EOL 1' },
  { value: 'eol-2', label: 'EOL 2' },
];
header.filterValues = [];

header.addEventListener('tdsFilter', (event) => {
  header.filterValues = event.detail.selectedValues;
  // Apply selected values to your original data and update rows and pagination.
});
```

The header never mutates supplied arrays or filters table rows automatically.
Replace `filterValues` to accept a selection change or reset the filter externally.
An empty selection means no filter. Search only narrows the displayed options;
it preserves existing selections. Select all selects every enabled supplied
option, even during search. Clear all emits an empty selection.

Use the filter text and accessible-label properties below to localize the popup.

<!-- Auto Generated Below -->


## Properties

| Property                   | Attribute                      | Description                                                                                             | Type                                                | Default                   |
| -------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------- |
| `cellKey`                  | `cell-key`                     | The value of column key, usually comes from JSON, needed for sorting                                    | `string \| undefined`                               | `undefined`               |
| `cellValue`                | `cell-value`                   | Text that displays in column cell                                                                       | `string \| undefined`                               | `undefined`               |
| `colSpan`                  | `col-span`                     | Number of columns the cell should span.                                                                 | `number \| undefined`                               | `undefined`               |
| `customWidth`              | `custom-width`                 | In case noMinWidth is set, the user has to specify the width value for each column.                     | `string \| undefined`                               | `undefined`               |
| `disablePadding`           | `disable-padding`              | Disables internal padding. Useful when passing other components to cell.                                | `boolean`                                           | `false`                   |
| `filterClearAllText`       | `filter-clear-all-text`        | Text for clearing the column filter.                                                                    | `string`                                            | `'Clear all'`             |
| `filterNoResultText`       | `filter-no-result-text`        | Text shown when no options match the search.                                                            | `string`                                            | `'No results'`            |
| `filterOptions`            | --                             | Consumer-supplied options with unique values. Set through a JavaScript property, not an attribute.      | `TableFilterOption[]`                               | `[]`                      |
| `filterSearchPlaceholder`  | `filter-search-placeholder`    | Placeholder for the filter search input.                                                                | `string`                                            | `'Search'`                |
| `filterSelectAllText`      | `filter-select-all-text`       | Text for selecting every option, including options hidden by search.                                    | `string`                                            | `'Select all'`            |
| `filterValues`             | --                             | Consumer-controlled selected option values. An empty array means no filter.                             | `string[]`                                          | `[]`                      |
| `filterable`               | `filterable`                   | Enables column filtering. Can be combined with sortable. Requires a cellKey.                            | `boolean`                                           | `false`                   |
| `rowSpan`                  | `row-span`                     | Number of rows the cell should span.                                                                    | `number \| undefined`                               | `undefined`               |
| `sortable`                 | `sortable`                     | Enables sorting on that column                                                                          | `boolean`                                           | `false`                   |
| `tdsAriaLabelFilterButton` | `tds-aria-label-filter-button` | Accessible label for the filter button. Defaults to the column title.                                   | `string \| undefined`                               | `undefined`               |
| `tdsAriaLabelFilterSearch` | `tds-aria-label-filter-search` | Accessible label for the filter search input.                                                           | `string`                                            | `'Search filter options'` |
| `tdsAriaLabelSortButton`   | `tds-aria-label-sort-button`   | Aria label for the sort button, providing an accessible description                                     | `string \| undefined`                               | `''`                      |
| `textAlign`                | `text-align`                   | Setting for text align, default is "left". Other accepted values are "left", "start", "right" or "end". | `"center" \| "end" \| "left" \| "right" \| "start"` | `'left'`                  |


## Events

| Event       | Description                                                                                                                                              | Type                                                                                                                |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `tdsFilter` | Requests a filter selection change. The consumer updates filterValues, rows and pagination.                                                              | `CustomEvent<{ tableId: string \| undefined; columnKey: string \| undefined; selectedValues: string[]; }>`          |
| `tdsSort`   | Sends unique Table identifier, column key and sorting direction to the tds-table-body component, can also be listened to implement custom-sorting logic. | `CustomEvent<{ tableId: string \| undefined; columnKey: string \| undefined; sortingDirection: "desc" \| "asc"; }>` |


## Slots

| Slot          | Description                                 |
| ------------- | ------------------------------------------- |
|               | The default slot                            |
| `"<default>"` | <b>Unnamed slot.</b> For the cell contents. |


## Dependencies

### Depends on

- [tds-icon](../../icon)
- tds-table-header-filter
- [tds-button](../../button)

### Graph
```mermaid
graph TD;
  tds-header-cell --> tds-icon
  tds-header-cell --> tds-table-header-filter
  tds-header-cell --> tds-button
  tds-table-header-filter --> tds-button
  tds-table-header-filter --> tds-icon
  tds-table-header-filter --> tds-popover-canvas
  tds-table-header-filter --> tds-text-field
  tds-table-header-filter --> tds-checkbox
  tds-popover-canvas --> tds-popover-core
  tds-text-field --> tds-tooltip
  tds-text-field --> tds-icon
  tds-tooltip --> tds-popover-core
  style tds-header-cell fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
