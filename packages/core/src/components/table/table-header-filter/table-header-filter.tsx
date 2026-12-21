import { Component, Element, h, Host, Listen, Prop, State } from '@stencil/core';
import generateUniqueId from '../../../utils/generateUniqueId';

export interface TableFilterOption {
  value: string;
  label: string;
}

/** @internal */
@Component({
  tag: 'tds-table-header-filter',
  styleUrl: 'table-header-filter.scss',
  shadow: false,
  scoped: true,
})
export class TdsTableHeaderFilter {
  @Element() host!: HTMLElement;

  @Prop({ reflect: true }) columnTitle: string = '';

  @Prop({ reflect: true }) modeVariant: 'primary' | 'secondary' | null = null;

  @Prop({ reflect: true }) disabled: boolean = false;

  @Prop() filterOptions: TableFilterOption[] = [];

  @Prop() filterValues: string[] = [];

  @Prop({ reflect: true }) filterButtonLabel?: string;

  @Prop({ reflect: true }) filterSearchLabel: string = '';

  @Prop({ reflect: true }) searchPlaceholder: string = '';

  @Prop({ reflect: true }) selectAllText: string = '';

  @Prop({ reflect: true }) clearAllText: string = '';

  @Prop({ reflect: true }) noResultText: string = '';

  @Prop() selectionChange?: (selectedValues: string[]) => string[];

  @State() private filterOpen: boolean = false;

  @State() private filterQuery: string = '';

  @State() private filterTrigger?: HTMLTdsButtonElement;

  private filterSearch?: HTMLTdsTextFieldElement;

  private readonly filterPanelId: string = `table-filter-${generateUniqueId()}`;

  private focusFilterSearch: boolean = false;

  @Listen('click', { target: 'window' })
  onOutsideClick(event: MouseEvent) {
    if (this.filterOpen && !event.composedPath().includes(this.host)) {
      this.closeFilter();
    }
  }

  @Listen('keydown')
  onKeydown(event: KeyboardEvent) {
    if (this.filterOpen && event.key === 'Escape') {
      this.closeFilter(true);
    }
  }

  componentDidRender() {
    this.syncCheckboxes(this.filterValues);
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

  private syncCheckboxes(filterValues: string[]) {
    const panel = this.host.querySelector(`#${this.filterPanelId}`);
    panel?.querySelectorAll('tds-checkbox').forEach((checkbox) => {
      checkbox.checked = filterValues.includes(checkbox.value ?? '');
    });
  }

  private emitSelection(selectedValues: string[]) {
    const values = [...new Set(selectedValues)];
    const currentValues = this.selectionChange?.(values) ?? this.filterValues;
    this.syncCheckboxes(currentValues);
  }

  private onOptionChange(event: CustomEvent<{ checked: boolean }>, option: TableFilterOption) {
    const selected = new Set(this.filterValues);
    if (event.detail.checked) {
      selected.add(option.value);
    } else {
      selected.delete(option.value);
    }
    const optionValues = new Set(this.filterOptions.map((filterOption) => filterOption.value));
    this.emitSelection([
      ...this.filterOptions
        .filter((filterOption) => selected.has(filterOption.value))
        .map((filterOption) => filterOption.value),
      ...[...selected].filter((value) => !optionValues.has(value)),
    ]);
  }

  private readonly onFocusOut = (event: FocusEvent) => {
    const nextElement = event.relatedTarget as Node | null;
    if (this.filterOpen && nextElement && !this.host.contains(nextElement)) {
      this.closeFilter();
    }
  };

  render() {
    const searchedOptions = this.filterOptions.filter((option) =>
      option.label.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase()),
    );
    const buttonLabel = this.filterButtonLabel || `Filter ${this.columnTitle}`;

    return (
      <Host
        class={{
          'tds-mode-variant-primary': this.modeVariant === 'primary',
          'tds-mode-variant-secondary': this.modeVariant === 'secondary',
        }}
        onFocusout={this.onFocusOut}
      >
        <tds-button
          class={{
            'tds-table__filter-trigger': true,
            'active': this.filterOpen || this.filterValues.length > 0,
          }}
          variant="ghost"
          size="sm"
          modeVariant={this.modeVariant}
          tdsAriaLabel={buttonLabel}
          tdsAriaHasPopup="dialog"
          tdsAriaExpanded={this.filterOpen}
          tdsAriaControls={this.filterPanelId}
          title={buttonLabel}
          disabled={this.disabled}
          ref={(element) => {
            this.filterTrigger = element;
          }}
          onClick={this.toggleFilter}
        >
          <tds-icon slot="icon" name="doner" size="16px" tdsAriaHidden />
        </tds-button>
        <tds-popover-canvas
          class="tds-table__filter-popover"
          referenceEl={this.filterTrigger}
          modeVariant={
            this.modeVariant && (this.modeVariant === 'primary' ? 'secondary' : 'primary')
          }
          show={this.filterOpen}
          placement="bottom-end"
          offsetDistance={4}
          popoverId={this.filterPanelId}
          tdsAriaLabel={this.columnTitle}
          onTdsClose={(event) => {
            if (event.target === event.currentTarget) this.closeFilter();
          }}
        >
          <div class="tds-table__filter-panel">
            <tds-text-field
              class="tds-table__filter-search"
              size="sm"
              noMinWidth
              modeVariant={this.modeVariant}
              value={this.filterQuery}
              placeholder={this.searchPlaceholder}
              tdsAriaLabel={this.filterSearchLabel}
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
              <legend class="tds-table__filter-label">{this.columnTitle}</legend>
              {searchedOptions.map((option) => (
                <tds-checkbox
                  key={option.value}
                  value={option.value}
                  checked={this.filterValues.includes(option.value)}
                  onTdsChange={(event) => this.onOptionChange(event, option)}
                >
                  <span slot="label">{option.label}</span>
                </tds-checkbox>
              ))}
              {searchedOptions.length === 0 && (
                <output class="tds-table__filter-no-result">{this.noResultText}</output>
              )}
            </fieldset>
            {searchedOptions.length > 0 && (
              <div class="tds-table__filter-actions">
                <tds-button
                  text={this.selectAllText}
                  variant="ghost"
                  size="xs"
                  disabled={this.filterOptions.every((option) =>
                    this.filterValues.includes(option.value),
                  )}
                  onClick={() =>
                    this.emitSelection(this.filterOptions.map((option) => option.value))
                  }
                />
                <tds-button
                  text={this.clearAllText}
                  variant="ghost"
                  size="xs"
                  disabled={this.filterValues.length === 0}
                  onClick={() => this.emitSelection([])}
                />
              </div>
            )}
          </div>
        </tds-popover-canvas>
      </Host>
    );
  }
}
