import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import Label from "../../components/Label/Label";
import styles from "./Notes.module.css";
import Icon from "../../components/Icon/Icon";

// Cards are one neutral surface (CHAIN_TASTE #14, #16): the six pastel
// card colours and the matching dot in the modal were removed.
function NoteCard({ note, onClick }) {
  return (
    <article className={styles.card} onClick={onClick}>
      <div className={styles.cardTop}>
        <span className={styles.cardDate}>{note.date}</span>
      </div>
      <h2 className={styles.cardTitle}>{note.title}</h2>
      {note.summary && (
        <p className={styles.cardSummary}>{note.summary}</p>
      )}
      {note.tags?.length > 0 && (
        <div className={styles.cardTags}>
          {note.tags.map((tag) => (
            <Label key={tag} variant="outline">#{tag}</Label>
          ))}
        </div>
      )}
    </article>
  );
}

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTag, setActiveTag] = useState("all");
  const [selectedIdx, setSelectedIdx] = useState(null);

  useEffect(() => {
    supabase
      .from("notes")
      .select("id, title, date, tags, summary, content")
      .order("date", { ascending: false })
      .then(({ data, error }) => {
        if (error) setLoadError(true);
        else setNotes(data ?? []);
        setLoading(false);
      });
  }, []);

  const allTags = ["all", ...new Set(notes.flatMap((n) => n.tags ?? []))];
  const filtered =
    activeTag === "all"
      ? notes
      : notes.filter((n) => (n.tags ?? []).includes(activeTag));

  const isOpen = selectedIdx !== null;
  const selectedNote = isOpen ? filtered[selectedIdx] : null;
  const hasPrev = isOpen && selectedIdx > 0;
  const hasNext = isOpen && selectedIdx < filtered.length - 1;

  const prev = () => hasPrev && setSelectedIdx(i => i - 1);
  const next = () => hasNext && setSelectedIdx(i => i + 1);
  const close = () => setSelectedIdx(null);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, filtered.length]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <>
      <main className={`${styles.page} ${isOpen ? styles.blurred : ""}`}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <h1 className={styles.title}>Learning Notes</h1>
            <p className={styles.subtitle}>閱讀摘記 · 設計學習筆記</p>
          </div>
        </header>

        {allTags.length > 1 && (
          <div className={styles.tagBar}>
            {allTags.map((tag) => (
              <button
                key={tag}
                className={`${styles.tagBtn} ${activeTag === tag ? styles.tagActive : ""}`}
                onClick={() => setActiveTag(tag)}
              >
                {tag === "all" ? "All" : `#${tag}`}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p className={styles.empty}>Loading…</p>
        ) : loadError ? (
          <p className={styles.empty} role="alert">Couldn't load notes. Try again later.</p>
        ) : filtered.length === 0 ? (
          <p className={styles.empty}>No notes yet.</p>
        ) : (
          <div className={styles.grid}>
            {filtered.map((note, i) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => setSelectedIdx(i)}
              />
            ))}
          </div>
        )}
      </main>

      {isOpen && selectedNote && (
        <div className={styles.overlay} onClick={close}>

          {/* ── Left arrow ── */}
          <button
            className={`${styles.navArrow} ${styles.navLeft}`}
            onClick={(e) => { e.stopPropagation(); prev(); }}
            disabled={!hasPrev}
            aria-label="Previous note"
          >
            <Icon name="arrow-left" size={20} />
          </button>

          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{selectedNote.title}</h2>
              <span className={styles.modalCounter}>
                {selectedIdx + 1} / {filtered.length}
              </span>
              <button className={styles.modalClose} onClick={close} aria-label="Close">
                <Icon name="close" size={20} />
              </button>
            </div>

            <p className={styles.modalDate}><Icon name="calendar" /> {selectedNote.date}</p>

            {selectedNote.content ? (
              <div
                className={styles.modalBody}
                dangerouslySetInnerHTML={{ __html: selectedNote.content }}
              />
            ) : selectedNote.summary ? (
              <p className={styles.modalBody}>{selectedNote.summary}</p>
            ) : null}

            {selectedNote.tags?.length > 0 && (
              <div className={styles.modalTags}>
                {selectedNote.tags.map((tag) => (
                  <Label key={tag} variant="outline">#{tag}</Label>
                ))}
              </div>
            )}
          </div>

          {/* ── Right arrow ── */}
          <button
            className={`${styles.navArrow} ${styles.navRight}`}
            onClick={(e) => { e.stopPropagation(); next(); }}
            disabled={!hasNext}
            aria-label="Next note"
          >
            <Icon name="arrow-right" size={20} />
          </button>

        </div>
      )}
    </>
  );
}
