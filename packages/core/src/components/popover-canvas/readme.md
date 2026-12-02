# tds-popover-canvas

### Usage with @scania/tegel-angular
If you are using the `<tds-popover-canvas>` in an Angular environment and want to
use the `referenceEl` prop rather than the `selector` the referenced element can't be a Tegel component. We recommend wrapping the element in a native HTMLElement and using that as the `referenceEl`. See example below:

```html
<div #myReference>
  <tds-button text="Button"></tds-button>
</div>
<tds-popover-canvas [referenceEl]="myReference">
  <h2 class="tds-headline-02 tds-u-mt0">A Popover Canvas!</h2>
</tds-popover-canvas>

```

### Usage with @scania/tegel-react
If you are using the `<TdsPopoverCanvas>` in an React environment and want to
use the `referenceEl` prop rather than the `selector` the referenced element can't be a Tegel component. We recommend wrapping the element in a native HTMLElement and using that as the `referenceEl`. See example below:

```jsx
<div ref={myReference.current}>
  <TdsButton text="Button"></TdsButton>
</div>
<TdsPopoverCanvas referenceEl={myReference}>
  <h2 class="tds-headline-02 tds-u-mt0">A Popover Canvas!</h2>
</TdsPopoverCanvas>

```
<br>
### Controlled vs Uncontrolled

#### Uncontrolled mode
The popover component will be shown or hidden based on a `trigger` prop and `selector` or `referenceEl` prop.

Example:

```html
<button id="trigger">Open Popover</button>
<tds-popover-canvas [selector]="#trigger">
  <h2 class="tds-headline-02 tds-u-mt0">A Popover Canvas!</h2>
</tds-popover-canvas>
```

#### Controlled mode
The `open` prop can be used to control the visibility of the popover, meaning that the popover will be shown or hidden based on the `show` prop. Props `selector` or `referenceEl` are still needed in order to determine the position of the popover. 

Example:

```html
<button id="trigger" onClick="{() => showPopover = !showPopover}">Open Popover</button>
<tds-popover-canvas selector="#trigger" show="showPopover">
  <h2 class="tds-headline-02 tds-u-mt0">A Popover Canvas!</h2>
</tds-popover-canvas>

```

**Note:** Examples above is just for demonstration purposes, update it according to your framework syntax.

<!-- Auto Generated Below -->


## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                                                                                  | Type                                                                                                                                                                                                         | Default     |
| ---------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `animation`      | `animation`        | Whether the popover should animate when being opened/closed or not                                                                                                                                                                                                           | `string`                                                                                                                                                                                                     | `'none'`    |
| `defaultShow`    | `default-show`     | Decides if the component should be visible from the start.                                                                                                                                                                                                                   | `boolean`                                                                                                                                                                                                    | `false`     |
| `modeVariant`    | `mode-variant`     | Mode variant of the component, based on current mode.                                                                                                                                                                                                                        | `"primary" \| "secondary" \| null`                                                                                                                                                                           | `null`      |
| `modifiers`      | --                 | Array of modifier objects to pass to popper.js. See https://popper.js.org/docs/v2/modifiers/                                                                                                                                                                                 | `object[]`                                                                                                                                                                                                   | `[]`        |
| `offsetDistance` | `offset-distance`  | Sets the offset distance                                                                                                                                                                                                                                                     | `number`                                                                                                                                                                                                     | `8`         |
| `offsetSkidding` | `offset-skidding`  | Sets the offset skidding                                                                                                                                                                                                                                                     | `number`                                                                                                                                                                                                     | `0`         |
| `placement`      | `placement`        | Decides the placement of the Popover Canvas. See https://popper.js.org/docs/v2/constructors/#placement                                                                                                                                                                       | `"auto" \| "auto-end" \| "auto-start" \| "bottom" \| "bottom-end" \| "bottom-start" \| "left" \| "left-end" \| "left-start" \| "right" \| "right-end" \| "right-start" \| "top" \| "top-end" \| "top-start"` | `'auto'`    |
| `popoverId`      | `popover-id`       | Unique ID for the dialog, for use by a trigger's aria-controls.                                                                                                                                                                                                              | `string \| undefined`                                                                                                                                                                                        | `undefined` |
| `referenceEl`    | --                 | Element that will trigger the Popover (takes priority over selector)                                                                                                                                                                                                         | `HTMLElement \| null \| undefined`                                                                                                                                                                           | `undefined` |
| `selector`       | `selector`         | The CSS-selector for an element that will trigger the Popover                                                                                                                                                                                                                | `string \| undefined`                                                                                                                                                                                        | `undefined` |
| `show`           | `show`             | Controls whether the Popover is shown or not. If this is set hiding and showing will be decided by this prop and will need to be controlled from the outside. This also means that clicking outside of the popover won't close it. Takes precedence over `defaultShow` prop. | `boolean \| null`                                                                                                                                                                                            | `null`      |
| `tdsAlertDialog` | `tds-alert-dialog` | Role of the popover canvas component. Can be either 'alertdialog' for important messages that require immediate attention, or 'dialog' for regular messages.                                                                                                                 | `"alertdialog" \| "dialog"`                                                                                                                                                                                  | `'dialog'`  |
| `tdsAriaLabel`   | `tds-aria-label`   | Accessible name for the dialog.                                                                                                                                                                                                                                              | `string \| undefined`                                                                                                                                                                                        | `undefined` |


## Events

| Event      | Description                                                                    | Type                |
| ---------- | ------------------------------------------------------------------------------ | ------------------- |
| `tdsClose` | Emitted when an open popover closes, including via Escape or the close method. | `CustomEvent<void>` |


## Methods

### `close() => Promise<void>`

Property for closing popover programmatically

#### Returns

Type: `Promise<void>`




## Slots

| Slot          | Description                                           |
| ------------- | ----------------------------------------------------- |
|               | The default slot                                      |
| `"<default>"` | <b>Unnamed slot.</b> For the contents of the popover. |


## Dependencies

### Used by

 - [tds-header-cell](../table/table-header-cell)
 - [tds-header-dropdown](../header/header-dropdown)
 - [tds-header-launcher](../header/header-launcher)

### Depends on

- [tds-popover-core](../popover-core)

### Graph
```mermaid
graph TD;
  tds-popover-canvas --> tds-popover-core
  tds-header-cell --> tds-popover-canvas
  tds-header-dropdown --> tds-popover-canvas
  tds-header-launcher --> tds-popover-canvas
  style tds-popover-canvas fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
