# tl-side-panel

The Side Panel component provides two options: it can either be a dialog, with full height and an overlay or an aside, which does not have an overlay, and has controlable top position and height. The distinction between the two is done mainly by the use of the wrapper class. For the dialog variant, one should also add a div for the overlay, whereas the aside version should have a collapse button inside the wrapper. See bellow the two supported options:

## Usage

### Dialog

```html


    <div class="tl-side-panel__dialog-wrapper">  
      <div class="tl-side-panel__overlay"></div>
        <dialog class="tl-side-panel">
          <div class="tl-side-panel__top-content">
            <h1 class="tl-side-panel__header">This is a header</h1>
            <span class="tl-side-panel__subheader">This is a subheader</span>
            
            <button class="tl-side-panel__close">
              <span class="tl-icon tl-icon--cross tl-icon--16" aria-hidden="true"></span>
            </button>
            
          </div>
          <div class="tl-side-panel__content">
            <p>"This is the main content."</p>
          </div>
        </dialog>
      </div>
```


### Aside

```html


    <aside class="tl-side-panel__aside-wrapper">  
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
      </aside>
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
| `.tl-side-panel__dialog-wrapper`              | `<div>`      | Wrapper for the side panel component (dialog variant)           |
| `.tl-side-panel__overlay`              | `<div>`      | Backdrop overlay (dialog variant)                    |
| `.tl-side-panel__aside-wrapper`              | `<aside>`      | Wrapper for the side panel component (aside variant)           |
| `.tl-side-panel__collapse-button`           | `<button>`      | Collapse button (aside version)              |
| `.tl-side-panel`                | `<div> or <dialog>`    | Side Panel (should be a dialog only in the dialog variant)                  |
| `.tl-side-panel__top-content`         | `<div>`      | Top content container (both variants)         |
| `.tl-side-panel__close`                | `<button>`      | Close button (both variants)              |
| `.tl-side-panel__header`           | `<h1> or <h2>`       | Header (should be h1 in dialog variant and h2 for aside)               |
| `.tl-side-panel__subheader`             | `<span>`       | Subheader (both variants)              |
| `.tl-side-panel__content`                 | `<div>`      | Body container (both variants)              |

## Modifiers

### Side Panel Wrapper Layout Modifiers

Apply these classes to the `.tl-side-panel__dialog-wrapper` element.

| Modifier                      | Description                                   |
| ----------------------------- | --------------------------------------------- |
| `.tl-side-panel__dialog-wrapper--inactive`    | Hidden state                  |

### Side Panel Overlay Layout Modifiers

Apply these classes to the `.tl-side-panel__aside-wrapper` element.

| Modifier                      | Description                                   |
| ----------------------------- | --------------------------------------------- |
| `.tl-side-panel__aside-wrapper--inactive`    | Collapsed state                   |


## JavaScript Required

The Side Panel component requires JavaScript to handle:
- Collapse/expand functionality - aside variant
- Show/hide functionality  - dialog variant
- Click outside to close (overlay) - dialog variant 
- Keyboard navigation
- Control top and bottom positions if a look other than full height is intended - aside variant
- Control collapse button's arrow direction (left/right) - aside variant 

----------------------------------------------

*Part of Tegel Lite (CSS) Design System*