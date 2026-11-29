import { MemoryRouter } from "react-router-dom";
import "../src/index.css";
import Cursor from "../src/components/Cursor/Cursor";

/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // 'error': any axe violation fails the story's test (and CI).
      // A story that needs an exception narrows it with
      // parameters.a11y.context.exclude and says why (see MetroHomeModes).
      test: "error"
    }
  },

  // Components use <Link>/<NavLink>/useNavigate, so every story needs a
  // router. A story can pick the current URL with
  // parameters: { router: { initialEntries: ["/works"] } }.
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter initialEntries={parameters.router?.initialEntries ?? ["/"]}>
        {/* Same custom cursor as the site (element in preview-body.html) */}
        <Cursor />
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default preview;
