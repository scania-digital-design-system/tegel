# tl-side-panel

The Side Panel component provides a collapsible dialog sidebar responsive behavior.

## Usage

```html
  <div class="tl-side-panel__overlay"></div>

    <div class="tl-side-panel__wrapper">
        <button class="tl-side-panel__collapse-button">
          <span class="tl-icon tl-icon--arrow_right tl-icon--20" aria-hidden="true"></span>
        </button>
        <div class="tl-side-panel">
          <div class="tl-side-panel__top-content">
            <h2 class="tl-side-panel__header">This is a header</h2>
            <span class="tl-side-panel__subheader">This is a subheader</span>
            
            <button class="tl-side-panel__close">
              <span class="tl-icon tl-icon--cross tl-icon--16" aria-hidden="true"></span>
            </button>
            
          </div>
          <div class="tl-side-panel__content">
            <p>"This is the main content."</p>
          </div>
        </div>
      </div>
```

<br />

### Required Stylesheets

```
@scania/tegel-lite/global.css
@scania/tegel-lite/tl-side-panel.css
```

### Optional Stylesheets

```
@scania/tegel-lite/tl-icon.css
```

## Elements

| Element                               | HTML Element | Description                        |
| ------------------------------------- | ------------ | ---------------------------------- |
| `.tl-side-panel__wrapper`              | `<aside>`      | Wrapper for the component except overlay          |
| `.tl-side-panel__overlay`              | `<div>`      | Backdrop overlay                   |
| `.tl-side-panel`                | `<div>`    | Side Panel container                  |
| `.tl-side-panel__collapse-button`           | `<button>`      | Collapse button               |
| `.tl-side-panel__top-content`         | `<div>`      | Top content container          |
| `.tl-side-panel__close`                | `<button>`      | Close button               |
| `.tl-side-panel__header`           | `<h2>`       | Header                |
| `.tl-side-panel__subheader`             | `<span>`       | Subheader               |
| `.tl-side-panel__content`                 | `<div>`      | Body container               |

## Modifiers

### Side Panel Wrapper Layout Modifiers

Apply these classes to the `.tl-side-panel__wrapper` element.

| Modifier                      | Description                                   |
| ----------------------------- | --------------------------------------------- |
| `.tl-side-panel__wrapper--collapsed`    | Collapsed state                   |

### Side Panel Overlay Layout Modifiers

Apply these classes to the `.tl-side-panel__overlay` element.

| Modifier                      | Description                                   |
| ----------------------------- | --------------------------------------------- |
| `.tl-side-panel__overlay--collapsed`    | Hidden in collapsed state                   |


## JavaScript Required

The Side Panel component requires JavaScript to handle:
- Collapse/expand functionality
- Click outside to close (overlay)
- Keyboard navigation
- Control top and bottom positions if a look other than full height is intended
- Control collapse button's arrow direction (left/right)

----------------------------------------------

*Part of Tegel Lite (CSS) Design System*