import { useEffect } from "react";
import { gsap } from "../../motion/tokens";

export default function Cursor() {
  useEffect(() => {
    // Only run on devices with a precise pointer (mouse)
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const cursor = document.querySelector(".cursor");
    if (!cursor) return;

    // 直接跟著滑鼠，不加延遲（之前用 tween 追，圈圈會在游標後面晃）
    const setX = gsap.quickSetter(cursor, "x", "px");
    const setY = gsap.quickSetter(cursor, "y", "px");
    const onMouseMove = (e) => {
      setX(e.clientX);
      setY(e.clientY);
    };

    // Event delegation — covers elements rendered by any route
    const isTarget = (el) => el.closest("a, button, [class*='card']");

    // 滑進 iframe（首頁 hero）後，外層收不到 mousemove，圈圈會卡在邊上：先藏起來
    const onMouseOver = (e) => {
      if (e.target.tagName === "IFRAME") cursor.style.visibility = "hidden";
      if (isTarget(e.target)) cursor.classList.add("is-hover");
    };
    const onMouseOut = (e) => {
      if (e.target.tagName === "IFRAME") cursor.style.visibility = "";
      if (isTarget(e.target)) cursor.classList.remove("is-hover");
    };

    window.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, []);

  // This component renders nothing — it only wires up JS behaviour
  return null;
}
