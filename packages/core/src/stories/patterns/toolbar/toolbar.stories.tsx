export default {
  title: 'Patterns/Toolbar/Toolbar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      source: {
        state: 'closed',
      },
    },
  },
  argTypes: {
    modeVariant: {
      name: 'Mode variant',
      description:
        'Mode variant adjusts component colors to have better visibility depending on global mode and background.',
      control: {
        type: 'radio',
      },
      options: ['Inherit from parent', 'Primary', 'Secondary'],
      table: {
        defaultValue: { summary: 'Inherit from parent' },
      },
    },
    configuration: {
      name: 'Configuration',
      description: 'Configures the display of the different components on the Toolbar.',
      control: {
        type: 'radio',
      },
      options: ['Title on the left side', 'Title in the middle', 'Title on the right side'],
      table: {
        defaultValue: { summary: 'Title in the middle' },
      },
    },
  },
  args: {
    modeVariant: 'Inherit from parent',
    configuration: 'Title in the middle',
  },
};

const Template = ({ modeVariant, configuration }) => {
  let toolbar = `<div class="left-container">
          <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
          <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
          <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
          </div>
          <div class="center-container">
          <h5>Title goes here</h5>
          </div>
          <div class="right-container">
            <tds-button type="button" size="md" variant="ghost"><tds-icon slot="icon" name="truck" size="20"></tds-icon></tds-button>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-text-field placeholder="Search all content" size="md"><tds-icon slot="prefix" name="search" size="20"></tds-icon></tds-text-field>
            <tds-button type="button" size="md" variant="ghost" text="Button text"></tds-button>
            <tds-button type="button" size="md" variant="secondary" text="Button text"></tds-button>
            <tds-button type="button" size="md" variant="primary" text="Button text"></tds-button>

          </div>`;

  switch (configuration) {
    case 'Title on the left side': {
      toolbar = `<div class="left-container">
          <h5>Title goes here</h5>
          </div>
          <div class="right-container">
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-button type="button" size="md" variant="ghost"><tds-icon slot="icon" name="truck" size="20"></tds-icon></tds-button>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-text-field placeholder="Search all content" size="md"><tds-icon slot="prefix" name="search" size="20"></tds-icon></tds-text-field>
            <tds-button type="button" size="md" variant="ghost" text="Button text"></tds-button>
            <tds-button type="button" size="md" variant="secondary" text="Button text"></tds-button>
            <tds-button type="button" size="md" variant="primary" text="Button text"></tds-button>

          </div>`;

      break;
    }
    case 'Title on the right side': {
      console.log('Entrei no left');
      toolbar = `<div class="left-container">
            <tds-button type="button" size="md" variant="ghost"><tds-icon slot="icon" name="truck" size="20"></tds-icon></tds-button>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-text-field placeholder="Search all content" size="md"><tds-icon slot="prefix" name="search" size="20"></tds-icon></tds-text-field>
            <tds-button type="button" size="md" variant="ghost" text="Button text"></tds-button>
            <tds-button type="button" size="md" variant="secondary" text="Button text"></tds-button>
            <tds-button type="button" size="md" variant="primary" text="Button text"></tds-button>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
            <tds-dropdown style="width: 150px;" placeholder="Label" size="md"></tds-dropdown>
          </div>
          <div class="right-container">
            <h5>Title goes here</h5>
          </div>`;

      break;
    }
    case 'Title in the middle':
    default:
      break;
  }

  return `
    <style>

      /* Note: to make the layout fill the entire viewport height you'll need to set the */
      /* height of the parent element and all of its ancestors to 100%. */
      /* Please note that using 'vh' for this can cause issues on some mobile browsers. */
      .demo-layout {
        min-height: 100%;
        display: flex;
        flex-direction: column;
      }
    
      /* If an extra button in the Header is required except on 
      very narrow screens, you can use classes like these: */
      .demo-hide {
        display: none;
      }

      @media (min-width: 992px) {
        .demo-lg-show {
          display: block;
        }
      }

       main {
        padding: 0 16px; 
        box-sizing: border-box;
        height: 72px;
        width: 100%;
      }
      .toolbar-container {
        display: flex;
        flex-direction: row;
        align-items: center;        
      }
      .left-container {
        display: flex;
        flex: 1 1 auto;
        gap: 16px;
        justify-content: flex-start;
      }
      .right-container {
        display: flex;
        flex: 1 1 auto;
        gap: 16px;
        justify-content: flex-end;
      }
      .center-container {
        display: flex;
        flex: 1 1 auto;
        gap: 16px;
        justify-content: center;
      }

      h5 {
        color: var(--color-text-soft);
      }
    </style>


    <div class="demo-layout">
      <tds-header>
        <!-- TODO setting aria-expanded="true" on the hamburger button does not work, as it is not
          copied to the button element -->
        <tds-header-hamburger id="demo-hamburger" onclick="demoSideMenu.open = true;demoHamburger.setAttribute('aria-expanded', true);" tds-aria-label="Open application drawer" aria-haspopup="true" aria-expanded="false"></tds-header-hamburger>

        <tds-header-title>
          Example: Toolbar
        </tds-header-title>

        <tds-header-item selected>
          <button onclick="alert('About us clicked');">
            About us
          </button>
        </tds-header-item>

        <tds-header-item>
          <a href="https://www.google.se">
            Truck types
          </a>
        </tds-header-item>

        <tds-header-dropdown>
          <span slot="label">Wheel types</span>
          <tds-header-dropdown-list>
            <tds-header-dropdown-list-item>
              <a href="https://tegel.scania.com">Hub-centric wheel</a>
            </tds-header-dropdown-list-item>
            <tds-header-dropdown-list-item>
              <a href="https://tegel.scania.com">Rim wheel</a>
            </tds-header-dropdown-list-item>
          </tds-header-dropdown-list>
        </tds-header-dropdown>

        <tds-header-item slot="end">
          <button onclick="alert('Calendar button clicked')">
            <tds-icon name="calendar" size="20px" svg-title="Calendar"></tds-icon>
          </button>
        </tds-header-item>

        <tds-header-launcher slot="end" tds-aria-label="Example launcher menu">
          <tds-header-launcher-grid-title>Operations and Logistics</tds-header-launcher-grid-title>
          <tds-header-launcher-grid>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="star" size="32"></tds-icon>
                ScaniaCare
              </a>
            </tds-header-launcher-grid-item>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="truck" size="32"></tds-icon>
                ScaniaInsight
              </a>
            </tds-header-launcher-grid-item>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="fuel_gauge" size="32"></tds-icon>
                ScaniaConnect
              </a>
            </tds-header-launcher-grid-item>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="star" size="32"></tds-icon>
                ScaniaPlan
              </a>
            </tds-header-launcher-grid-item>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="truck" size="32"></tds-icon>
                ScaniaTrack
              </a>
            </tds-header-launcher-grid-item>
          </tds-header-launcher-grid>
          <tds-header-launcher-grid-title>Customer Service</tds-header-launcher-grid-title>
          <tds-header-launcher-grid>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="star" size="32"></tds-icon>
                ScaniaNet
              </a>
            </tds-header-launcher-grid-item>
            <tds-header-launcher-grid-item>
              <a href="https://tegel.scania.com">
                <tds-icon name="truck" size="32"></tds-icon>
                ScaniaRisk
              </a>
            </tds-header-launcher-grid-item>
          </tds-header-launcher-grid>

        </tds-header-launcher>

        <tds-header-dropdown tds-aria-label="Example dropdown menu" slot="end" placement="end" no-dropdown-icon class="demo-hide demo-lg-show" selected>
          <img slot="icon" src="https://www.svgrepo.com/show/384676/account-avatar-profile-user-6.svg" alt="User menu."/>
          <tds-header-dropdown-list size="lg">
            <tds-header-dropdown-list-user
              header="Name Nameson"
              subheader="Company name">
            </tds-header-dropdown-list-user>
            <tds-header-dropdown-list-item selected>
              <a href="https://www.scania.com">My Instructions</a>
            </tds-header-dropdown-list-item>
            <tds-header-dropdown-list-item>
              <a href="https://www.scania.com">Task List</a>
            </tds-header-dropdown-list-item>
          </tds-header-dropdown-list>
        </tds-header-dropdown>

        <tds-header-brand-symbol slot="end">
          <a href="https://scania.com" aria-label="Scania website"></a>
        </tds-header-brand-symbol>

      </tds-header>

      <main ${modeVariant !== 'Inherit from parent' ? `class="tds-mode-variant-${modeVariant.toLowerCase()}"` : ''}>
        <div class="toolbar-container">
          ${toolbar}
        </div>
      </main>
    </div>
  `;
};

export const Toolbar = Template.bind({});
