import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

// Storybook's own UI in the design system's colours. Values mirror
// public/tokens.css (the manager can't read CSS variables).
const theme = create({
  base: "light",
  brandTitle: "Hedy Liang · Design System",
  brandUrl: "/",
  brandTarget: "_self",

  colorPrimary: "#1043E5", // --color-accent
  colorSecondary: "#1043E5",

  appBg: "#F6F6F6", // --color-bg-page
  appContentBg: "#FFFFFF", // --color-bg-raised
  appPreviewBg: "#F6F6F6",
  appBorderColor: "#DCDEE2", // --color-border-subtle
  appBorderRadius: 0, // --radius-none

  fontBase: "'Noto Sans TC', 'Helvetica Neue', Arial, sans-serif",
  fontCode: "'Space Mono', ui-monospace, Menlo, monospace",

  textColor: "#0A0A0C", // --color-text-primary
  textMutedColor: "#5A6069", // --color-text-secondary
  textInverseColor: "#FFFFFF",

  barBg: "#FFFFFF",
  barTextColor: "#5A6069",
  barSelectedColor: "#1043E5",
  barHoverColor: "#1043E5",

  inputBg: "#FFFFFF",
  inputBorder: "#C6CAD0", // --color-border-hairline
  inputTextColor: "#0A0A0C",
  inputBorderRadius: 0,
});

addons.setConfig({ theme });
