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
    },
    bottom: {
      name: 'Side Panel bottom position',
      description: 'Sets the bottom position of the Side Panel.',
      control: {
        type: 'number',
      },
    },
    collapsed: {
      name: 'Toggle Side Panel collapsed state',
      description: 'Toggles if the Side Panel is collapsed.',
      control: {
        type: 'boolean',
      },
    },
    showOverlay: {
      name: 'Overlay',
      description: 'Toggles if the Side Panel has overlay.',
      control: {
        type: 'boolean',
      },
    },
  },
  args: {
    headerText: 'Header text',
    subheaderText: 'This is subheader text',
    bodyContent:
      '"I beg your pardon, Dr. Lanyon," he replied civilly enough. "What you say is very well founded; and my impatience has shown its heels to my politeness. I come here at the instance of your colleague, Dr. Henry Jekyll, on a piece of business of some moment; and I understood..."',
    collapsed: false,
    top: undefined,
    bottom: undefined,
    showOverlay: true,
  },
};

const SidePanelTemplate = ({
  headerText,
  subheaderText,
  bodyContent,
  collapsed,
  showOverlay,
  top,
  bottom,
}) => {
  const collapsedClass = collapsed ? 'tl-side-panel__wrapper--collapsed' : '';
  const overlayClass = collapsed ? 'tl-side-panel__overlay--collapsed' : '';
  const topPosition = top ?? '0';
  const height = bottom ? `calc(${bottom}px - ${topPosition}px)` : '100%';
  const arrowDirection = collapsed ? 'left' : 'right';
  return `
    <!-- Required stylesheet 
      "@scania/tegel-lite/global.css"
      "@scania/tegel-lite/tl-side-panel.css"
    -->

    <!-- Optional stylesheet
      "@scania/tegel-lite/tl-button.css"
      "@scania/tegel-lite/tl-icon.css"
    -->
    <!-- Overlay -->
    ${showOverlay ? `<div class="tl-side-panel__overlay ${overlayClass}"></div>` : ''}

    <div class="tl-side-panel__wrapper ${collapsedClass}" style="top: ${topPosition}px; height: ${height};">
        <button class="tl-side-panel__collapse-button">
          <span class="tl-icon tl-icon--arrow_${arrowDirection} tl-icon--20" aria-hidden="true"></span>
        </button>
        <div class="tl-side-panel">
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
        </div>
      </div>

    <script>
    (function() {
      const collapseButton = document.querySelector('.tl-side-panel__collapse-button');
      const closeButton = document.querySelector('.tl-side-panel__close');
      const wrapper = document.querySelector('.tl-side-panel__wrapper');
      const overlay = document.querySelector('.tl-side-panel__overlay');
      const arrowIcon = collapseButton.querySelector('.tl-icon');
      collapseButton.addEventListener('click', () => {
        if(wrapper.classList.contains('tl-side-panel__wrapper--collapsed')) {
          wrapper.classList.remove('tl-side-panel__wrapper--collapsed');
          arrowIcon.classList.remove('tl-icon--arrow_left');
          arrowIcon.classList.add('tl-icon--arrow_right');
          if(${showOverlay}) {
            overlay.classList.remove('tl-side-panel__overlay--collapsed');
          }
        } else {
          wrapper.classList.add('tl-side-panel__wrapper--collapsed');
          arrowIcon.classList.add('tl-icon--arrow_left');
          arrowIcon.classList.remove('tl-icon--arrow_right');
          if(${showOverlay}) {
            overlay.classList.add('tl-side-panel__overlay--collapsed');
          }
        }

      });

      closeButton.addEventListener('click', () => {
        wrapper.classList.add('tl-side-panel__wrapper--collapsed');
        arrowIcon.classList.add('tl-icon--arrow_left');
        arrowIcon.classList.remove('tl-icon--arrow_right');
        if(${showOverlay}) {
          overlay.classList.add('tl-side-panel__overlay--collapsed');
        }
      });
    })();
    </script>

  `;
};

export const Default = SidePanelTemplate.bind({});
