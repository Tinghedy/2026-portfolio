import MetroHomeModes from "./MetroHomeModes";

const meta = {
  title: "Case Study/MetroSense/HomeModes",
  component: MetroHomeModes,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    // The mode that is off is faded on purpose (MetroSense's own design);
    // its text is skipped by the a11y check. Everything else is checked.
    a11y: { context: { exclude: ["[data-dimmed]"] } },
    docs: {
      description: {
        component: "MetroSense 主頁「工作／旅遊」雙模式（Figma 4047:4049）。點開關或手機切換模式。",
      },
    },
  },
};
export default meta;

export const Default = {};
