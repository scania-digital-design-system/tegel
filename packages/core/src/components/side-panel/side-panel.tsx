import {
  Component,
  Element,
  Event,
  EventEmitter,
  h,
  Host,
  Method,
  Prop,
  State,
  Watch,
} from '@stencil/core';
import generateUniqueId from '../../utils/generateUniqueId';

/**
 * @slot content - Slot for main content of Side Panel
 * */
@Component({
  tag: 'tds-side-panel',
  styleUrl: 'side-panel.scss',
  shadow: true,
})
export class TdsSidePanel {
  @Element() host!: HTMLElement;

  /** Only affects when dialog is true, to prevent clicking outside from closing the Side Panel  */
  @Prop({ reflect: true }) prevent: boolean = false;

  /** Controls whether the Side Panel is active or not */
  @Prop({ reflect: true }) active: boolean = false;

  /** Controls whether the Side Panel is a <dialog> or an <aside>. If set as true, will render an overlay */
  @Prop({ reflect: true }) dialog: boolean = false;

  /** Sets the header of the Side Panel. */
  @Prop({ reflect: true }) header: string = '';

  /** Sets the subheader of the Side Panel. */
  @Prop({ reflect: true }) subheader: string = '';

  /** CSS selector for the element that will toggle the Side Panel. */
  @Prop({ reflect: true }) selector?: string;

  /** Top position in pixels from where the Side Panel will start. Only applied when dialog is false */
  @Prop({ reflect: true }) top?: number;

  /** Top position in pixels to where the Side Panel will end. Only applied when dialog is false */
  @Prop({ reflect: true }) bottom?: number;

  @State() isActive: boolean = false;

  @State() topPosition: number = 0;

  @State() bottomPosition: number = 0;

  /** The element that had focus when the side panel opened, used to restore focus on close. */
  private focusOrigin: HTMLElement | null = null;

  private headerId = `tds-side-panel-header-${generateUniqueId()}`;
  private subheaderId = `tds-side-panel-subheader-${generateUniqueId()}`;

  /** Emits when the Side Panel is closed. */
  @Event({
    eventName: 'tdsClose',
    composed: true,
    cancelable: true,
    bubbles: true,
  })
  tdsClose!: EventEmitter<void>;

  /** Emits just before Side Panel is opened. */
  @Event({
    eventName: 'tdsOpen',
    composed: true,
    cancelable: true,
    bubbles: true,
  })
  tdsOpen!: EventEmitter<void>;

  /** Opens the Side Panel.  */
  @Method()
  async openSidePanel() {
    this.handleOpen();
  }

  /** Closes the Side Panel. */
  @Method()
  async closeSidePanel() {
    this.handleClose();
  }

  /** Returns Side Panel active state. */
  @Method()
  async checkActive() {
    return this.isActive;
  }

  @Watch('active')
  activeChanged(newValue: boolean, oldValue: boolean) {
    if (newValue === oldValue || newValue === undefined) return;

    this.isActive = newValue;

    if (newValue) {
      this.onOpen();
    } else {
      this.returnFocusOnClose();
    }
  }

  @Watch('top')
  topChanged(newValue: number) {
    if (this.dialog) return;
    this.topPosition = newValue;
  }

  @Watch('bottom')
  bottomChanged(newValue: number) {
    if (this.dialog) return;
    this.bottomPosition = newValue;
  }

  private handleClose = () => {
    const closeEvent = this.tdsClose.emit();
    if (closeEvent.defaultPrevented) return;

    this.isActive = false;
    this.returnFocusOnClose();
  };

  private handleOpen = () => {
    const showEvent = this.tdsOpen.emit();
    if (showEvent.defaultPrevented) return;

    this.isActive = true;
    this.onOpen();
    this.focusOnCollapseButton();
  };

  private focusOnCollapseButton() {
    const focusableCollapseButton = this.host.shadowRoot?.querySelector<HTMLElement>(
      'button.tds-side-panel__collapse-button',
    );

    if (focusableCollapseButton) focusableCollapseButton.focus();
  }

  /** Runs whenever the side panel is opened and updates it. */
  private onOpen() {
    const active = (this.host.getRootNode() as Document | ShadowRoot).activeElement;
    this.focusOrigin =
      (this.selector ? document.querySelector<HTMLElement>(this.selector) : null) ??
      (active instanceof HTMLElement ? active : null);
  }

  private returnFocusOnClose() {
    const referenceElement = this.focusOrigin;
    if (!referenceElement) {
      this.focusOnCollapseButton();
      return;
    }

    const potentialReferenceElements = [
      'a[href]',
      'area[href]',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'button:not([disabled])',
      'iframe',
      'object',
      'embed',
      '[contenteditable]',
      '[tabindex]:not([tabindex="-1"])',
    ];
    const isNativeFocusable = referenceElement.matches(potentialReferenceElements.join(','));

    const interactiveElement = isNativeFocusable
      ? referenceElement
      : referenceElement.querySelector<HTMLElement>(potentialReferenceElements.join(','));

    if (!interactiveElement) {
      this.focusOnCollapseButton();
      return;
    }

    interactiveElement.focus();
  }

  private handleReferenceElementClick = () => {
    if (this.isActive) {
      this.handleClose();
    } else {
      this.handleOpen();
    }
  };

  /** Check if there is a referenceElement or selector and adds event listener to them if so. */
  private setSelectorButton = () => {
    if (this.selector) {
      const referenceEl = document.querySelector<HTMLElement>(this.selector);
      if (referenceEl) {
        this.initializeReferenceElement(referenceEl);
      }
    }
  };

  /** Adds an event listener to the reference element that shows/closes the Side Panel. */
  private initializeReferenceElement = (referenceEl: HTMLElement) => {
    if (referenceEl) {
      referenceEl.addEventListener('click', this.handleReferenceElementClick);
    }
  };

  /** Checks if click on Side Panel is on overlay, if so it closes the Side Panel if prevent is not true. */
  private handleOverlayClick = (event: PointerEvent) => {
    if (this.isActive && this.prevent === false) {
      const targetList = event.composedPath();
      const target = targetList[0] as HTMLElement;
      if (target.classList[0] === 'tds-side-panel__overlay') {
        console.log('inside if');
        this.handleClose();
      }
    }
  };

  componentWillLoad() {
    if (this.active !== undefined) {
      this.isActive = this.active;
    }

    if (!this.dialog) {
      if (this.top) {
        this.topPosition = this.top;
      }

      if (this.bottom) {
        if (this.topPosition >= this.bottom) {
          console.warn('Tegel Side Panel component: Top should be less than bottom.');
          this.bottomPosition = 0;
        } else {
          this.bottomPosition = this.bottom;
        }
      }
    }

    this.setSelectorButton();
  }

  componentDidRender() {
    if (!this.dialog) {
      this.host.style.top = `${this.topPosition}px`;

      if (this.bottomPosition === 0) {
        this.host.style.bottom = '0';
      } else {
        this.host.style.height = `calc(${this.bottomPosition}px - ${this.topPosition}px)`;
      }
    }
  }

  renderAside() {
    return (
      <aside
        class={{
          'tds-side-panel__aside-wrapper': true,
          'tds-side-panel__aside-wrapper--collapsed': !this.isActive,
        }}
      >
        <button
          class="tds-side-panel__collapse-button"
          type="button"
          aria-expanded={this.isActive ? 'true' : 'false'}
          onClick={() => this.handleReferenceElementClick()}
        >
          <tds-icon
            slot="icon"
            size="20px"
            name={`${!this.isActive ? 'arrow_left' : 'arrow_right'}`}
            svgTitle={`${!this.isActive ? 'arrow left' : 'arrow right'}`}
          ></tds-icon>
        </button>
        <div class="tds-side-panel" tabindex="-1">
          {this.renderTopContent()}
          <slot name="content"></slot>
        </div>
      </aside>
    );
  }

  renderDialog() {
    return (
      <div
        onClick={(event: PointerEvent) => this.handleOverlayClick(event)}
        class={{
          'tds-side-panel__dialog-wrapper': true,
          'tds-side-panel__dialog-wrapper--inactive': !this.isActive,
        }}
      >
        <div class="tds-side-panel__overlay" />
        <dialog aria-modal="true" class="tds-side-panel" tabindex="-1">
          {this.renderTopContent()}
          <slot name="content"></slot>
        </dialog>
      </div>
    );
  }

  renderTopContent() {
    return (
      <div class="tds-side-panel__top-content">
        {this.header &&
          (this.dialog ? (
            <h1 id={this.headerId} class="header-text">
              {this.header}
            </h1>
          ) : (
            <h2 id={this.headerId} class="header-text">
              {this.header}
            </h2>
          ))}
        {this.subheader && (
          <span id={this.subheaderId} class="subheader-text">
            {this.subheader}
          </span>
        )}

        <button
          class="tds-side-panel__close"
          aria-label="side-panel-close"
          onClick={() => this.handleClose()}
        >
          <tds-icon name="cross" size="16px" svgTitle="close side panel" />
        </button>
      </div>
    );
  }

  render() {
    return <Host>{this.dialog ? this.renderDialog() : this.renderAside()}</Host>;
  }
}
