import { renderEmptyStateSlot } from '../../../.storybook/utils/table-empty-state';

const escapeAttribute = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export default {
  title: 'Components/Table/Column Filtering',

  argTypes: {
    modeVariant: {
      name: 'Mode variant',
      description:
        'Mode variant adjusts component colors to have better visibility depending on global mode and background.',
      control: {
        type: 'radio',
      },
      options: ['Inherit from parent', 'Primary', 'Secondary'],
      table: {
        defaultValue: { summary: 'Inherit from parent' },
      },
    },
    headerTextAlignment: {
      name: 'Text alignment in headers',
      description: 'Content alignment inside headers',
      control: {
        type: 'radio',
      },
      options: ['left', 'start', 'right', 'end', 'center'],
      table: {
        defaultValue: { summary: 'left' },
      },
    },
    cellTextAlignment: {
      name: 'Text alignment in cells',
      description: 'Content alignment inside body cells',
      control: {
        type: 'radio',
      },
      options: ['left', 'start', 'right', 'end', 'center'],
      table: {
        defaultValue: { summary: 'left' },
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
    disablePadding: {
      name: 'Disable cell padding',
      description:
        'By default each cell comes with padding. Disabling padding rule can be useful when a users want to insert another HTML element in cell, eg. input.',
      control: {
        type: 'boolean',
      },
      table: {
        defaultValue: { summary: false },
      },
    },
    disableHeaderPadding: {
      name: 'Disable header cell padding',
      description:
        'By default each header cell comes with padding. Disabling padding rule can be useful when a users want to insert another HTML element in a header cell, eg. input.',
      control: {
        type: 'boolean',
      },
      table: {
        defaultValue: { summary: false },
      },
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
    stickyHeader: {
      name: 'Sticky Header',
      description: 'Enables sticky header.',
      control: {
        type: 'boolean',
      },
      if: { arg: 'verticalScrollHeight', neq: '' },
      table: {
        defaultValue: { summary: false },
      },
    },
    verticalScrollHeight: {
      name: 'Vertical scrolling table height in px',
      description: 'Used to set the boundary height of vertical scrolling',
      control: {
        type: 'text',
      },
      table: {
        defaultValue: { summary: '400px' },
      },
    },
    noMinWidth: {
      name: 'No minimum width',
      description:
        'Resets min-width rule and enables setting column width value to less than 192px which is the default. When enabled, controls for column width will show here.',
      control: {
        type: 'boolean',
      },
      table: {
        defaultValue: { summary: false },
      },
    },
    horizontalScrollWidth: {
      name: 'Horizontal scrolling table width',
      description: 'Used to set the boundary with of horizontal scrolling',
      control: {
        type: 'text',
      },
      table: {
        defaultValue: { summary: '300px' },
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
    modeVariant: 'Inherit from parent',
    headerTextAlignment: 'left',
    cellTextAlignment: 'left',
    compactDesign: false,
    responsiveDesign: false,
    emptyState: 'none',
    disablePadding: false,
    disableHeaderPadding: false,
    verticalDivider: false,
    stickyHeader: false,
    horizontalScrollWidth: '',
    verticalScrollHeight: '',
    noMinWidth: false,
    column1Width: '',
    column2Width: '',
    column3Width: '',
    column4Width: '',
  },
};

const ColumnFilteringTemplate = ({
  modeVariant,
  headerTextAlignment,
  cellTextAlignment,
  compactDesign,
  responsiveDesign,
  emptyState,
  disablePadding,
  disableHeaderPadding,
  verticalDivider,
  stickyHeader,
  horizontalScrollWidth,
  verticalScrollHeight,
  noMinWidth,
  column1Width,
  column2Width,
  column3Width,
  column4Width,
  headerInputPlaceholder,
  headerInputShowIcon,
}) =>
  `
  <tds-table
      vertical-dividers="${verticalDivider}"
      compact-design="${compactDesign}"
      responsive="${responsiveDesign}"
      ${stickyHeader ? `sticky-header="${stickyHeader}"` : ''}
      ${noMinWidth ? 'no-min-width' : ''}
      ${modeVariant !== 'Inherit from parent' ? `mode-variant="${modeVariant.toLowerCase()}"` : ''}
      ${horizontalScrollWidth ? `horizontal-scroll-width="${horizontalScrollWidth}"` : ''}
      ${verticalScrollHeight ? `vertical-scroll-height="${verticalScrollHeight}"` : ''}
    >
      <tds-table-header >

          <tds-header-cell cell-key='truck' cell-value='Truck type' disable-padding="${disableHeaderPadding}" ${
            column1Width ? `custom-width="${column1Width}"` : ''
          } text-align="${headerTextAlignment}"></tds-header-cell>
          <tds-header-cell cell-key='driver' cell-value='Driver name' disable-padding="${disableHeaderPadding}" ${
            column2Width ? `custom-width="${column2Width}"` : ''
          } text-align="${headerTextAlignment}"></tds-header-cell>
          <tds-header-cell cell-key='country' cell-value='Country' disable-padding="${disableHeaderPadding}" ${
            column3Width ? `custom-width="${column3Width}"` : ''
          } text-align="${headerTextAlignment}"></tds-header-cell>
          <tds-header-cell cell-key='mileage' cell-value='Mileage' disable-padding="${disableHeaderPadding}" ${
            column4Width ? `custom-width="${column4Width}"` : ''
          } text-align="${headerTextAlignment}"></tds-header-cell>
      </tds-table-header>

            <tds-table-header >
      
          <tds-header-cell cell-key='truck' disable-padding="true" ${
            column1Width ? `custom-width="${column1Width}"` : ''
          } text-align="${headerTextAlignment}">
  <tds-table-header-input-wrapper show-icon="${headerInputShowIcon}">
      <input
        type="text"
        placeholder="${escapeAttribute(headerInputPlaceholder)}"
      />
    </tds-table-header-input-wrapper></tds-header-cell>
          <tds-header-cell cell-key='driver' disable-padding="true" ${
            column2Width ? `custom-width="${column2Width}"` : ''
          } text-align="${headerTextAlignment}">
    <tds-table-header-input-wrapper show-icon="${headerInputShowIcon}">
      <input
        type="text"
        placeholder="${escapeAttribute(headerInputPlaceholder)}"
      />
    </tds-table-header-input-wrapper></tds-header-cell>
          <tds-header-cell cell-key='country' disable-padding="true" ${
            column3Width ? `custom-width="${column3Width}"` : ''
          } text-align="${headerTextAlignment}">
    <tds-table-header-input-wrapper show-icon="${headerInputShowIcon}">
      <input
        type="text"
        placeholder="${escapeAttribute(headerInputPlaceholder)}"
      />
    </tds-table-header-input-wrapper></tds-header-cell>
          <tds-header-cell cell-key='mileage' disable-padding="true" ${
            column4Width ? `custom-width="${column4Width}"` : ''
          } text-align="${headerTextAlignment}">
    <tds-table-header-input-wrapper show-icon="${headerInputShowIcon}">
      <input
        type="text"
        placeholder="${escapeAttribute(headerInputPlaceholder)}"
      />
    </tds-table-header-input-wrapper></tds-header-cell>
      </tds-table-header>


      <tds-table-body empty-state="${emptyState}">
        ${
          emptyState === 'none'
            ? `
          <tds-table-body-row>
              <tds-body-cell cell-value="Test value 1" cell-key="truck" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 2" cell-key="driver" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 3" cell-key="country" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 4" cell-key="mileage" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
          </tds-table-body-row>
          <tds-table-body-row>
              <tds-body-cell cell-value="Test value 5" cell-key="truck" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 6" cell-key="driver" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 7" cell-key="country" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 8" cell-key="mileage" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
          </tds-table-body-row>
          <tds-table-body-row>
              <tds-body-cell cell-value="Test value 1" cell-key="truck" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 2" cell-key="driver" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 3" cell-key="country" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 4" cell-key="mileage" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
          </tds-table-body-row>
          <tds-table-body-row>
              <tds-body-cell cell-value="Test value 5" cell-key="truck" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 6" cell-key="driver" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 7" cell-key="country" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 8" cell-key="mileage" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
          </tds-table-body-row>
          <tds-table-body-row>
              <tds-body-cell cell-value="Test value 1" cell-key="truck" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 2" cell-key="driver" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 3" cell-key="country" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 4" cell-key="mileage" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
          </tds-table-body-row>
          <tds-table-body-row>
              <tds-body-cell cell-value="Test value 5" cell-key="truck" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 6" cell-key="driver" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 7" cell-key="country" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
              <tds-body-cell cell-value="Test value 8" cell-key="mileage" disable-padding="${disablePadding}" ${
                cellTextAlignment ? `text-align="${cellTextAlignment}"` : ''
              }></tds-body-cell>
          </tds-table-body-row>
        `
            : `
          <div slot="${emptyState}">
            ${renderEmptyStateSlot(emptyState, 'core')}
          </div>
        `
        }
      </tds-table-body>
  </tds-table>`;

export const Default = ColumnFilteringTemplate.bind({});
Default.storyName = 'Header Input';
Default.args = { headerInputPlaceholder: 'Search...', headerInputShowIcon: true };
Default.argTypes = {
  headerInputPlaceholder: {
    name: 'Search placeholder',
    description: 'Placeholder applied to each header input.',
    control: { type: 'text' },
  },
  headerInputShowIcon: {
    name: 'Show search icon',
    description: 'Controls the icon in each header input wrapper.',
    control: { type: 'boolean' },
  },
};

export const InlineMenu = ({
  compactDesign,
  verticalDivider,
  stickyHeader,
  verticalScrollHeight,
  modeVariant,
  responsiveDesign,
  headerTextAlignment,
  cellTextAlignment,
  filterable,
  sortable,
  filterOptions,
  filterValues,
  tdsAriaLabelFilterButton,
  tdsAriaLabelFilterSearch,
  tdsAriaLabelSortButton,
  filterSearchPlaceholder,
  filterSelectAllText,
  filterClearAllText,
  filterNoResultText,
}) => {
  const table = document.createElement('tds-table');
  table.tableId = 'inline-column-filtering';
  table.responsive = responsiveDesign;
  table.compactDesign = compactDesign;
  table.verticalDividers = verticalDivider;
  table.stickyHeader = stickyHeader;
  table.verticalScrollHeight = verticalScrollHeight;
  if (modeVariant !== 'Inherit from parent') table.modeVariant = modeVariant.toLowerCase();
  table.innerHTML = `
    <tds-table-toolbar table-title="Column based layout"></tds-table-toolbar>
    <tds-table-header>
      <tds-header-cell cell-key="station" cell-value="Station" filterable sortable></tds-header-cell>
      <tds-header-cell cell-key="step" cell-value="Step" filterable></tds-header-cell>
      <tds-header-cell cell-key="date" cell-value="Date"></tds-header-cell>
      <tds-header-cell cell-key="information" cell-value="Information" filterable></tds-header-cell>
      <tds-header-cell cell-key="logType" cell-value="Log type"></tds-header-cell>
    </tds-table-header>
    <tds-table-body>
      <div slot="no-filtered-data">No matching records</div>
    </tds-table-body>
  `;

  const stationHeader = table.querySelector<HTMLTdsHeaderCellElement>(
    'tds-header-cell[cell-key="station"]',
  );
  stationHeader.filterable = filterable;
  stationHeader.sortable = sortable;
  stationHeader.tdsAriaLabelFilterButton = tdsAriaLabelFilterButton;
  stationHeader.tdsAriaLabelSortButton = tdsAriaLabelSortButton;
  table.querySelectorAll('tds-header-cell').forEach((header) => {
    header.textAlign = headerTextAlignment;
  });

  const data = [
    { station: 'EOL 7', step: 'Step 1', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 6', step: 'Step 1', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 1', step: 'Step 2', date: '2026.09.30', information: 'Failed', logType: '1' },
    { station: 'EOL 3', step: 'Step 3', date: '2026.09.30', information: 'Failed', logType: '1' },
    { station: 'EOL 2', step: 'Step 3', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 1', step: 'Step 2', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 5', step: 'Step 5', date: '2026.09.30', information: 'Success', logType: '1' },
    { station: 'EOL 4', step: 'Step 2', date: '2026.09.30', information: 'Failed', logType: '1' },
  ];
  type ColumnKey = keyof (typeof data)[number];
  const filters = new Map<string, string[]>();
  let sortDirection: 'asc' | 'desc' | undefined;

  const renderRows = () => {
    const body = table.querySelector('tds-table-body');
    const filteredRows = data.filter((row) =>
      [...filters].every(
        ([key, values]) => values.length === 0 || values.includes(row[key as ColumnKey]),
      ),
    );
    if (sortDirection) {
      filteredRows.sort(
        (first, second) =>
          first.station.localeCompare(second.station, undefined, { numeric: true }) *
          (sortDirection === 'asc' ? 1 : -1),
      );
    }
    body.querySelectorAll('tds-table-body-row').forEach((row) => row.remove());
    filteredRows.forEach((record) => {
      const row = document.createElement('tds-table-body-row');
      Object.entries(record).forEach(([key, value]) => {
        const cell = document.createElement('tds-body-cell');
        cell.cellKey = key;
        cell.cellValue = value;
        cell.textAlign = cellTextAlignment;
        row.append(cell);
      });
      body.append(row);
    });
    body.emptyState = filteredRows.length ? 'none' : 'no-filtered-data';
  };

  table.querySelectorAll('tds-header-cell').forEach((header) => {
    const key = header.getAttribute('cell-key') as ColumnKey;
    if (!['station', 'step', 'information'].includes(key)) return;
    header.filterOptions =
      key === 'station'
        ? filterOptions
        : [...new Set(data.map((row) => row[key]))]
            .sort((first, second) => first.localeCompare(second, undefined, { numeric: true }))
            .map((value) => ({ value, label: value }));
    header.filterValues = key === 'station' ? filterValues : [];
    header.tdsAriaLabelFilterSearch = tdsAriaLabelFilterSearch;
    header.filterSearchPlaceholder = filterSearchPlaceholder;
    header.filterSelectAllText = filterSelectAllText;
    header.filterClearAllText = filterClearAllText;
    header.filterNoResultText = filterNoResultText;
  });
  filters.set('station', filterable ? filterValues : []);
  table.addEventListener(
    'tdsFilter',
    (event: CustomEvent<{ columnKey: string; selectedValues: string[] }>) => {
      const header = event.target as HTMLTdsHeaderCellElement;
      header.filterValues = event.detail.selectedValues;
      filters.set(event.detail.columnKey, event.detail.selectedValues);
      renderRows();
    },
  );
  table.addEventListener('tdsSort', (event: CustomEvent<{ sortingDirection: 'asc' | 'desc' }>) => {
    event.preventDefault();
    sortDirection = event.detail.sortingDirection;
    renderRows();
  });
  renderRows();
  const container = document.createElement('div');
  container.style.width = '100%';
  container.style.overflowX = 'auto';
  container.append(table);
  return container;
};

InlineMenu.args = {
  responsiveDesign: true,
  filterable: true,
  sortable: true,
  filterOptions: Array.from({ length: 7 }, (_, index) => ({
    value: `EOL ${index + 1}`,
    label: `EOL ${index + 1}`,
  })),
  filterValues: [],
  tdsAriaLabelFilterButton: '',
  tdsAriaLabelFilterSearch: 'Search filter options',
  tdsAriaLabelSortButton: '',
  filterSearchPlaceholder: 'Search',
  filterSelectAllText: 'Select all',
  filterClearAllText: 'Clear all',
  filterNoResultText: 'No results',
};
InlineMenu.argTypes = {
  filterable: { name: 'Filterable (Station)', control: { type: 'boolean' } },
  sortable: { name: 'Sortable (Station)', control: { type: 'boolean' } },
  filterOptions: {
    name: 'Filter options (Station)',
    description: 'Available Station options as objects with unique value and label strings.',
    control: { type: 'object' },
  },
  filterValues: {
    name: 'Initial selected values (Station)',
    description: 'Initially selected Station values; an empty array leaves the column unfiltered.',
    control: { type: 'object' },
  },
  tdsAriaLabelFilterButton: {
    name: 'Filter button aria label (Station)',
    control: { type: 'text' },
  },
  tdsAriaLabelFilterSearch: { name: 'Filter search aria label', control: { type: 'text' } },
  tdsAriaLabelSortButton: { name: 'Sort button aria label (Station)', control: { type: 'text' } },
  filterSearchPlaceholder: { name: 'Search placeholder', control: { type: 'text' } },
  filterSelectAllText: { name: 'Select all text', control: { type: 'text' } },
  filterClearAllText: { name: 'Clear all text', control: { type: 'text' } },
  filterNoResultText: { name: 'No results text', control: { type: 'text' } },
};
InlineMenu.parameters = {
  controls: {
    include: [
      'Mode variant',
      'Text alignment in headers',
      'Text alignment in cells',
      'Compact design',
      'Responsive Table',
      'Vertical dividers',
      'Sticky Header',
      'Vertical scrolling table height in px',
      ...Object.values(InlineMenu.argTypes).map((argType) => argType.name),
    ],
  },
};
