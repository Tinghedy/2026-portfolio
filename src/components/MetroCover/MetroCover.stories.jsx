import { expect } from "storybook/test";
import MetroCover from "./MetroCover";
import { figmaDesign } from "../../foundations/figmaDesign";
import { BannerBox } from "../../foundations/BannerBox";

const meta = {
  title: "Case Study/MetroSense/Cover",
  component: MetroCover,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    design: figmaDesign("133:58"),
    docs: {
      description: {
        component:
          "MetroSense 案例頁的封面橫幅。不是一張平面圖，而是用 Figma 圖層（133:58）在程式裡組起來，所以桌機（824:467）和手機（4:3）可以各自排版。裝飾用（`aria-hidden`），案例標題負責說明。作品卡片仍用上傳的封面圖。",
      },
    },
  },
};
export default meta;

export const Desktop = {
  name: "桌機 · 824:467",
  render: () => <BannerBox><MetroCover /></BannerBox>,
  play: async ({ canvasElement }) => {
    const cover = canvasElement.querySelector("[aria-hidden='true']");
    await expect(cover.querySelectorAll("img")).toHaveLength(4);
  },
};

export const Mobile = {
  name: "手機 · 4:3",
  // The cover switches layout on the viewport (< 640px), so preview at phone width
  globals: { viewport: { value: "phone" } },
  render: () => <BannerBox narrow><MetroCover /></BannerBox>,
};
