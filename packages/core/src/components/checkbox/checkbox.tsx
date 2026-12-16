import {
  Component,
  h,
  Prop,
  Event,
  EventEmitter,
  Method,
  Element,
  Watch,
  Listen,
} from '@stencil/core';
import generateUniqueId from '../../utils/generateUniqueId';

/**
 * @slot label - Slot for the label text.
 */
@Component({
  tag: 'tds-checkbox',
  styleUrl: 'checkbox.scss',
  shadow: false,
  scoped: true,
})
export class TdsCheckbox {
  @Element() host!: HTMLElement;

  /** Name for the Checkbox's input element. */
  @Prop({ reflect: true }) name?: string;

  /** ID for the Checkbox's input element. Randomly generated if not specified. */
  @Prop({ reflect: true }) checkboxId: string = generateUniqueId();

  /** Sets the Checkbox in a disabled state */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Make the Checkbox required */
  @Prop({ reflect: true }) required: boolean = false;

  /** Sets the Checkbox as checked */
  @Prop({ reflect: true, mutable: true }) checked: boolean = false;

  /** Sets the Checkbox as indeterminate */
  @Prop({ reflect: true, mutable: true }) indeterminate: boolean = false;

  /** Value for the Checkbox */
  @Prop({ reflect: true }) value?: string;

  /** Value to be used for the aria-label attribute */
  @Prop({ reflect: true }) tdsAriaLabel?: string;

  /** Value to be used for the aria-describedby attribute */
  @Prop({ reflect: true }) tdsAriaDescribedby?: string;

  private inputElement!: HTMLInputElement;

  /** Toggles the checked value of the component. */
  @Method()
  async toggleCheckbox() {
    this.checked = !this.checked;
    this.indeterminate = false;
    return {
      checkboxId: this.checkboxId,
      checked: this.checked,
    };
  }

  /** Method to programmatically focus the checkbox element */
  @Method()
  async focusElement() {
    if (this.inputElement) {
      this.inputElement.focus();
    }
  }

  @Watch('indeterminate')
  handleIndeterminateState() {
    this.inputElement.indeterminate = this.indeterminate;
  }

  @Watch('checked')
  handleCheckedChange(checked: boolean) {
    if (this.inputElement) {
      this.inputElement.checked = checked;
      this.inputElement.setAttribute('aria-checked', String(checked));
    }
  }

  /** Sends unique Checkbox identifier and checked status when it is checked/unchecked. */
  @Event({
    eventName: 'tdsChange',
    composed: true,
    cancelable: false,
    bubbles: true,
  })
  tdsChange!: EventEmitter<{
    checkboxId: string;
    checked: boolean;
    indeterminate: boolean;
    value?: string;
  }>;

  handleChange = () => {
    this.checked = !this.checked;
    this.indeterminate = false;
    this.tdsChange.emit({
      checkboxId: this.checkboxId,
      checked: this.checked,
      indeterminate: this.indeterminate,
      value: this.value,
    });
  };

  /** Focus event for the Checkbox */
  @Event({
    eventName: 'tdsFocus',
    composed: true,
    bubbles: true,
    cancelable: false,
  })
  tdsFocus!: EventEmitter<FocusEvent>;

  /** Set the input as focus when clicking the component */
  handleFocus(event): void {
    this.tdsFocus.emit(event);
  }

  /** Blur event for the Checkbox */
  @Event({
    eventName: 'tdsBlur',
    composed: true,
    bubbles: true,
    cancelable: false,
  })
  tdsBlur!: EventEmitter<FocusEvent>;

  /** Set the input as blur when clicking outside the component */
  handleBlur(event: FocusEvent): void {
    this.tdsBlur.emit(event);
  }

  /** Listens for a reset event inside a form */
  @Listen('reset', { target: 'document' })
  handleFormReset(event: Event) {
    if (this.host.closest('form') === event.target) {
      this.checked = false;
      this.indeterminate = false;
    }
  }

  render() {
    return (
      <div class="tds-checkbox">
        <input
          ref={(inputElement) => {
            if (inputElement) this.inputElement = inputElement;
          }}
          indeterminate={this.indeterminate}
          aria-checked={this.checked}
          aria-required={this.required}
          aria-label={this.tdsAriaLabel}
          aria-describedby={this.tdsAriaDescribedby}
          required={this.required}
          type="checkbox"
          name={this.name}
          value={this.value}
          id={this.checkboxId}
          checked={this.checked}
          disabled={this.disabled}
          onFocus={(event) => this.handleFocus(event)}
          onBlur={(event) => this.handleBlur(event)}
          onChange={() => {
            this.handleChange();
          }}
        />
        <label htmlFor={this.checkboxId}>
          <slot name="label"></slot>
        </label>
      </div>
    );
  }
}
