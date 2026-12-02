# tds-button

**NOTE:** When using the button with an icon only, each icon's real size is rendered considering the size + padding of the button.
<br>
- **Extra small** _(xs)_ → not possible to have icon inside;
<br>
- **Small** _(sm)_ → maximum size of the container for the icon is 16px;
<br>
- **Medium** _(md)_ & **Large** _(lg)_ → maximum size of the container for the icon is 20px;

<!-- Auto Generated Below -->


## Properties

| Property          | Attribute            | Description                                                                  | Type                                                                                    | Default     |
| ----------------- | -------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------- |
| `animation`       | `animation`          | Determines if and how the button should animate.                             | `"fade" \| "none"`                                                                      | `'none'`    |
| `disabled`        | `disabled`           | Control for disabled state of a component                                    | `boolean`                                                                               | `false`     |
| `fullbleed`       | `fullbleed`          | When enabled, the Button takes 100% width                                    | `boolean`                                                                               | `false`     |
| `modeVariant`     | `mode-variant`       | Set the mode variant of the Button.                                          | `"primary" \| "secondary" \| null`                                                      | `null`      |
| `name`            | `name`               | The name attribute allows for different ways of accessing the button element | `string \| undefined`                                                                   | `undefined` |
| `size`            | `size`               | Size of a Button                                                             | `"lg" \| "md" \| "sm" \| "xs"`                                                          | `'lg'`      |
| `tdsAriaControls` | `tds-aria-controls`  | Identifies the element controlled by the button.                             | `string \| undefined`                                                                   | `undefined` |
| `tdsAriaExpanded` | `tds-aria-expanded`  | Indicates whether the controlled element is expanded.                        | `boolean \| undefined`                                                                  | `undefined` |
| `tdsAriaHasPopup` | `tds-aria-has-popup` | Indicates the type of popup opened by the button.                            | `"dialog" \| "false" \| "grid" \| "listbox" \| "menu" \| "tree" \| "true" \| undefined` | `undefined` |
| `tdsAriaLabel`    | `tds-aria-label`     | The value to be used for the aria-label attribute if onlyIcon is set to true | `string \| undefined`                                                                   | `undefined` |
| `text`            | `text`               | Text displayed inside the Button                                             | `string \| undefined`                                                                   | `undefined` |
| `type`            | `type`               | Button's type                                                                | `"button" \| "reset" \| "submit"`                                                       | `'button'`  |
| `value`           | `value`              | The value attribute can be used when handling a form submission              | `string \| undefined`                                                                   | `undefined` |
| `variant`         | `variant`            | Variation of Button's design                                                 | `"danger" \| "ghost" \| "primary" \| "secondary"`                                       | `'primary'` |


## Methods

### `focusElement() => Promise<void>`

Focuses the native button.

#### Returns

Type: `Promise<void>`




## Slots

| Slot      | Description                                                      |
| --------- | ---------------------------------------------------------------- |
| `"icon"`  | Slot used to display an Icon in the Button.                      |
| `"label"` | Slot for the text injection. Serves as alternative to text prop. |


## Dependencies

### Used by

 - [tds-card](../card)
 - [tds-header-cell](../table/table-header-cell)
 - [tds-table-footer](../table/table-footer)
 - tds-table-header-filter
 - [tds-table-toolbar](../table/table-toolbar)

### Graph
```mermaid
graph TD;
  tds-card --> tds-button
  tds-header-cell --> tds-button
  tds-table-footer --> tds-button
  tds-table-header-filter --> tds-button
  tds-table-toolbar --> tds-button
  style tds-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
