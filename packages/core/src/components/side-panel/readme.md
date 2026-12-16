# tds-side-panel



<!-- Auto Generated Below -->


## Properties

| Property    | Attribute   | Description                                                                                         | Type                  | Default     |
| ----------- | ----------- | --------------------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `active`    | `active`    | Controls whether the Side Panel is active or not                                                    | `boolean`             | `false`     |
| `bottom`    | `bottom`    | Top position in pixels to where the Side Panel will end. Only applied when dialog is false          | `number \| undefined` | `undefined` |
| `dialog`    | `dialog`    | Controls whether the Side Panel is a <dialog> or an <aside>. If set as true, will render an overlay | `boolean`             | `false`     |
| `header`    | `header`    | Sets the header of the Side Panel.                                                                  | `string`              | `''`        |
| `prevent`   | `prevent`   | Only affects when dialog is true, to prevent clicking outside from closing the Side Panel           | `boolean`             | `false`     |
| `selector`  | `selector`  | CSS selector for the element that will toggle the Side Panel.                                       | `string \| undefined` | `undefined` |
| `subheader` | `subheader` | Sets the subheader of the Side Panel.                                                               | `string`              | `''`        |
| `top`       | `top`       | Top position in pixels from where the Side Panel will start. Only applied when dialog is false      | `number \| undefined` | `undefined` |


## Events

| Event      | Description                             | Type                |
| ---------- | --------------------------------------- | ------------------- |
| `tdsClose` | Emits when the Side Panel is closed.    | `CustomEvent<void>` |
| `tdsOpen`  | Emits just before Side Panel is opened. | `CustomEvent<void>` |


## Methods

### `checkActive() => Promise<boolean>`

Returns Side Panel active state.

#### Returns

Type: `Promise<boolean>`



### `closeSidePanel() => Promise<void>`

Closes the Side Panel.

#### Returns

Type: `Promise<void>`



### `openSidePanel() => Promise<void>`

Opens the Side Panel.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| `"content"` | Slot for main content of Side Panel |


## Dependencies

### Depends on

- [tds-icon](../icon)

### Graph
```mermaid
graph TD;
  tds-side-panel --> tds-icon
  style tds-side-panel fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
