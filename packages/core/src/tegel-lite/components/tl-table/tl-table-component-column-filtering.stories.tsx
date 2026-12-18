import { createPopper, type Instance } from '@popperjs/core';
import { renderEmptyStateSlot } from '../../../../.storybook/utils/table-empty-state';

export default {
  title: 'Tegel Lite/Table/Column Filtering',
  parameters: {
    docs: {
      description: {
        component:
          'Column hover highlighting requires JavaScript. The Header Input example does not filter rows; the Inline Menu example demonstrates application-owned filtering.',
      },
    },
  },
  argTypes: {
    modeVariant: {
      name: 'Mode variant',
      description:
        'Mode variant adjusts component colors to have better visibility depending on global mode and background.',
      control: {
        type: 'radio',
      },
      options: ['Primary', 'Secondary'],
      table: {
        defaultValue: { summary: 'Primary' },
      },
    },
    compactDesign: {
      name: 'Compact design',
      description: 'Enables compact design of the Table, rows with less height.',
      control: {
        type: 'boolean',
      },
      table: {
        defaultValue: { summary: false },
      },
    },
    responsiveDesign: {
      name: 'Responsive Table',
      description:
        'Enables Table to take 100% of available width. For column values less than 192px, "No minimum width" has to be enabled too.',
      control: {
        type: 'boolean',
      },
      table: {
        defaultValue: { summary: false },
      },
    },
    emptyState: {
      name: 'Empty state',
      control: { type: 'radio' },
      options: ['none', 'no-data', 'no-filtered-data'],
    },
    verticalDivider: {
      name: 'Vertical dividers',
      description: 'Enables vertical dividers between Table columns.',
      control: {
        type: 'boolean',
      },
      table: {
        defaultValue: { summary: false },
      },
    },
    noMinWidth: {
      name: 'No minimum width',
      description:
        'Resets min-width rule and enables setting column width value to less than 192px which is the default. When enabled, controls for column width will show here.',
      control: {
        type: 'boolean',
      },
    },
    column1Width: {
      name: 'Column 1 width',
      description:
        'Value of width for column 1. In order to work correctly "No minimum width" has to be enabled too. When editing please provide a unit next to the value, eg. 200px.',
      control: {
        type: 'text',
      },
      if: { arg: 'noMinWidth', eq: true },
    },
    column2Width: {
      name: 'Column 2 width',
      description:
        'Value of width for column 2. In order to work correctly "No minimum width" has to be enabled too. When editing please provide a unit next to the value, eg. 200px.',
      control: {
        type: 'text',
      },
      if: { arg: 'noMinWidth', eq: true },
    },
    column3Width: {
      name: 'Column 3 width',
      description:
        'Value of width for column 3. In order to work correctly "No minimum width" has to be enabled too. When editing please provide a unit next to the value, eg. 200px.',
      control: {
        type: 'text',
      },
      if: { arg: 'noMinWidth', eq: true },
    },
    column4Width: {
      name: 'Column 4 width',
      description:
        'Value of width for column 4. In order to work correctly "No minimum width" has to be enabled too. When editing please provide a unit next to the value, eg. 200px.',
      control: {
        type: 'text',
      },
      if: { arg: 'noMinWidth', eq: true },
    },
  },
  args: {
    modeVariant: 'Primary',
    compactDesign: false,
    responsiveDesign: false,
    emptyState: 'none',
    verticalDivider: false,
    noMinWidth: false,
    column1Width: '',
    column2Width: '',
    column3Width: '',
    column4Width: '',
  },
};

const ColumnFilteringTemplate = ({
  modeVariant,
  compactDesign,
  responsiveDesign,
  emptyState,
  verticalDivider,
  noMinWidth,
  column1Width,
  column2Width,
  column3Width,
  column4Width,
}) => {
  const compactClass = compactDesign ? 'tl-table--compact' : '';
  const modeVariantClass = `tl-table--${modeVariant.toLowerCase()}`;
  const verticalDividersClass = verticalDivider ? 'tl-table--vertical-dividers' : '';
  const responsiveClass = responsiveDesign ? 'tl-table--responsive' : '';
  const noMinWidthClass = noMinWidth ? 'tl-table--no-min-width' : '';

  // Inline styles for custom column widths
  const col1Style = column1Width ? `style="width: ${column1Width}"` : '';
  const col2Style = column2Width ? `style="width: ${column2Width}"` : '';
  const col3Style = column3Width ? `style="width: ${column3Width}"` : '';
  const col4Style = column4Width ? `style="width: ${column4Width}"` : '';

  return `
    <!-- Required stylesheets:
      "@scania/tegel-lite/global.css"
      "@scania/tegel-lite/tl-table.css"
      "@scania/tegel-lite/tl-text-field.css"
      "@scania/tegel-lite/tl-icon.css"
    -->
    <table class="tl-table ${compactClass} ${modeVariantClass} ${verticalDividersClass} ${responsiveClass} ${noMinWidthClass}">
      <thead class="tl-table__header">
        <tr class="tl-table__row">
          <th class="tl-table__header-cell" data-column="0" ${col1Style}>Truck type</th>
          <th class="tl-table__header-cell" data-column="1" ${col2Style}>Driver name</th>
          <th class="tl-table__header-cell" data-column="2" ${col3Style}>Country</th>
          <th class="tl-table__header-cell" data-column="3" ${col4Style}>Mileage</th>
        </tr>
        <tr class="tl-table__row">
          <th class="tl-table__header-cell" data-column="0" ${col1Style} style="padding: 0;">
            <div class="tl-table__header-input-wrapper">
              <span class="tl-icon tl-icon--search tl-icon--16" aria-hidden="true"></span>
              <input
                type="text"
                class="tl-table__header-input"
                placeholder="Search..."
              />
            </div>
          </th>
          <th class="tl-table__header-cell" data-column="1" ${col2Style} style="padding: 0;">
            <div class="tl-table__header-input-wrapper">
              <span class="tl-icon tl-icon--search tl-icon--16" aria-hidden="true"></span>
              <input
                type="text"
                class="tl-table__header-input"
                placeholder="Search..."
              />
            </div>
          </th>
          <th class="tl-table__header-cell" data-column="2" ${col3Style} style="padding: 0;">
            <div class="tl-table__header-input-wrapper">
              <span class="tl-icon tl-icon--search tl-icon--16" aria-hidden="true"></span>
              <input
                type="text"
                class="tl-table__header-input"
                placeholder="Search..."
              />
            </div>
          </th>
          <th class="tl-table__header-cell" data-column="3" ${col4Style} style="padding: 0;">
            <div class="tl-table__header-input-wrapper">
              <span class="tl-icon tl-icon--search tl-icon--16" aria-hidden="true"></span>
              <input
                type="text"
                class="tl-table__header-input"
                placeholder="Search..."
              />
            </div>
          </th>
        </tr>
      </thead>
      <tbody class="tl-table__body">
        ${
          emptyState === 'none'
            ? `
        <tr class="tl-table__row" data-row="0">
          <td class="tl-table__body-cell" data-column="0">Test value 1</td>
          <td class="tl-table__body-cell" data-column="1">Test value 2</td>
          <td class="tl-table__body-cell" data-column="2">Test value 3</td>
          <td class="tl-table__body-cell" data-column="3">Test value 4</td>
        </tr>
        <tr class="tl-table__row" data-row="1">
          <td class="tl-table__body-cell" data-column="0">Test value 5</td>
          <td class="tl-table__body-cell" data-column="1">Test value 6</td>
          <td class="tl-table__body-cell" data-column="2">Test value 7</td>
          <td class="tl-table__body-cell" data-column="3">Test value 8</td>
        </tr>
        <tr class="tl-table__row" data-row="2">
          <td class="tl-table__body-cell" data-column="0">Test value 1</td>
          <td class="tl-table__body-cell" data-column="1">Test value 2</td>
          <td class="tl-table__body-cell" data-column="2">Test value 3</td>
          <td class="tl-table__body-cell" data-column="3">Test value 4</td>
        </tr>
        <tr class="tl-table__row" data-row="3">
          <td class="tl-table__body-cell" data-column="0">Test value 5</td>
          <td class="tl-table__body-cell" data-column="1">Test value 6</td>
          <td class="tl-table__body-cell" data-column="2">Test value 7</td>
          <td class="tl-table__body-cell" data-column="3">Test value 8</td>
        </tr>
        <tr class="tl-table__row" data-row="4">
          <td class="tl-table__body-cell" data-column="0">Test value 1</td>
          <td class="tl-table__body-cell" data-column="1">Test value 2</td>
          <td class="tl-table__body-cell" data-column="2">Test value 3</td>
          <td class="tl-table__body-cell" data-column="3">Test value 4</td>
        </tr>
        <tr class="tl-table__row" data-row="5">
          <td class="tl-table__body-cell" data-column="0">Test value 5</td>
          <td class="tl-table__body-cell" data-column="1">Test value 6</td>
          <td class="tl-table__body-cell" data-column="2">Test value 7</td>
          <td class="tl-table__body-cell" data-column="3">Test value 8</td>
        </tr>
        `
            : `
          <tr class="tl-table__empty-state-row">
            <td class="tl-table__empty-state-cell" colspan="4">
              ${renderEmptyStateSlot(emptyState, 'lite')}
            </td>
          </tr>
        `
        }
      </tbody>
    </table>

    <!-- Script tag for demo purposes - Column hover highlighting requires JavaScript -->
    <script>
      (function() {
        const table = document.querySelector('.tl-table');
        if (!table) return;

        const headerCells = table.querySelectorAll('.tl-table__header-cell:not([style*="padding: 0"])');
        const bodyCells = table.querySelectorAll('.tl-table__body-cell');

        // Column hover highlighting
        headerCells.forEach(headerCell => {
          const columnIndex = headerCell.getAttribute('data-column');
          
          headerCell.addEventListener('mouseenter', () => {
            bodyCells.forEach(cell => {
              if (cell.getAttribute('data-column') === columnIndex) {
                cell.classList.add('tl-table__body-cell--column-highlight');
              }
            });
          });

          headerCell.addEventListener('mouseleave', () => {
            bodyCells.forEach(cell => {
              cell.classList.remove('tl-table__body-cell--column-highlight');
            });
          });
        });
      })();
    </script>
  `;
};

export const Default = ColumnFilteringTemplate.bind({});
Default.storyName = 'Header Input';

type InlineFilterOption = { value: string; label: string };

let inlineFilterStoryId = 0;

const escapeInlineFilterText = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const InlineMenu = ({
  modeVariant,
  compactDesign,
  responsiveDesign,
  verticalDivider,
  noMinWidth,
  headerTextAlignment,
  cellTextAlignment,
  filterable,
  sortable,
  filterOptions,
  filterValues,
  filterButtonLabel,
  sortButtonLabel,
  filterSearchLabel,
  filterSearchPlaceholder,
  filterSelectAllText,
  filterClearAllText,
  filterNoResultText,
}) => {
  const storyId = `tl-table-inline-filter-${inlineFilterStoryId++}`;
  const mode = modeVariant.toLowerCase();
  const canvasMode = mode === 'primary' ? 'secondary' : 'primary';
  const records = [
    { station: 'EOL 7', step: 'Step 1', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 6', step: 'Step 1', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 1', step: 'Step 2', date: '2026.09.30', information: 'Failed', logType: '1' },
    { station: 'EOL 3', step: 'Step 3', date: '2026.09.30', information: 'Failed', logType: '1' },
    { station: 'EOL 2', step: 'Step 3', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 1', step: 'Step 2', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 5', step: 'Step 5', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 4', step: 'Step 2', date: '2026.09.30', information: 'Failed', logType: '1' },
  ];
  type ColumnKey = keyof (typeof records)[number];
  const columns: { key: ColumnKey; title: string; filterable: boolean; sortable: boolean }[] = [
    { key: 'station', title: 'Station', filterable, sortable },
    { key: 'step', title: 'Step', filterable: true, sortable: false },
    { key: 'date', title: 'Date', filterable: false, sortable: false },
    { key: 'information', title: 'Information', filterable: true, sortable: false },
    { key: 'logType', title: 'Log type', filterable: false, sortable: false },
  ];
  const options = new Map<ColumnKey, InlineFilterOption[]>();
  columns
    .filter((column) => column.filterable)
    .forEach(({ key }) => {
      options.set(
        key,
        key === 'station'
          ? filterOptions
          : [...new Set(records.map((record) => record[key]))]
              .sort((first, second) => first.localeCompare(second, undefined, { numeric: true }))
              .map((value) => ({ value, label: value })),
      );
    });
  const selections = new Map<ColumnKey, string[]>();
  if (filterable) selections.set('station', [...filterValues]);
  let sortDirection: 'asc' | 'desc' | undefined;
  let highlightedColumn: ColumnKey | undefined;
  let openFilter: HTMLElement | null = null;
  let popper: Instance | undefined;

  const createHeader = ({
    key,
    title,
    filterable: hasFilter,
    sortable: hasSort,
  }: (typeof columns)[number]) => {
    const panelId = `${storyId}-${key}`;
    const safeTitle = escapeInlineFilterText(title);
    const titleMarkup = `<span class="tl-table__filter-title${hasSort ? ' tl-table__header-button-text' : ''}">${safeTitle}</span>`;
    const sortClass = hasFilter ? ' tl-table__header-button--with-filter' : '';
    const triggerLabel =
      key === 'station' && filterButtonLabel ? filterButtonLabel : `Filter ${title}`;
    const sortLabel = key === 'station' && sortButtonLabel ? sortButtonLabel : `Sort ${title}`;
    const heading = hasSort
      ? `<button type="button" class="tl-table__header-button${sortClass}" aria-label="${escapeInlineFilterText(sortLabel)}">${titleMarkup}<span class="tl-table__header-button-icon tl-icon tl-icon--sorting tl-icon--16" aria-hidden="true"></span></button>`
      : titleMarkup;
    const filterMarkup = hasFilter
      ? `
      <div class="tl-table__header-filter" data-filter-key="${key}">
        <button type="button" class="tl-table__filter-trigger tl-button tl-button--ghost tl-button--sm tl-button--only-icon" aria-label="${escapeInlineFilterText(triggerLabel)}" title="${escapeInlineFilterText(triggerLabel)}" aria-haspopup="dialog" aria-expanded="false" aria-controls="${panelId}">
          <span class="tl-icon tl-icon--doner tl-icon--16" aria-hidden="true"></span>
        </button>
        <div id="${panelId}" class="tl-table__filter-popover tl-popover-canvas tl-popover-canvas--${canvasMode}" role="dialog" aria-label="${safeTitle}" hidden>
          <div class="tl-table__filter-panel">
            <div class="tl-table__filter-search">
              <div class="tl-text-field tl-text-field--${mode} tl-text-field--sm tl-text-field--no-min-width">
                <div class="tl-text-field__input-wrapper">
                  <input class="tl-text-field__input" type="text" placeholder="${escapeInlineFilterText(filterSearchPlaceholder)}" aria-label="${escapeInlineFilterText(filterSearchLabel)}" />
                  <span class="tl-icon tl-icon--search tl-icon--20 tl-text-field__prefix--icon" aria-hidden="true"></span>
                </div>
              </div>
            </div>
            <fieldset class="tl-table__filter-options">
              <legend class="tl-table__filter-label">${safeTitle}</legend>
              ${(options.get(key) ?? [])
                .map(
                  (option, index) => `
                <div class="tl-table__filter-option tl-checkbox">
                  <input class="tl-checkbox__input" type="checkbox" id="${panelId}-option-${index}" value="${escapeInlineFilterText(option.value)}" />
                  <label class="tl-checkbox__label" for="${panelId}-option-${index}">${escapeInlineFilterText(option.label)}</label>
                </div>`,
                )
                .join('')}
              <output class="tl-table__filter-no-result" hidden>${escapeInlineFilterText(filterNoResultText)}</output>
            </fieldset>
            <div class="tl-table__filter-actions">
              <button type="button" class="tl-button tl-button--ghost tl-button--xs" data-filter-action="select-all">${escapeInlineFilterText(filterSelectAllText)}</button>
              <button type="button" class="tl-button tl-button--ghost tl-button--xs" data-filter-action="clear-all">${escapeInlineFilterText(filterClearAllText)}</button>
            </div>
          </div>
        </div>
      </div>`
      : '';
    const headerContent = hasFilter
      ? `<div class="tl-table__filter-header">${heading}${filterMarkup}</div>`
      : heading;
    return `<th class="tl-table__header-cell${hasFilter ? ' tl-table__header-cell--filterable' : ''}${hasSort ? ' tl-table__header-cell--sortable' : ''}" data-column="${key}"${hasSort ? ' aria-sort="none"' : ''}>${headerContent}</th>`;
  };

  const container = document.createElement('div');
  container.style.width = '100%';
  container.style.overflowX = 'auto';
  container.innerHTML = `
    <table class="tl-table tl-table--${mode} tl-table--header-text-align-${headerTextAlignment} tl-table--cell-text-align-${cellTextAlignment}${compactDesign ? ' tl-table--compact' : ''}${responsiveDesign ? ' tl-table--responsive' : ''}${verticalDivider ? ' tl-table--vertical-dividers' : ''}${noMinWidth ? ' tl-table--no-min-width' : ''}">
      <caption class="tl-table__toolbar"><div class="tl-table__upper-bar-flex"><div class="tl-table__actionbar-left"><div class="tl-table__title">Column based layout</div></div></div></caption>
      <thead class="tl-table__header"><tr class="tl-table__row">${columns.map(createHeader).join('')}</tr></thead>
      <tbody class="tl-table__body"></tbody>
    </table>`;
  const table = container.querySelector<HTMLTableElement>('.tl-table')!;
  const body = table.querySelector<HTMLTableSectionElement>('tbody')!;

  const renderRows = () => {
    const visibleRecords = records.filter((record) =>
      [...selections].every(([key, values]) => values.length === 0 || values.includes(record[key])),
    );
    if (sortDirection) {
      visibleRecords.sort(
        (first, second) =>
          first.station.localeCompare(second.station, undefined, { numeric: true }) *
          (sortDirection === 'asc' ? 1 : -1),
      );
    }
    const rowMarkup = visibleRecords
      .map((record) => {
        const cells = columns
          .map(
            ({ key }) =>
              `<td class="tl-table__body-cell${key === highlightedColumn ? ' tl-table__body-cell--column-highlight' : ''}" data-column="${key}">${escapeInlineFilterText(record[key])}</td>`,
          )
          .join('');
        return `<tr class="tl-table__row">${cells}</tr>`;
      })
      .join('');
    body.innerHTML =
      rowMarkup ||
      `<tr class="tl-table__empty-state-row"><td class="tl-table__empty-state-cell" colspan="${columns.length}">No matching records</td></tr>`;
  };

  const highlightColumn = (key?: ColumnKey) => {
    highlightedColumn = key;
    body.querySelectorAll<HTMLElement>('.tl-table__body-cell').forEach((cell) => {
      cell.classList.toggle('tl-table__body-cell--column-highlight', cell.dataset.column === key);
    });
  };
  table.querySelectorAll<HTMLTableCellElement>('thead .tl-table__header-cell').forEach((header) => {
    header.addEventListener('mouseenter', () =>
      highlightColumn(header.dataset.column as ColumnKey),
    );
    header.addEventListener('mouseleave', () => highlightColumn());
  });

  const syncFilter = (filter: HTMLElement) => {
    const key = filter.dataset.filterKey as ColumnKey;
    const values = selections.get(key) ?? [];
    const checkboxes = [...filter.querySelectorAll<HTMLInputElement>('.tl-checkbox__input')];
    checkboxes.forEach((checkbox) => {
      checkbox.checked = values.includes(checkbox.value);
    });
    filter.querySelector<HTMLButtonElement>('[data-filter-action="select-all"]')!.disabled = (
      options.get(key) ?? []
    ).every((option) => values.includes(option.value));
    filter.querySelector<HTMLButtonElement>('[data-filter-action="clear-all"]')!.disabled =
      values.length === 0;
    filter
      .querySelector<HTMLButtonElement>('.tl-table__filter-trigger')!
      .classList.toggle('active', filter === openFilter || values.length > 0);
  };

  const closeFilter = (restoreFocus = false) => {
    if (!openFilter) return;
    const filter = openFilter;
    const trigger = filter.querySelector<HTMLButtonElement>('.tl-table__filter-trigger')!;
    const canvas = filter.querySelector<HTMLElement>('.tl-table__filter-popover')!;
    const search = filter.querySelector<HTMLInputElement>('.tl-text-field__input')!;
    openFilter = null;
    popper?.destroy();
    popper = undefined;
    canvas.classList.remove('tl-popover-canvas--visible');
    canvas.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    search.value = '';
    filter.querySelectorAll<HTMLElement>('.tl-table__filter-option').forEach((option) => {
      option.hidden = false;
    });
    filter.querySelector<HTMLOutputElement>('.tl-table__filter-no-result')!.hidden = true;
    syncFilter(filter);
    if (restoreFocus) trigger.focus();
  };

  container.querySelectorAll<HTMLElement>('.tl-table__header-filter').forEach((filter) => {
    const key = filter.dataset.filterKey as ColumnKey;
    const trigger = filter.querySelector<HTMLButtonElement>('.tl-table__filter-trigger')!;
    const canvas = filter.querySelector<HTMLElement>('.tl-table__filter-popover')!;
    const search = filter.querySelector<HTMLInputElement>('.tl-text-field__input')!;
    trigger.addEventListener('click', () => {
      if (openFilter === filter) {
        closeFilter();
        return;
      }
      closeFilter();
      openFilter = filter;
      canvas.hidden = false;
      canvas.classList.add('tl-popover-canvas--visible');
      trigger.setAttribute('aria-expanded', 'true');
      syncFilter(filter);
      popper = createPopper(trigger, canvas, {
        placement: 'bottom-end',
        strategy: 'fixed',
        modifiers: [
          { name: 'offset', options: { offset: [0, 4] } },
          { name: 'preventOverflow', options: { boundary: 'viewport', padding: 16 } },
        ],
      });
      search.focus();
    });
    search.addEventListener('input', () => {
      const query = search.value.toLocaleLowerCase();
      let visible = 0;
      filter.querySelectorAll<HTMLElement>('.tl-table__filter-option').forEach((option) => {
        option.hidden = !option
          .querySelector('label')!
          .textContent!.toLocaleLowerCase()
          .includes(query);
        if (!option.hidden) visible += 1;
      });
      filter.querySelector<HTMLOutputElement>('.tl-table__filter-no-result')!.hidden = visible > 0;
      filter.querySelector<HTMLOutputElement>('.tl-table__filter-actions')!.hidden = visible === 0;
      void popper?.update();
    });
    filter.addEventListener('change', (event) => {
      const checkbox = event.target as HTMLInputElement;
      if (!checkbox.matches('.tl-checkbox__input')) return;
      const values = new Set(selections.get(key) ?? []);
      if (checkbox.checked) values.add(checkbox.value);
      else values.delete(checkbox.value);
      const availableOptions = options.get(key) ?? [];
      const availableValues = new Set(availableOptions.map((option) => option.value));
      selections.set(key, [
        ...availableOptions
          .filter((option) => values.has(option.value))
          .map((option) => option.value),
        ...[...values].filter((value) => !availableValues.has(value)),
      ]);
      syncFilter(filter);
      renderRows();
    });
    filter
      .querySelector<HTMLButtonElement>('[data-filter-action="select-all"]')!
      .addEventListener('click', () => {
        selections.set(
          key,
          (options.get(key) ?? []).map((option) => option.value),
        );
        syncFilter(filter);
        renderRows();
      });
    filter
      .querySelector<HTMLButtonElement>('[data-filter-action="clear-all"]')!
      .addEventListener('click', () => {
        selections.set(key, []);
        syncFilter(filter);
        renderRows();
      });
    filter.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && openFilter === filter) closeFilter(true);
    });
    filter.addEventListener('focusout', (event) => {
      if (
        openFilter === filter &&
        event.relatedTarget &&
        !filter.contains(event.relatedTarget as Node)
      )
        closeFilter();
    });
    syncFilter(filter);
  });

  const sortButton = table.querySelector<HTMLButtonElement>('.tl-table__header-button');
  sortButton?.addEventListener('click', () => {
    sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    const header = sortButton.closest('th')!;
    const icon = sortButton.querySelector<HTMLElement>('.tl-table__header-button-icon')!;
    header.classList.add('tl-table__header-cell--is-sorted');
    header.setAttribute('aria-sort', sortDirection === 'asc' ? 'ascending' : 'descending');
    icon.classList.replace('tl-icon--sorting', 'tl-icon--arrow_down');
    icon.classList.toggle('tl-table__header-button-icon--rotate', sortDirection === 'asc');
    renderRows();
  });

  const listeners = new AbortController();
  document.addEventListener(
    'click',
    (event) => {
      if (openFilter && !event.composedPath().includes(openFilter)) closeFilter();
    },
    { signal: listeners.signal },
  );
  let wasConnected = false;
  const observer = new MutationObserver(() => {
    if (container.isConnected) wasConnected = true;
    else if (wasConnected) {
      closeFilter();
      listeners.abort();
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  renderRows();
  return container;
};

InlineMenu.args = {
  responsiveDesign: true,
  headerTextAlignment: 'left',
  cellTextAlignment: 'left',
  filterable: true,
  sortable: true,
  filterOptions: Array.from({ length: 7 }, (_, index) => ({
    value: `EOL ${index + 1}`,
    label: `EOL ${index + 1}`,
  })),
  filterValues: [],
  filterButtonLabel: '',
  sortButtonLabel: '',
  filterSearchLabel: 'Search filter options',
  filterSearchPlaceholder: 'Search',
  filterSelectAllText: 'Select all',
  filterClearAllText: 'Clear all',
  filterNoResultText: 'No results',
};
InlineMenu.argTypes = {
  headerTextAlignment: {
    name: 'Text alignment in headers',
    control: { type: 'radio' },
    options: ['left', 'start', 'center', 'right', 'end'],
  },
  cellTextAlignment: {
    name: 'Text alignment in cells',
    control: { type: 'radio' },
    options: ['left', 'start', 'center', 'right', 'end'],
  },
  filterable: { name: 'Filterable (Station)', control: { type: 'boolean' } },
  sortable: { name: 'Sortable (Station)', control: { type: 'boolean' } },
  filterOptions: { name: 'Filter options (Station)', control: { type: 'object' } },
  filterValues: { name: 'Initial selected values (Station)', control: { type: 'object' } },
  filterButtonLabel: { name: 'Filter button aria label (Station)', control: { type: 'text' } },
  sortButtonLabel: { name: 'Sort button aria label (Station)', control: { type: 'text' } },
  filterSearchLabel: { name: 'Filter search aria label', control: { type: 'text' } },
  filterSearchPlaceholder: { name: 'Search placeholder', control: { type: 'text' } },
  filterSelectAllText: { name: 'Select all text', control: { type: 'text' } },
  filterClearAllText: { name: 'Clear all text', control: { type: 'text' } },
  filterNoResultText: { name: 'No results text', control: { type: 'text' } },
};
InlineMenu.parameters = {
  controls: {
    include: [
      'Mode variant',
      'Compact design',
      'Responsive Table',
      'Vertical dividers',
      'No minimum width',
      ...Object.values(InlineMenu.argTypes).map((argType) => argType.name),
    ],
  },
};
