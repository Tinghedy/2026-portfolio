import { expect, userEvent, within, waitFor } from "storybook/test";
import Navbar from "./Navbar";

const meta = {
  title: "Components/Navbar",
  component: Navbar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "全站導覽列。目前頁面的連結是主色藍（C3：主色只給「現在在哪」），並帶 `aria-current=\"page\"`。連結字是 `--nav-link-font`（mono 14px）。捲動超過 80px 後底色變半透明白。窄螢幕收成漢堡選單：Esc 或點連結關閉，關著時選單裡的連結不會被 Tab 到（`inert`）。",
      },
    },
  },
};
export default meta;

export const Home = {
  name: "在主頁",
  parameters: { router: { initialEntries: ["/"] } },
  play: async ({ canvas }) => {
    const nav = within(canvas.getByRole("navigation"));
    await expect(nav.getByRole("link", { name: "主頁" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "作品集" })).not.toHaveAttribute("aria-current");
  },
};

export const OnWorks = {
  name: "在作品集",
  parameters: { router: { initialEntries: ["/works"] } },
  play: async ({ canvas }) => {
    const nav = within(canvas.getByRole("navigation"));
    await expect(nav.getByRole("link", { name: "作品集" })).toHaveAttribute("aria-current", "page");
    // "/" is an exact match, so 主頁 is not current on /works
    await expect(nav.getByRole("link", { name: "主頁" })).not.toHaveAttribute("aria-current");
  },
};

// Story tests run at the test browser's width, not the viewport global, so
// these query hidden elements too and check the overlay's `inert` directly.
const toggleOf = (canvas) => canvas.getByRole("button", { name: "Toggle menu", hidden: true });
const overlayOf = (canvas) =>
  canvas.getAllByRole("link", { name: "作品集", hidden: true }).at(-1).closest("[aria-hidden]");

export const Mobile = {
  name: "手機 · 選單關閉",
  parameters: { router: { initialEntries: ["/works"] } },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    await expect(toggleOf(canvas)).toHaveAttribute("aria-expanded", "false");
    // Closed menu: hidden from screen readers and its links can't be focused
    const overlay = overlayOf(canvas);
    await expect(overlay).toHaveAttribute("aria-hidden", "true");
    await expect(overlay).toHaveAttribute("inert");
  },
};

export const MobileMenuOpen = {
  name: "手機 · 選單打開",
  parameters: { router: { initialEntries: ["/works"] } },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, step }) => {
    const toggle = toggleOf(canvas);
    const overlay = overlayOf(canvas);

    await step("點漢堡打開", async () => {
      await userEvent.click(toggle);
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(overlay).toHaveAttribute("aria-hidden", "false");
      await expect(overlay).not.toHaveAttribute("inert");
    });

    await step("Esc 關閉", async () => {
      await userEvent.keyboard("{Escape}");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(overlay).toHaveAttribute("inert");
    });

    await step("再打開，停在打開的狀態給人看", async () => {
      await userEvent.click(toggle);
      await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "true"));
    });
  },
};
