import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import Lightbox from "./Lightbox";

const IMAGE = {
  src: "/images/metrosense/metrosense-01-key-visual.webp",
  alt: "MetroSense 主視覺",
};

const meta = {
  title: "Components/Lightbox",
  component: Lightbox,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "用原生 `<dialog>` 全螢幕看單張原尺寸圖片：Esc 關閉、焦點鎖在對話框內、顯示在 top layer。",
      },
      story: { inline: false, iframeHeight: 480 },
    },
  },
  argTypes: {
    image: { control: "object" },
    onClose: { description: "對話框關閉時呼叫（Esc、關閉鈕、點背景）。" },
  },
  args: { onClose: fn() },
};
export default meta;

/** Click the thumbnail to open; Esc, the button or the backdrop closes it. */
export const Interactive = {
  play: async ({ canvas, args, step }) => {
    const ctx = {};
    await step("點縮圖打開", async () => {
      await userEvent.click(canvas.getByRole("img", { name: "開啟大圖" }));
      const dialog = await canvas.findByRole("dialog", { name: IMAGE.alt });
      await expect(dialog).toHaveAttribute("open");
      ctx.dialog = dialog;
      // autoFocus: keyboard users land on the close button
      await expect(canvas.getByRole("button", { name: "關閉" })).toHaveFocus();
    });
    // Esc is the browser's own <dialog> behaviour; synthetic key events
    // can't trigger it, so the test closes with the button.
    await step("關閉鈕關閉", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "關閉" }));
      await waitFor(() => expect(ctx.dialog).not.toHaveAttribute("open"));
      await expect(args.onClose).toHaveBeenCalled();
    });
  },
  render: (args) => {
    const [image, setImage] = useState(null);
    return (
      <>
        <button type="button" onClick={() => setImage(IMAGE)} style={{ border: 0, padding: 0, cursor: "zoom-in" }}>
          <img src={IMAGE.src} alt="開啟大圖" style={{ width: 240 }} />
        </button>
        <Lightbox
          image={image}
          onClose={() => {
            setImage(null);
            args.onClose?.();
          }}
        />
      </>
    );
  },
};

export const Open = {
  name: "打開",
  args: { image: IMAGE },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("dialog")).toHaveAttribute("open");
    await userEvent.click(canvas.getByRole("button", { name: "關閉" }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};

export const Closed = {
  name: "關閉（image = null）",
  args: { image: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
  },
};
