import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { highlightRange, removeHighlight } from "../../lib/highlight";
import Label from "../../components/Label/Label";
import styles from "./BlogPost.module.css";
import Icon from "../../components/Icon/Icon";

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();
  const canHighlight = Boolean(session);
  const proseRef = useRef(null);
  // Floating action for the author: { kind: "add" | "remove", x, y, mark? }
  const [action, setAction] = useState(null);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    supabase
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .single()
      .then(({ data }) => {
        setPost(data ?? null);
        setLoading(false);
      });
  }, [slug]);

  // Author only: show "Highlight" over a text selection inside the post.
  useEffect(() => {
    if (!canHighlight) return;
    const onSelection = () => {
      const sel = window.getSelection();
      const root = proseRef.current;
      if (!sel || sel.isCollapsed || !root) {
        setAction((a) => (a?.kind === "add" ? null : a));
        return;
      }
      const range = sel.getRangeAt(0);
      if (!root.contains(range.commonAncestorContainer) || !sel.toString().trim()) return;
      const rect = range.getBoundingClientRect();
      setAction({ kind: "add", x: rect.left + rect.width / 2, y: rect.top });
    };
    const hide = () => setAction(null);
    document.addEventListener("selectionchange", onSelection);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("selectionchange", onSelection);
      window.removeEventListener("scroll", hide);
    };
  }, [canHighlight]);

  // Clicking an existing highlight offers "Remove".
  const onProseClick = (e) => {
    if (!canHighlight) return;
    const mark = e.target.closest("mark");
    if (!mark || !window.getSelection()?.isCollapsed) return;
    const rect = mark.getBoundingClientRect();
    setAction({ kind: "remove", x: rect.left + rect.width / 2, y: rect.top, mark });
  };

  const save = async () => {
    const html = proseRef.current.innerHTML;
    setSaveError("");
    const { error } = await supabase.from("posts").update({ content: html }).eq("id", post.id);
    if (error) {
      setSaveError("Couldn't save the highlight. Try again.");
      return;
    }
    setPost((p) => ({ ...p, content: html }));
  };

  const applyAction = () => {
    if (!action) return;
    if (action.kind === "add") {
      const sel = window.getSelection();
      if (!sel?.rangeCount) return;
      highlightRange(sel.getRangeAt(0), proseRef.current);
      sel.removeAllRanges();
    } else {
      removeHighlight(action.mark);
    }
    setAction(null);
    save();
  };

  if (loading) return (
    <main className={styles.page}>
      <p className={styles.stateText}>Loading…</p>
    </main>
  );

  if (!post) return (
    <main className={styles.page}>
      <div className={styles.topBar}>
        <button onClick={() => navigate("/blog")} className={styles.back}><Icon name="arrow-left" /> Back</button>
      </div>
      <p className={styles.stateText}>Post not found.</p>
    </main>
  );

  return (
    <main className={styles.page}>
     <div className={styles.frame}>

      {/* Back (top) */}
      <div className={styles.topBar}>
        <button onClick={() => navigate("/blog")} className={styles.back}><Icon name="arrow-left" /> Back</button>
      </div>

      <div className={styles.inner}>

        {/* Date + tags */}
        <div className={styles.meta}>
          {post.date && <Label as="time">{post.date}</Label>}
          {post.tags?.length > 0 && (
            <ul className={styles.tags}>
              {post.tags.map((t) => (
                <Label as="li" variant="outline" key={t}>{t}</Label>
              ))}
            </ul>
          )}
        </div>

        {/* Title */}
        <h1 className={styles.title}>{post.title}</h1>

        {/* Content */}
        {post.content && (
          <div
            ref={proseRef}
            className={styles.prose}
            onClick={onProseClick}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        )}

        {action && (
          <button
            type="button"
            className={styles.hlAction}
            style={{ left: action.x, top: action.y }}
            // Keep the text selection alive while clicking.
            onMouseDown={(e) => e.preventDefault()}
            onClick={applyAction}
          >
            {action.kind === "add" ? "Highlight" : "Remove highlight"}
          </button>
        )}
        {saveError && <p className={styles.hlError} role="alert">{saveError}</p>}

        {/* Back (bottom) */}
        <button
          onClick={() => navigate("/blog")}
          className={`${styles.back} ${styles.backBottom}`}
        >
          <Icon name="arrow-left" /> Back
        </button>

      </div>
     </div>
    </main>
  );
}
