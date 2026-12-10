import { expect } from "storybook/test";
import TaigiCover from "./TaigiCover";
import { BannerBox } from "../../foundations/BannerBox";
import { figmaDesign } from "../../foundations/figmaDesign";

const meta = {
  title: "Case Study/Taigi/Cover",
  component: TaigiCover,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    design: figmaDesign("137:121"),
    docs: {
      description: {
        component:
          "台語文教學共融平台的案例頁封面，用 Figma 圖層（137:121：背景、鯨魚、Tsui水 logo）組成。**兩個提案待定**：`logo` 在標題上方放團隊 logo 當署名；`nologo` 只放平台名稱。定案前，案例頁網址加 `?cover=nologo` 可以預覽第二案。",
      },
    },
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["logo", "nologo"],
      description: "logo：標題上方有 Tsui水 團隊 logo｜nologo：只有平台名稱。未指定時讀網址 `?cover=`。",
      table: { defaultValue: { summary: "logo" } },
    },
  },
  render: (args) => <BannerBox><TaigiCover {...args} /></BannerBox>,
};
export default meta;

export const WithLogo = {
  name: "提案 A · 有 logo",
  args: { variant: "logo" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-variant='logo']")).not.toBeNull();
  },
};

export const NoLogo = {
  name: "提案 B · 沒有 logo",
  args: { variant: "nologo" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-variant='nologo']")).not.toBeNull();
  },
};

export const WithLogoMobile = {
  name: "提案 A · 手機",
  args: { variant: "logo" },
  // The cover switches layout on the viewport (< 640px), so preview at phone width
  globals: { viewport: { value: "phone" } },
  render: (args) => <BannerBox narrow><TaigiCover {...args} /></BannerBox>,
};

export const NoLogoMobile = {
  name: "提案 B · 手機",
  args: { variant: "nologo" },
  globals: { viewport: { value: "phone" } },
  render: (args) => <BannerBox narrow><TaigiCover {...args} /></BannerBox>,
};

/** 兩案並排（桌機），方便決定。手機版看上面兩個「手機」story。 */
export const Compare = {
  name: "兩案並排",
  render: () => (
    <div style={{ display: "grid", gap: 32, maxWidth: "var(--layout-case-media)" }}>
      {["logo", "nologo"].map((v) => (
        <div key={v} style={{ display: "grid", gap: 8 }}>
          <p style={{ font: "var(--type-label)", letterSpacing: "var(--type-label-tracking)", margin: 0 }}>
            {v === "logo" ? "A · LOGO" : "B · NO LOGO"}
          </p>
          <BannerBox><TaigiCover variant={v} /></BannerBox>
        </div>
      ))}
    </div>
  ),
};
