import { MemoryRouter } from "react-router-dom";
import "../src/index.css";
import Cursor from "../src/components/Cursor/Cursor";

/** @type { import('@storybook/react-vite').Preview } */
// Viewport presets at the site's own CSS breakpoints (640 / 768 / 1024),
// one step below each, plus the 1600px page frame (--layout-max).
const viewports = {
  phone: { name: "Phone · 375", styles: { width: "375px", height: "812px" }, type: "mobile" },
  sm: { name: "< 640 · 639", styles: { width: "639px", height: "900px" }, type: "mobile" },
  md: { name: "≥ 640 · 640", styles: { width: "640px", height: "900px" }, type: "tablet" },
  lg: { name: "≥ 768 · 768", styles: { width: "768px", height: "1024px" }, type: "tablet" },
  xl: { name: "≥ 1024 · 1024", styles: { width: "1024px", height: "800px" }, type: "desktop" },
  desktop: { name: "Desktop · 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" },
  frame: { name: "Page frame · 1600", styles: { width: "1600px", height: "1000px" }, type: "desktop" },
};

const preview = {
  parameters: {
    viewport: { options: viewports },
    options: {
      storySort: { order: ["Introduction", "Foundations", ["Tokens", "Typography"], "Components", "Case Study"] },
    },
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
