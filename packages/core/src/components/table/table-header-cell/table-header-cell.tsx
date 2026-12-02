import {
  Component,
  Prop,
  h,
  Host,
  Event,
  EventEmitter,
  State,
  Listen,
  Element,
  Watch,
} from '@stencil/core';
import { InternalTdsTablePropChange, SortDirection, TextAlign } from '../table/table';
import generateUniqueId from '../../../utils/generateUniqueId';

export interface TableFilterOption {
  value: string;
  label: string;
}

const relevantTableProps: InternalTdsTablePropChange['changed'] = [
  'multiselect',
  'expandableRows',
  'compactDesign',
  'noMinWidth',
  'verticalDividers',
  'sortColumnKey',
];

/**
 * @slot <default> - <b>Unnamed slot.</b> For the cell contents.
 */

@Component({
  tag: 'tds-header-cell',
  styleUrl: 'table-header-cell.scss',
  shadow: true,
})
export class TdsTableHeaderCell {
  /** The value of column key, usually comes from JSON, needed for sorting */
  @Prop({ reflect: true }) cellKey?: string;

  /** Text that displays in column cell */
  @Prop({ reflect: true }) cellValue?: string;

  /** In case noMinWidth is set, the user has to specify the width value for each column. */
  @Prop({ reflect: true }) customWidth?: string;

  /** Enables sorting on that column */
  @Prop({ reflect: true }) sortable: boolean = false;

  /** Enables column filtering. Can be combined with sortable. Requires a cellKey. */
  @Prop({ reflect: true }) filterable: boolean = false;

  /** Consumer-supplied options with unique values. Set through a JavaScript property, not an attribute. */
  @Prop() filterOptions: TableFilterOption[] = [];

  /** Consumer-controlled selected option values. An empty array means no filter. */
  @Prop() filterValues: string[] = [];

  /** Accessible label for the filter button. Defaults to the column title. */
  @Prop({ reflect: true }) tdsAriaLabelFilterButton?: string;

  /** Accessible label for the filter search input. */
  @Prop({ reflect: true }) tdsAriaLabelFilterSearch: string = 'Search filter options';

  /** Placeholder for the filter search input. */
  @Prop({ reflect: true }) filterSearchPlaceholder: string = 'Search';

  /** Text for selecting every option, including options hidden by search. */
  @Prop({ reflect: true }) filterSelectAllText: string = 'Select all';

  /** Text for clearing the column filter. */
  @Prop({ reflect: true }) filterClearAllText: string = 'Clear all';

  /** Text shown when no options match the search. */
  @Prop({ reflect: true }) filterNoResultText: string = 'No results';

  /** Setting for text align, default is "left". Other accepted values are "left", "start", "right" or "end". */
  @Prop({ reflect: true }) textAlign: TextAlign = 'left';

  /** Disables internal padding. Useful when passing other components to cell. */
  @Prop({ reflect: true }) disablePadding: boolean = false;

  /** Aria label for the sort button, providing an accessible description */
  @Prop({ reflect: true }) tdsAriaLabelSortButton?: string = '';

  /** Number of columns the cell should span. */
  @Prop({ reflect: true }) colSpan?: number;

  /** Number of rows the cell should span. */
  @Prop({ reflect: true }) rowSpan?: number;

  @State() textAlignState: TextAlign = 'left';

  @State() sortingDirection: SortDirection | undefined;

  @State() sortedByMyKey: boolean = false;

  @State() verticalDividers: boolean = false;

  @State() compactDesign: boolean = false;

  @State() noMinWidth: boolean = false;

  @State() multiselect: boolean = false;

  @State() enableToolbarDesign: boolean = false;

  @State() tableId: string | undefined = '';

  @State() expandableRows: boolean = false;

  @State() sortColumnKey?: string;

  @State() private filterOpen: boolean = false;

  @State() private filterQuery: string = '';

  @State() private filterTrigger?: HTMLTdsButtonElement;

  @Element() host!: HTMLElement;

  tableEl!: HTMLTdsTableElement | null;

  private filterSearch?: HTMLTdsTextFieldElement;

  private readonly filterPanelId: string = `table-filter-${generateUniqueId()}`;

  private focusFilterSearch: boolean = false;

  /** Requests a filter selection change. The consumer updates filterValues, rows and pagination. */
  @Event({ eventName: 'tdsFilter', composed: true, cancelable: false, bubbles: true })
  tdsFilter!: EventEmitter<{
    tableId: string | undefined;
    columnKey: string | undefined;
    selectedValues: string[];
  }>;

  /** Sends unique Table identifier, column key and sorting direction to the tds-table-body component,
   * can also be listened to implement custom-sorting logic. */
  @Event({
    eventName: 'tdsSort',
    composed: true,
    cancelable: true,
    bubbles: true,
  })
  tdsSort!: EventEmitter<{
    tableId: string | undefined;
    columnKey: string | undefined;
    sortingDirection: 'asc' | 'desc';
  }>;

  /**  @internal Sends unique Table identifier, column key and sorting direction to the tds-table-body component,
   * can also be listened to implement custom-sorting logic. */
  @Event({
    eventName: 'internalSortButtonClicked',
    composed: true,
    cancelable: false,
    bubbles: true,
  })
  internalSortButtonClicked!: EventEmitter<{
    tableId: string | undefined;
    key: string | undefined;
  }>;

  /** @internal Sends unique Table identifier,
   * column key and text align value so the body cells with a same key take the same text alignment as header cell */
  @Event({
    eventName: 'internalTdsTextAlign',
    composed: true,
    cancelable: false,
    bubbles: true,
  })
  internalTdsTextAlign!: EventEmitter<object>;

  /** @internal Sends unique Table identifier, column key so the body cells with the same key change background when user hovers over header cell */
  @Event({
    eventName: 'internalTdsHover',
    composed: true,
    cancelable: false,
    bubbles: true,
  })
  internalTdsHover!: EventEmitter<{
    tableId: string | undefined;
    key: string;
  }>;

  @Watch('filterable')
  onFilterableChange() {
    if (!this.filterable) this.closeFilter();
  }

  @Listen('click', { target: 'window' })
  onFilterOutsideClick(event: MouseEvent) {
    if (!this.filterOpen) return;
    const path = event.composedPath();
    const popover = this.host.shadowRoot?.querySelector('.tds-table__filter-popover');
    if (
      (!this.filterTrigger || !path.includes(this.filterTrigger)) &&
      (!popover || !path.includes(popover))
    ) {
      this.closeFilter();
    }
  }

  @Listen('keydown')
  onFilterKeydown(event: KeyboardEvent) {
    if (this.filterOpen && event.key === 'Escape') {
      this.closeFilter(true);
    }
  }

  @Listen('internalTdsTablePropChange', { target: 'body' })
  internalTdsPropChangeListener(event: CustomEvent<InternalTdsTablePropChange>) {
    if (this.tableId === event.detail.tableId) {
      event.detail.changed
        .filter((changedProp) => relevantTableProps.includes(changedProp))
        .forEach((changedProp) => {
          if (!(changedProp in this)) {
            throw new Error(`Table prop is not supported: ${changedProp}`);
          }
          this[changedProp] = event.detail[changedProp];
        });

      if (
        event.detail.changed.some(
          (changedProp) => changedProp === 'sortColumnKey' || changedProp === 'sortDirection',
        )
      ) {
        this.syncSortingStateFromTable();
      }
    }
  }

  @Listen('internalSortButtonClicked', { target: 'body' })
  updateOptionsContent(
    event: CustomEvent<{
      tableId: string;
      key: string;
    }>,
  ) {
    const { tableId, key } = event.detail;
    if (this.tableId === tableId) {
      if (this.cellKey !== key) {
        this.sortedByMyKey = false;
        // To sync with CSS transition timing
        setTimeout(() => {
          this.sortingDirection = undefined;
        }, 200);
      }
    }
  }

  componentWillLoad() {
    this.tableEl = this.host.closest('tds-table');
    this.tableId = this.tableEl?.tableId;

    relevantTableProps.forEach((tablePropName) => {
      this[tablePropName] = this.tableEl?.[tablePropName];
    });
    this.syncSortingStateFromTable();
  }

  private isSortDirection(sortDirection: string | undefined): sortDirection is SortDirection {
    return sortDirection === 'asc' || sortDirection === 'desc';
  }

  private syncSortingStateFromTable() {
    const sortDirection = this.tableEl?.sortDirection;

    if (!this.sortColumnKey || !this.isSortDirection(sortDirection)) {
      this.sortedByMyKey = false;
      this.sortingDirection = undefined;
      return;
    }

    this.sortedByMyKey = this.sortable && this.cellKey === this.sortColumnKey;
    this.sortingDirection = this.sortedByMyKey ? sortDirection : undefined;
  }

  componentWillRender() {
    // if text alignment matches any of the acceptable values, use it. Otherwise, set "left" as default
    this.textAlignState = ['left', 'start', 'right', 'end', 'center'].includes(this.textAlign)
      ? this.textAlign
      : 'left';

    // To enable body cells text align per rules set in head cell
    this.internalTdsTextAlign.emit([this.tableId, this.cellKey, this.textAlignState]);

    const closesetTable = this.host.closest('tds-table');
    if (closesetTable) {
      this.enableToolbarDesign =
        closesetTable.getElementsByTagName('tds-table-toolbar').length >= 1;
    }
  }

  sortButtonClick = () => {
    if (this.sortingDirection !== 'asc' && this.sortingDirection !== 'desc') {
      this.sortingDirection = 'asc';
    } else {
      this.sortingDirection = this.sortingDirection === 'asc' ? 'desc' : 'asc';
    }
    this.sortedByMyKey = true;

    this.tdsSort.emit({
      tableId: this.tableId,
      columnKey: this.cellKey,
      sortingDirection: this.sortingDirection,
    });

    this.internalSortButtonClicked.emit({
      tableId: this.tableId,
      key: this.cellKey,
    });
  };

  componentDidRender() {
    this.syncFilterCheckboxes();
    if (this.filterOpen && this.focusFilterSearch && this.filterSearch) {
      this.focusFilterSearch = false;
      requestAnimationFrame(() => {
        if (this.filterOpen) void this.filterSearch?.focusElement();
      });
    }
  }

  private closeFilter(restoreFocus: boolean = false) {
    this.filterOpen = false;
    this.filterQuery = '';

    if (this.filterSearch) this.filterSearch.value = '';

    this.focusFilterSearch = false;
    if (restoreFocus) this.filterTrigger?.focusElement();
  }

  private readonly toggleFilter = () => {
    if (this.filterOpen) {
      this.closeFilter();
    } else {
      this.focusFilterSearch = true;
      this.filterOpen = true;
    }
  };

  private syncFilterCheckboxes() {
    const panel = this.host.shadowRoot?.getElementById(this.filterPanelId);
    panel?.querySelectorAll('tds-checkbox').forEach((checkbox) => {
      const checked = this.filterValues.includes(checkbox.value ?? '');
      checkbox.checked = checked;
    });
  }

  private emitFilter(selectedValues: string[]) {
    this.tdsFilter.emit({
      tableId: this.tableId,
      columnKey: this.cellKey,
      selectedValues: [...new Set(selectedValues)],
    });
    this.syncFilterCheckboxes();
  }

  private onFilterOptionChange(
    event: CustomEvent<{ checked: boolean }>,
    option: TableFilterOption,
  ) {
    const selected = new Set(this.filterValues);

    if (event.detail.checked) {
      selected.add(option.value);
    } else {
      selected.delete(option.value);
    }

    const optionValues = new Set(this.filterOptions.map((filterOption) => filterOption.value));
    this.emitFilter([
      ...this.filterOptions
        .filter((filterOption) => selected.has(filterOption.value))
        .map((filterOption) => filterOption.value),
      ...[...selected].filter((value) => !optionValues.has(value)),
    ]);
  }

  private readonly onFilterFocusOut = (event: FocusEvent) => {
    const nextElement = event.relatedTarget as Node | null;
    const panel = this.host.shadowRoot?.getElementById(this.filterPanelId);

    if (
      this.filterOpen &&
      nextElement &&
      !panel?.contains(nextElement) &&
      !this.filterTrigger?.contains(nextElement)
    ) {
      this.closeFilter();
    }
  };

  private renderFilterMenu(columnTitle: string) {
    const options = this.filterOptions.filter((option) =>
      option.label.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase()),
    );

    return (
      <tds-popover-canvas
        class="tds-table__filter-popover"
        referenceEl={this.filterTrigger}
        show={this.filterOpen}
        placement="bottom-end"
        offsetDistance={4}
        popoverId={this.filterPanelId}
        tdsAriaLabel={columnTitle}
        onTdsClose={(event) => {
          if (event.target === event.currentTarget) {
            this.closeFilter();
          }
        }}
      >
        <div class="tds-table__filter-panel">
          <tds-text-field
            class="tds-table__filter-search"
            size="sm"
            noMinWidth
            value={this.filterQuery}
            placeholder={this.filterSearchPlaceholder}
            tdsAriaLabel={this.tdsAriaLabelFilterSearch}
            ref={(element) => {
              this.filterSearch = element;
            }}
            onTdsInput={(event) => {
              this.filterQuery = (event.detail.target as HTMLInputElement).value;
            }}
          >
            <tds-icon slot="prefix" name="search" size="20px" tdsAriaHidden />
          </tds-text-field>
          <fieldset class="tds-table__filter-options">
            <legend class="tds-table__filter-label">{columnTitle}</legend>
            {options.map((option) => (
              <tds-checkbox
                key={option.value}
                value={option.value}
                checked={this.filterValues.includes(option.value)}
                onTdsChange={(event) => this.onFilterOptionChange(event, option)}
              >
                <span slot="label">{option.label}</span>
              </tds-checkbox>
            ))}
            {options.length === 0 && <output>{this.filterNoResultText}</output>}
          </fieldset>
          <div class="tds-table__filter-actions">
            <tds-button
              text={this.filterSelectAllText}
              variant="ghost"
              size="xs"
              disabled={this.filterOptions.every((option) =>
                this.filterValues.includes(option.value),
              )}
              onClick={() => this.emitFilter(this.filterOptions.map((option) => option.value))}
            />
            <tds-button
              text={this.filterClearAllText}
              variant="ghost"
              size="xs"
              disabled={this.filterValues.length === 0}
              onClick={() => this.emitFilter([])}
            />
          </div>
        </div>
      </tds-popover-canvas>
    );
  }

  headerCellContent = () => {
    const columnTitle = this.cellValue || this.host.textContent?.trim() || 'Column';
    const sortOnly = this.sortable && !this.filterable;

    const title = (
      <span
        class={{
          'tds-table__filter-title': this.filterable,
          'tds-table__header-button-text': sortOnly,
        }}
        style={this.filterable ? { textAlign: this.textAlignState } : undefined}
      >
        {this.cellValue}
        <slot />
      </span>
    );

    return (
      <div
        class={{
          'tds-table__filter-header': this.filterable,
          'tds-table__sort-header': sortOnly,
          'tds-table__header-text': !this.filterable && !this.sortable,
          'tds-table__header-text-no-padding':
            !this.filterable && !this.sortable && this.disablePadding,
        }}
        style={!this.filterable && !this.sortable ? { textAlign: this.textAlignState } : undefined}
        onFocusout={this.filterable ? this.onFilterFocusOut : undefined}
      >
        {sortOnly ? (
          <button
            class="tds-table__header-button"
            onClick={this.sortButtonClick}
            style={{ justifyContent: this.textAlignState }}
            aria-label={this.tdsAriaLabelSortButton}
          >
            {title}
            <tds-icon
              svgTitle={this.sortingDirection ? 'arrow down' : 'sorting'}
              class={{
                'tds-table__header-button-icon': true,
                'tds-table__header-button-icon--rotate': this.sortingDirection === 'asc',
              }}
              name={this.sortingDirection ? 'arrow_down' : 'sorting'}
              size="16px"
            />
          </button>
        ) : (
          title
        )}
        {this.filterable && (
          <div class="tds-table__header-actions">
            <tds-button
              class={{
                'tds-table__filter-trigger': true,
                'active': this.filterOpen || this.filterValues.length > 0,
              }}
              variant="ghost"
              size="xs"
              tdsAriaLabel={this.tdsAriaLabelFilterButton || `Filter ${columnTitle}`}
              tdsAriaHasPopup="dialog"
              tdsAriaExpanded={this.filterOpen}
              tdsAriaControls={this.filterPanelId}
              title={this.tdsAriaLabelFilterButton || `Filter ${columnTitle}`}
              disabled={!this.cellKey}
              ref={(element) => {
                this.filterTrigger = element;
              }}
              onClick={this.toggleFilter}
            >
              <tds-icon slot="icon" name="filters" size="16px" tdsAriaHidden />
            </tds-button>
            {this.sortable && (
              <tds-button
                class="tds-table__filter-sort"
                variant="ghost"
                size="xs"
                tdsAriaLabel={this.tdsAriaLabelSortButton || `Sort ${columnTitle}`}
                title={this.tdsAriaLabelSortButton || `Sort ${columnTitle}`}
                onClick={this.sortButtonClick}
              >
                <tds-icon
                  slot="icon"
                  name={this.sortingDirection ? 'arrow_down' : 'sorting'}
                  size="16px"
                  tdsAriaHidden
                  class={{ 'tds-table__filter-sort-ascending': this.sortingDirection === 'asc' }}
                />
              </tds-button>
            )}
          </div>
        )}
        {this.filterable && this.renderFilterMenu(columnTitle)}
      </div>
    );
  };

  onHeadCellHover = (key: string | undefined) => {
    this.internalTdsHover.emit({
      tableId: this.tableId,
      key: key ?? '',
    });
  };

  private getAriaSort(): 'ascending' | 'descending' | 'none' {
    if (this.sortingDirection === 'asc') return 'ascending';
    if (this.sortingDirection === 'desc') return 'descending';
    return 'none';
  }

  render() {
    return (
      <Host
        class={{
          'tds-table__header-cell': true,
          'tds-table__header-cell--sortable': this.sortable,
          'tds-table__header-cell--is-sorted': this.sortedByMyKey,
          'tds-table__header-cell--filterable': this.filterable,
          'tds-table__header-cell--custom-width': this.customWidth !== '',
          'tds-table--compact': this.compactDesign,
          'tds-table--divider': this.verticalDividers,
          'tds-table--no-min-width': this.noMinWidth,
          'tds-table--extra-column': this.multiselect || this.expandableRows,
          'tds-table--toolbar-available': this.enableToolbarDesign,
          'tds-table--no-padding': this.disablePadding,
        }}
      >
        <th
          style={{ minWidth: this.customWidth }}
          onMouseOver={() => this.onHeadCellHover(this.cellKey)}
          onFocus={() => this.onHeadCellHover(this.cellKey)}
          onMouseLeave={() => this.onHeadCellHover('')}
          onBlur={() => this.onHeadCellHover('')}
          aria-sort={this.getAriaSort()}
          colSpan={this.colSpan}
          rowSpan={this.rowSpan}
        >
          {this.headerCellContent()}
        </th>
      </Host>
    );
  }
}
