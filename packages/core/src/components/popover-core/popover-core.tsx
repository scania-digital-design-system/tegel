import {
  Component,
  Element,
  Host,
  Listen,
  h,
  Prop,
  State,
  Watch,
  EventEmitter,
  Event,
  Method,
} from '@stencil/core';
import { createPopper } from '@popperjs/core';
import type { Placement, Instance } from '@popperjs/core';
import generateUniqueId from '../../utils/generateUniqueId';
import { generateClassList } from '../../utils/classList';

@Component({
  tag: 'tds-popover-core',
  styleUrl: 'tds-popover-core.scss',
  shadow: false,
  scoped: true,
})
export class TdsPopoverCore {
  @Element() host!: HTMLTdsPopoverCoreElement;

  /** The CSS-selector for an element that will trigger the pop-over */
  @Prop({ reflect: true }) selector?: string;

  /** Element that will trigger the pop-over (takes priority over selector) */
  @Prop() referenceEl?: HTMLElement | null;

  /** Unique ID for the positioned popover element. */
  @Prop({ reflect: true }) popoverId: string = `tds-popover-core-${generateUniqueId()}`;

  /** Decides if the component should be visible from the start. */
  @Prop({ reflect: true }) defaultShow: boolean = false;

  /** Whether the popover should animate when being opened/closed or not */
  @Prop({ reflect: true }) animation: 'none' | 'fade' | string = 'none';

  /** Controls whether the Popover is shown or not. If this is set hiding and showing
   * will be decided by this prop and will need to be controlled from the outside. This
   * also means that clicking outside of the popover won't close it. Takes precedence over `defaultShow` prop.
   */
  @Prop({ reflect: true }) show: boolean | null = null;

  /** Decides the placement of the Popover Menu */
  @Prop({ reflect: true }) placement: Placement = 'auto';

  /** Sets the offset skidding */
  @Prop({ reflect: true }) offsetSkidding: number = 0;

  /** Sets the offset distance */
  @Prop({ reflect: true }) offsetDistance: number = 8;

  /** Array of modifier objects to pass to popper.js. See https://popper.js.org/docs/v2/modifiers/ */
  @Prop() modifiers: object[] = [];

  /** What triggers the popover to show */
  @Prop({ reflect: true }) trigger: 'click' | 'hover' | 'hover-popover' = 'click';

  /** Decides if the popover should hide automatically.
   * Alternatevly it can be hidden externally based on emitted events. */
  @Prop({ reflect: true }) autoHide: boolean = true;

  @State() isShown: boolean = false;

  @State() hasShownAtLeastOnce: boolean = false;

  /** Property for closing popover programmatically */
  @Method() async close() {
    this.setIsShown(false);
  }

  private renderedShowValue: boolean = false;

  private popperInstance: Instance | null = null;

  private target?: HTMLElement | null;

  private disableLogic: boolean = false;

  private openedByKeyboard: boolean = false;

  private targetObserver?: MutationObserver;

  /** @internal Show event. */
  @Event({
    eventName: 'internalTdsShow',
    composed: false,
    cancelable: false,
    bubbles: true,
  })
  internalTdsShow!: EventEmitter<void>;

  /** @internal Close event. */
  @Event({
    eventName: 'internalTdsClose',
    composed: false,
    cancelable: false,
    bubbles: false,
  })
  internalTdsClose!: EventEmitter<void>;

  @Listen('click', { target: 'window' })
  onAnyClick(event: MouseEvent) {
    if (this.trigger === 'click' && this.isShown && this.show === null) {
      // Source: https://lamplightdev.com/blog/2021/04/10/how-to-detect-clicks-outside-of-a-web-component/
      const isClickOutside = !event.composedPath().includes(this.host);
      if (isClickOutside) {
        this.setIsShown(false);
      }
    }
  }

  @Listen('internalTdsShow', { target: 'window' })
  onTdsShow(event: Event) {
    if (this.show === null) {
      const target = event.target as HTMLElement;
      if (target.id !== this.popoverId) {
        this.setIsShown(false);
      }
    }
  }

  @Listen('keydown', { target: 'window' })
  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.isShown) {
      this.setIsShown(false);
    }
  }

  /* To observe any change of show prop after an initial load */
  @Watch('show')
  onShowChange(newValue: boolean) {
    this.setIsShown(newValue);
  }

  @Watch('popoverId')
  onPopoverIdChange(popoverId: string) {
    this.host.id = popoverId;
  }

  @Watch('referenceEl')
  onReferenceElChanged(newValue: HTMLElement, oldValue: HTMLElement) {
    if (newValue !== oldValue) {
      this.initialize();
    }
  }

  @Watch('trigger')
  onTriggerChanged() {
    this.initialize();
  }

  @Watch('isShown')
  onIsShownChange(newValue: boolean) {
    if (newValue && this.openedByKeyboard) {
      // Wait for the next render cycle to ensure the popover is visible
      setTimeout(() => {
        this.focusFirstElement();
      }, 0);
    }
  }

  @Watch('selector')
  onSelectorChanged(newValue: string, oldValue: string) {
    if (newValue === oldValue) return;
    if (newValue) {
      this.disableLogic = false;
      this.initialize();
    }
  }

  private focusFirstElement() {
    // Try to find a focusable element inside the popover
    const focusableElements = this.host.querySelectorAll(
      'a[href], button, input, textarea, select, details, [tabindex]:not([tabindex="-1"])',
    );

    if (focusableElements.length > 0) {
      (focusableElements[0] as HTMLElement).focus();
    } else {
      // If no focusable elements found, make the popover itself focusable
      this.host.setAttribute('tabindex', '0');
      this.host.focus();
    }
  }

  private setIsShown = (isShown: boolean | ((s: boolean) => boolean)) => {
    if (typeof isShown === 'function') {
      this.isShown = isShown(this.isShown);
    } else {
      this.isShown = isShown;
    }
    if (this.isShown) {
      this.hasShownAtLeastOnce = true;
      this.internalTdsShow.emit();
    } else {
      this.internalTdsClose.emit();
      this.openedByKeyboard = false;
    }
  };

  private onClickTarget = (event: Event) => {
    event.stopPropagation();
    // Check if event was triggered by keyboard (Enter or Space)
    this.openedByKeyboard =
      event.type === 'keydown' ||
      (event as KeyboardEvent).key === 'Enter' ||
      (event as KeyboardEvent).key === ' ';
    this.setIsShown((isShown: boolean) => !isShown);
  };

  private onKeydownTarget = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openedByKeyboard = true;
      this.onClickTarget(event);
    }
  };

  private handleShow = (event: FocusEvent | MouseEvent) => {
    event.stopPropagation();
    // Check if event was triggered by keyboard (tab focus)
    this.openedByKeyboard = event.type === 'focusin';
    this.setIsShown(true);
  };

  private handleHide = (event: FocusEvent | MouseEvent) => {
    event.stopPropagation();
    this.setIsShown(false);
  };

  private initialize() {
    this.cleanUpTarget();

    this.observeTarget();
    this.syncTarget();
  }

  private syncTarget() {
    const newTarget = this.resolveTarget();

    if (newTarget === this.target) {
      return;
    }

    this.cleanUpTarget();
    this.target = newTarget;

    if (!newTarget) {
      console.error(`Could not initialize: reference element not found.`);
      return;
    }

    this.bindTarget();
  }

  private observeTarget() {
    if (this.targetObserver) {
      return;
    }

    this.targetObserver = new MutationObserver(() => {
      this.syncTarget();
    });

    this.targetObserver.observe(this.host.ownerDocument.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  private resolveTarget(): HTMLElement | null {
    if (this.referenceEl !== undefined) {
      return this.referenceEl;
    }

    if (this.selector) {
      return this.host.ownerDocument.querySelector<HTMLElement>(this.selector);
    }

    return null;
  }

  private bindTarget() {
    this.popperInstance = this.target
      ? createPopper(this.target, this.host, {
          strategy: 'fixed',
          placement: this.placement,
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [this.offsetSkidding, this.offsetDistance],
              },
            },
            ...this.modifiers,
          ],
        })
      : null;

    if (this.trigger === 'click' && this.show === null) {
      this.target?.addEventListener('click', this.onClickTarget);
      // Also handle keyboard activation via Enter and Space
      this.target?.addEventListener('keydown', this.onKeydownTarget);
    }

    if (this.trigger === 'hover' || this.trigger === 'hover-popover') {
      // For tabbing over element
      this.target?.addEventListener('focusin', this.handleShow);
      this.target?.addEventListener('focusout', this.handleHide);

      // For hovering over element with selector
      this.target?.addEventListener('mouseenter', this.handleShow);
      this.target?.addEventListener('mouseleave', this.handleHide);

      // For hovering over Popover itself
      if (this.trigger === 'hover-popover') {
        this.host.addEventListener('mouseenter', this.handleShow);
        this.host.addEventListener('mouseleave', this.handleHide);
      }
    }
  }

  private cleanUp() {
    this.targetObserver?.disconnect();
    this.targetObserver = undefined;

    this.cleanUpTarget();
  }

  private cleanUpTarget() {
    this.target?.removeEventListener('click', this.onClickTarget);
    this.target?.removeEventListener('keydown', this.onKeydownTarget);
    this.target?.removeEventListener('focusin', this.handleShow);
    this.target?.removeEventListener('focusout', this.handleHide);
    this.target?.removeEventListener('mouseenter', this.handleShow);
    this.target?.removeEventListener('mouseleave', this.handleHide);

    this.host?.removeEventListener('mouseenter', this.handleShow);
    this.host?.removeEventListener('mouseleave', this.handleHide);

    this.popperInstance?.destroy();

    this.popperInstance = null;
    this.target = undefined;
  }

  /* To enable initial loading of a component if user controls show prop */
  componentWillLoad() {
    this.host.id = this.popoverId;

    if (this.selector === undefined && this.referenceEl === undefined) {
      this.disableLogic = true;
      console.warn(
        'TDS-POPOVER-CORE: Popover internal logic disabled. Please provide a `selector` or `referenceEl` prop',
      );
      return;
    }

    this.initialize();

    // Ensure initial visibility is handled properly
    if (this.show === true || this.defaultShow === true) {
      this.setIsShown(true);
    } else {
      this.setIsShown(false);
    }
  }

  componentDidRender() {
    if (this.isShown && !this.renderedShowValue && !this.disableLogic) {
      // Here we update the popper position since its position is wrong
      // before it is rendered.
      this.popperInstance?.update();
    }
    this.renderedShowValue = this.isShown;
  }

  disconnectedCallback() {
    this.cleanUp();
  }

  render() {
    const classes = {
      'is-shown': (this.isShown && this.animation === 'none') || this.animation === undefined,
      'is-hidden': (!this.isShown && this.animation === 'none') || this.animation === undefined,
      'initially-hidden': !this.hasShownAtLeastOnce,
      'tds-animation-enter-fade': this.isShown && this.animation === 'fade',
      'tds-animation-exit-fade': !this.isShown && this.animation === 'fade',
    };

    const classList = generateClassList(classes);

    return (
      <Host role={this.host.getAttribute('role')} class={classList} id={this.popoverId}>
        <slot></slot>
      </Host>
    );
  }
}
