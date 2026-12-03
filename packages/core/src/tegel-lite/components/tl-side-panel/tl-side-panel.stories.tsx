export default {
  title: 'Tegel Lite/Side Panel',
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    headerText: {
      name: 'Side Panel header',
      description: 'Sets the header text of the Side Panel.',
      control: {
        type: 'text',
      },
    },
    subheaderText: {
      name: 'Side Panel subheader',
      description: 'Sets the subheader text of the Side Panel.',
      control: {
        type: 'text',
      },
    },
    bodyContent: {
      name: 'Side Panel body content',
      description: 'Sets the body content of the Side Panel.',
      control: {
        type: 'text',
      },
    },
    top: {
      name: 'Side Panel top position',
      description: 'Sets the top position of the Side Panel.',
      control: {
        type: 'number',
      },
      if: { arg: 'dialog', eq: false },
    },
    bottom: {
      name: 'Side Panel bottom position',
      description: 'Sets the bottom position of the Side Panel.',
      control: {
        type: 'number',
      },
      if: { arg: 'dialog', eq: false },
    },
    active: {
      name: 'Toggle Side Panel active state',
      description: 'Toggles if the Side Panel is active.',
      control: {
        type: 'boolean',
      },
    },
    dialog: {
      name: 'Is dialog',
      description: 'Toggles if the Side Panel is <dialog> or <aside>.',
      control: {
        type: 'boolean',
      },
    },
    prevent: {
      name: 'Prevent',
      description: 'Prevents closing side panel when clicking overlay area.',
      control: {
        type: 'boolean',
      },
      if: { arg: 'dialog', eq: true },
    },
  },
  args: {
    headerText: 'Header text',
    subheaderText: 'This is subheader text',
    bodyContent:
      '<div style="display: flex; gap: 8px"><button class="tl-button tl-button--primary tl-button--xs">Button text</button><button class="tl-button tl-button--secondary tl-button--xs">Button text</button></div>',
    active: true,
    top: undefined,
    bottom: undefined,
    dialog: true,
    prevent: false,
  },
};

const SidePanelTemplate = ({
  headerText,
  subheaderText,
  bodyContent,
  active,
  top,
  bottom,
  dialog,
  prevent,
}) => {
  const inactiveClass = !active
    ? ` tl-side-panel__${dialog ? 'dialog' : 'aside'}-wrapper--inactive`
    : '';
  const topPosition = top ?? '0';
  const height = bottom ? `calc(${bottom}px - ${topPosition}px)` : '100%';
  const arrowDirection = !active ? 'left' : 'right';
  return `
    <!-- Required stylesheet 
      "@scania/tegel-lite/global.css"
      "@scania/tegel-lite/tl-side-panel.css"
    -->

    <!-- Optional stylesheet
      "@scania/tegel-lite/tl-icon.css"
    -->

    ${
      dialog
        ? `<div class="tl-side-panel__dialog-wrapper${inactiveClass}">
        <div class="tl-side-panel__overlay"></div>
        <dialog class="tl-side-panel">
          <div class="tl-side-panel__top-content">
            <h2 class="tl-side-panel__header">${headerText}</h2>
            <span class="tl-side-panel__subheader">${subheaderText}</span>
            
            <button class="tl-side-panel__close">
              <span class="tl-icon tl-icon--cross tl-icon--16" aria-hidden="true"></span>
            </button>
            
          </div>
          <div class="tl-side-panel__content">
            ${bodyContent}
          </div>
        </dialog>
      </div>`
        : `<aside class="tl-side-panel__aside-wrapper${inactiveClass}" style="top: ${topPosition}px; height: ${height};">
        <button class="tl-side-panel__collapse-button">
          <span class="tl-icon tl-icon--arrow_${arrowDirection} tl-icon--20" aria-hidden="true"></span>
        </button>
        <div class="tl-side-panel">
          <div class="tl-side-panel__top-content">
          ${dialog ? `<h1 class="tl-side-panel__header">${headerText}</h1>` : `<h2 class="tl-side-panel__header">${headerText}</h2>`}  
            <span class="tl-side-panel__subheader">${subheaderText}</span>
            
            <button class="tl-side-panel__close">
              <span class="tl-icon tl-icon--cross tl-icon--16" aria-hidden="true"></span>
            </button>
            
          </div>
          <div class="tl-side-panel__content">
            ${bodyContent}
          </div>
        </div>
      </aside>`
    }

    <script>
    (function() {
      const closeButton = document.querySelector('.tl-side-panel__close');
      if(${!dialog}) {
        const wrapper = document.querySelector('.tl-side-panel__aside-wrapper');
        const collapseButton = document.querySelector('.tl-side-panel__collapse-button');
        const arrowIcon = collapseButton.querySelector('.tl-icon');
        collapseButton.addEventListener('click', () => {
          if(wrapper.classList.contains('tl-side-panel__aside-wrapper--inactive')) {
            wrapper.classList.remove('tl-side-panel__aside-wrapper--inactive');
            arrowIcon.classList.remove('tl-icon--arrow_left');
            arrowIcon.classList.add('tl-icon--arrow_right');
          } else {
            wrapper.classList.add('tl-side-panel__aside-wrapper--inactive');
            arrowIcon.classList.add('tl-icon--arrow_left');
            arrowIcon.classList.remove('tl-icon--arrow_right');
          }
        });
      } else {
        const overlay = document.querySelector('.tl-side-panel__overlay');

        if (${!prevent}) {
          overlay.addEventListener('click', () => {
            const wrapper = document.querySelector('.tl-side-panel__dialog-wrapper');
            wrapper.classList.add('tl-side-panel__dialog-wrapper--inactive');
          });
        }
      }

      closeButton.addEventListener('click', () => {
        const wrapper = document.querySelector('.tl-side-panel__${dialog ? 'dialog' : 'aside'}-wrapper');

        wrapper.classList.add('tl-side-panel__${dialog ? 'dialog' : 'aside'}-wrapper--inactive');
        if(${!dialog}) {
          arrowIcon.classList.add('tl-icon--arrow_left');
          arrowIcon.classList.remove('tl-icon--arrow_right');      
        }
      });
    })();
    </script>

  `;
};

export const Default = SidePanelTemplate.bind({});
