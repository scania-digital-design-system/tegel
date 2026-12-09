# tl-table

The Table component displays data in a structured tabular format with support for sorting, selection, and various styling options.

## Usage

```html
<table class="tl-table">
  <thead class="tl-table__header">
    <tr class="tl-table__row">
      <th class="tl-table__header-cell">Name</th>
      <th class="tl-table__header-cell">Email</th>
      <th class="tl-table__header-cell">Role</th>
    </tr>
  </thead>
  <tbody class="tl-table__body">
    <tr class="tl-table__row">
      <td class="tl-table__body-cell">John Doe</td>
      <td class="tl-table__body-cell">john@example.com</td>
      <td class="tl-table__body-cell">Admin</td>
    </tr>
  </tbody>
</table>
```

<br />

### Empty State

When there are no rows to show, render a placeholder row in the body.
Use `.tl-table__empty-state-row` instead of `.tl-table__row` and
`.tl-table__empty-state-cell` instead of `.tl-table__body-cell`.
Set `colspan` to the total number of columns, including any selection
or expand controls.

```html
<tbody class="tl-table__body">
  <tr class="tl-table__empty-state-row">
    <td class="tl-table__empty-state-cell" colspan="3">No records yet</td>
  </tr>
</tbody>
```

The application should choose the content based on whether the data source is empty
or active filters return no matches, and should replace the placeholder with data rows
when they are available.

### Inline Column Filter

Filterable headers can combine the existing Lite controls with the table filter classes.
For a primary table, use the secondary canvas variant; for a secondary table, use the
primary canvas variant. The actions background follows the table variant.

```html
<th class="tl-table__header-cell tl-table__header-cell--filterable">
  <div class="tl-table__filter-header">
    <span class="tl-table__filter-title">Station</span>
    <div class="tl-table__header-filter">
      <button
        type="button"
        class="tl-table__filter-trigger tl-button tl-button--ghost tl-button--sm tl-button--only-icon"
        aria-label="Filter Station"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="station-filter"
      >
        <span class="tl-icon tl-icon--doner tl-icon--16" aria-hidden="true"></span>
      </button>
      <div
        id="station-filter"
        class="tl-table__filter-popover tl-popover-canvas tl-popover-canvas--secondary"
        role="dialog"
        aria-label="Station"
        hidden
      >
        <div class="tl-table__filter-panel">
          <div class="tl-table__filter-search">
            <div
              class="tl-text-field tl-text-field--primary tl-text-field--sm tl-text-field--no-min-width"
            >
              <div class="tl-text-field__input-wrapper">
                <input
                  class="tl-text-field__input"
                  type="text"
                  placeholder="Search"
                  aria-label="Search filter options"
                />
                <span
                  class="tl-icon tl-icon--search tl-icon--20 tl-text-field__prefix--icon"
                  aria-hidden="true"
                ></span>
              </div>
            </div>
          </div>
          <fieldset class="tl-table__filter-options">
            <legend class="tl-table__filter-label">Station</legend>
            <div class="tl-table__filter-option tl-checkbox">
              <input id="station-eol-1" class="tl-checkbox__input" type="checkbox" value="EOL 1" />
              <label class="tl-checkbox__label" for="station-eol-1">EOL 1</label>
            </div>
          </fieldset>
          <div class="tl-table__filter-actions">
            <button type="button" class="tl-button tl-button--ghost tl-button--xs">
              Select all
            </button>
            <button type="button" class="tl-button tl-button--ghost tl-button--xs">
              Clear all
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</th>
```

The table stylesheet includes the filter styles. Applications provide options, selection
state, row filtering, popover positioning and interaction: toggle `hidden`,
`tl-popover-canvas--visible` and `aria-expanded` together; focus the search when opening;
close on outside interaction or focus leaving; and restore focus to the trigger on Escape.
Give each popover and checkbox a unique ID. Search narrows the displayed options, while
Select all includes options hidden by search and Clear all removes the selection.

### Required Stylesheets

```
@scania/tegel-lite/global.css
@scania/tegel-lite/tl-table.css
```

### Optional Stylesheets

```
@scania/tegel-lite/tl-icon.css
@scania/tegel-lite/tl-text-field.css (if using table toolbar filtering)
@scania/tegel-lite/tl-dropdown.css (if using table pagination)
@scania/tegel-lite/tl-checkbox.css (if using table multiselect)
@scania/tegel-lite/tl-button.css, tl-checkbox.css, tl-icon.css, tl-popover-canvas.css and tl-text-field.css (if using inline column filters)
```

## Elements

| Element                              | HTML Element | Description                     |
| ------------------------------------ | ------------ | ------------------------------- |
| `.tl-table`                          | `<table>`    | Main table element              |
| `.tl-table__header`                  | `<thead>`    | Table header section            |
| `.tl-table__body`                    | `<tbody>`    | Table body section              |
| `.tl-table__footer`                  | `<tfoot>`    | Table footer section            |
| `.tl-table__row`                     | `<tr>`       | Table row                       |
| `.tl-table__header-cell`             | `<th>`       | Header cell                     |
| `.tl-table__header-button`           | `<button>`   | Sortable header button          |
| `.tl-table__header-button-text`      | `<span>`     | Header button text              |
| `.tl-table__header-button-icon`      | `<span>`     | Header button sort icon         |
| `.tl-table__header-input-wrapper`    | `<div>`      | Header input wrapper            |
| `.tl-table__header-input`            | `<input>`    | Header filter input             |
| `.tl-table__body-cell`               | `<td>`       | Body cell                       |
| `.tl-table__toolbar`                 | `<div>`      | Toolbar container               |
| `.tl-table__upper-bar`               | `<div>`      | Upper toolbar bar               |
| `.tl-table__actionbar-left`          | `<div>`      | Left action bar section         |
| `.tl-table__actionbar-right`         | `<div>`      | Right action bar section        |
| `.tl-table__title`                   | `<div>`      | Table title                     |
| `.tl-table__expand-control`            | `<button>`   | Expand button                   |
| `.tl-table__expand-icon`             | `<span>`     | Expand icon                     |
| `.tl-table__expand-row`              | `<tr>`       | Expandable row                  |
| `.tl-table__expand-row-cell`         | `<td>`       | Expandable row cell             |
| `.tl-table__footer-row`              | `<tr>`       | Footer row                      |
| `.tl-table__footer-cell`             | `<td>`       | Footer cell                     |
| `.tl-table__pagination`              | `<div>`      | Pagination container            |
| `.tl-table__row-selector`            | `<div>`      | Row selector container          |
| `.tl-table__rows-per-page`           | `<div>`      | Rows per page section           |
| `.tl-table__rows-per-page-label`     | `<p>`        | Rows per page label             |
| `.tl-table__page-selector`           | `<div>`      | Page selector container         |
| `.tl-icon`                           | `<span>`     | Icon element (optional)         |

> **Note:** `.tl-text-field` is implemented for filtering in the toolbar and for editable cells. Please refer to the documentation for Text Field to learn more about the component. <br />
> **Note:** `.tl-dropdown` is implemented for rows per page selection in the Table footer and in the batch actions toolbar. Please refer to the documentation for Dropdown to learn more about the component. <br />
> **Note:** `.tl-checkbox` is implemented for multiselect in the Table. Please refer to the documentation for Checkbox to learn more about the component.

## Modifiers

### Table Layout Modifiers

Apply these classes to the `.tl-table` element.

| Modifier                         | Description                                |
| -------------------------------- | ------------------------------------------ |
| `.tl-table--responsive`          | Full width responsive table                |
| `.tl-table--horizontal-scroll`   | Enable horizontal scrolling                |
| `.tl-table--compact`             | Reduced padding/height                     |
| `.tl-table--no-min-width`        | Remove minimum width constraints           |
| `.tl-table--no-padding`          | Remove cell padding                        |
| `.tl-table--no-header-padding`   | Remove header cell padding                 |
| `.tl-table--vertical-dividers`   | Show vertical dividers between cells       |

### Table Mode Modifiers

Apply these classes to the `.tl-table` element.

| Modifier                | Description                           |
| ----------------------- | ------------------------------------- |
| `.tl-table--primary`    | Primary background mode               |
| `.tl-table--secondary`  | Secondary background mode             |

### Table Zebra Striping Modifiers

Apply these classes to the `.tl-table` element.

| Modifier                      | Description                        |
| ----------------------------- | ---------------------------------- |
| `.tl-table--zebra-rows-odd`   | Stripe odd rows                    |
| `.tl-table--zebra-rows-even`  | Stripe even rows                   |
| `.tl-table--zebra-columns-odd`       | Stripe odd columns            |
| `.tl-table--zebra-columns-even`      | Stripe even columns           |

### Table Text Alignment Modifiers

Apply these classes to the `.tl-table` element to align header and body cells.

| Modifier                             | Description                   |
| ------------------------------------ | ----------------------------- |
| `.tl-table--header-text-align-left`  | Left-align header text        |
| `.tl-table--header-text-align-start` | Start-align header text       |
| `.tl-table--header-text-align-center`| Center-align header text      |
| `.tl-table--header-text-align-right` | Right-align header text       |
| `.tl-table--header-text-align-end`   | End-align header text         |
| `.tl-table--cell-text-align-left`    | Left-align body cell text     |
| `.tl-table--cell-text-align-start`   | Start-align body cell text    |
| `.tl-table--cell-text-align-center`  | Center-align body cell text   |
| `.tl-table--cell-text-align-right`   | Right-align body cell text    |
| `.tl-table--cell-text-align-end`     | End-align body cell text      |

### Table Interaction Modifiers

Apply these classes to the `.tl-table` element.

| Modifier                  | Description                           |
| ------------------------- | ------------------------------------- |
| `.tl-table--clickable`    | Makes rows clickable with hover state |

### Table Row State Modifiers

Apply these classes to `.tl-table__row` elements.

| Modifier                   | Description                     |
| -------------------------- | ------------------------------- |
| `.tl-table__row--selected` | Selected row state              |
| `.tl-table__row--expanded` | Expanded row state              |
| `.tl-table__row--clickable`| Individual clickable row        |

### Table Header Cell Modifiers

Apply these classes to `.tl-table__header-cell` elements.

| Modifier                               | Description                     |
| -------------------------------------- | ------------------------------- |
| `.tl-table__header-cell--checkbox`     | Checkbox column header cell     |
| `.tl-table__header-cell--expand`       | Expand column header cell       |
| `.tl-table__header-cell--sortable`     | Sortable header cell            |
| `.tl-table__header-cell--is-sorted`    | Currently sorted header cell    |

### Table Header Button Icon Modifiers

Apply these classes to `.tl-table__header-button-icon` elements.

| Modifier                                     | Description                     |
| -------------------------------------------- | ------------------------------- |
| `.tl-table__header-button-icon--rotate`      | Rotated sort icon (desc order)  |

### Table Body Cell Modifiers

Apply these classes to `.tl-table__body-cell` elements.

| Modifier                                | Description                     |
| --------------------------------------- | ------------------------------- |
| `.tl-table__body-cell--column-highlight`| Column highlight state          |

### Table Expand Row Modifiers

Apply these classes to `.tl-table__expand-row` elements.

| Modifier                           | Description                     |
| ---------------------------------- | ------------------------------- |
| `.tl-table__expand-row--expanded`  | Expanded row visible            |

### Table Expand Row Cell Modifiers

Apply these classes to `.tl-table__expand-row-cell` elements.

| Modifier                                      | Description                     |
| --------------------------------------------- | ------------------------------- |
| `.tl-table__expand-row-cell--overflow-visible`| Overflow visible                |
| `.tl-table__expand-row-cell--overflow-hidden` | Overflow hidden                 |

## JavaScript Required

The Table component may require JavaScript for:
- Sorting functionality
- Row selection and expansion
- Editable cells
- Pagination
- Dynamic data loading

----------------------------------------------

*Part of Tegel Lite (CSS) Design System*