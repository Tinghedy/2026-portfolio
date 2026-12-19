import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { gsap, getMotion, prefersReducedMotion } from "../../motion/tokens";
import styles from "./Navbar.module.css";

const navLinks = [
  { to: "/", label: "主頁", end: true },
  { to: "/works", label: "作品集" },
  { to: "/blog", label: "Blog" },
  { to: "/notes", label: "Notes" },
  { to: "/portfolio", label: "Resume" },
  { to: "/admin", label: "Admin" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const bgRef = useRef(null);
  const innerRef = useRef(null);
  const logoRef = useRef(null);

  // 往下捲過一點點：整條變矮、logo 縮小、底色淡入；捲回最上面就倒著播。
  // 只動 transform / opacity（CHAIN_TASTE #27）：底色是一層獨立的 .bg，
  // 用 scaleY 收矮；內容往上移 SHRINK px，看起來就是上下留白變少。
  useEffect(() => {
    const m = getMotion();
    const reduced = prefersReducedMotion();
    const SHRINK = 8; // 上下留白各少 8px：16 → 8
    const tl = gsap.timeline({
      paused: true,
      defaults: { duration: reduced ? 0 : m.duration.focus, ease: m.ease.focus },
    });
    tl.to(bgRef.current, {
      autoAlpha: 1,
      scaleY: () => {
        const h = innerRef.current.offsetHeight;
        return (h - SHRINK * 2) / h;
      },
      transformOrigin: "top center",
    }, 0)
      .to(innerRef.current, { y: -SHRINK }, 0)
      .to(logoRef.current, { scale: 0.8, transformOrigin: "left center" }, 0);

    // 直接聽 window 捲動：Navbar 比 ScrollSmoother 早建立，ScrollTrigger 在這裡收不到
    let on = false;
    const onScroll = () => {
      const next = window.scrollY > 40;
      if (next === on) return;
      on = next;
      if (next) tl.play();
      else tl.reverse();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      tl.kill();
    };
  }, []);

  // Close menu on route change (also back/forward). Adjusting state during
  // render instead of in an effect avoids an extra render pass.
  const [menuPath, setMenuPath] = useState(location.pathname);
  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname);
    setMenuOpen(false);
  }

  // Esc closes the open menu
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <header className={styles.navbar}>
      <span ref={bgRef} className={styles.bg} aria-hidden="true" />
      <nav ref={innerRef} className={styles.inner}>
        <NavLink ref={logoRef} to="/" className={styles.logo} end>
          YT
        </NavLink>

        {/* Desktop links */}
        <ul className={styles.links}>
          {navLinks.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive ? `${styles.link} ${styles.active}` : styles.link
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Hamburger button */}
        <button
          className={`${styles.hamburger} ${menuOpen ? styles.open : ""}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      {/* Mobile overlay */}
      <div
        className={`${styles.overlay} ${menuOpen ? styles.overlayOpen : ""}`}
        aria-hidden={!menuOpen}
        // inert: closed menu links must not take keyboard focus
        inert={!menuOpen}
      >
        <ul className={styles.overlayLinks}>
          {navLinks.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive
                    ? `${styles.overlayLink} ${styles.active}`
                    : styles.overlayLink
                }
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
