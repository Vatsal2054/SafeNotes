import { Pin, Plus, Trash2, Sun, Moon, LogOut } from "lucide-react";
import { useNotes } from "../../context/NoteContext";
import { useAuth } from "../../context/AuthContext";
import useDarkMode from "../../helpers/useDarkMode";
import toast from "react-hot-toast";

const NotesSidebar = () => {
    const { notes, selectedNoteId, selectNote, createNote, deleteNote, pinNote } = useNotes();
    const { logout } = useAuth();
    const [isDark, toggleDark] = useDarkMode();

    const sortedNotes = [...notes].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });

    const pinnedNotes = sortedNotes.filter((n) => n.pinned);
    const unpinnedNotes = sortedNotes.filter((n) => !n.pinned);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        if (diffInHours < 1) return "Just now";
        if (diffInHours < 24) return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        if (diffInHours < 24 * 7) return date.toLocaleDateString([], { weekday: "short" });
        return date.toLocaleDateString([], { month: "short", day: "numeric" });
    };

    const getPreview = (content) => {
        const div = document.createElement("div");
        div.innerHTML = content;
        const text = div.textContent || div.innerText || "";
        return text.length > 60 ? text.substring(0, 60) + "…" : text;
    };

    const handleDeleteNote = (noteId) => {
        toast(
            (t) => (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: "220px" }}>
                    <div>
                        <p style={{ fontWeight: 600, margin: 0, fontSize: "13.5px", color: "var(--text-primary)" }}>Delete this note?</p>
                        <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "3px 0 0" }}>This cannot be undone.</p>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button
                            onClick={() => { deleteNote(noteId); toast.dismiss(t.id); }}
                            style={{
                                padding: "5px 14px",
                                background: "#eb5757",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >Delete</button>
                        <button
                            onClick={() => toast.dismiss(t.id)}
                            style={{
                                padding: "5px 14px",
                                background: "var(--surface3)",
                                color: "var(--text-secondary)",
                                border: "1px solid var(--border)",
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: 500,
                                cursor: "pointer",
                            }}
                        >Cancel</button>
                    </div>
                </div>
            ),
            {
                duration: Infinity,
                style: {
                    borderRadius: '16px',
                    padding: '12px',
                }
            }
        );
    };

    const iconBtnStyle = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "26px",
        height: "26px",
        borderRadius: "5px",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        color: "var(--text-muted)",
        transition: "background 0.12s, color 0.12s",
        flexShrink: 0,
    };

    const NoteItem = ({ note }) => {
        const isActive = note.id === selectedNoteId;
        return (
            <div
                onClick={() => selectNote(note.id)}
                className="note-item group"
                style={{
                    position: "relative",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    background: isActive ? "var(--note-selected-bg)" : "transparent",
                    marginBottom: "2px",
                    transition: "background 0.1s",
                }}
                onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = "var(--surface3)";
                }}
                onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = "transparent";
                }}
            >
                {/* Row 1: title + date */}
                <div style={{ display: "flex", alignItems: "center", gap: "4px", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0, flex: 1 }}>
                        {note.pinned && <Pin size={12} style={{ color: "var(--accent)", flexShrink: 0 }} />}
                        {note.encrypted && <span style={{ fontSize: "11px", lineHeight: 1 }}>🔒</span>}
                        <span style={{
                            fontSize: "14px",
                            fontWeight: isActive ? 600 : 500,
                            color: "var(--text-primary)",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                        }}>
                            {note.title || "Untitled"}
                        </span>
                    </div>
                    {/* Action icons — visible on hover */}
                    <div className="note-actions" style={{ display: "flex", gap: "2px", opacity: 0, transition: "opacity 0.1s" }}>
                        <button
                            onClick={(e) => { e.stopPropagation(); pinNote(note.id); }}
                            title={note.pinned ? "Unpin" : "Pin"}
                            style={{
                                ...iconBtnStyle,
                                width: "20px",
                                height: "20px",
                                color: note.pinned ? "var(--accent)" : "var(--text-muted)",
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = "var(--surface2)"}
                            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                        >
                            <Pin size={11} />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                            title="Delete"
                            style={{ ...iconBtnStyle, width: "20px", height: "20px" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--danger-bg)"; e.currentTarget.style.color = "var(--danger)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-muted)"; }}
                        >
                            <Trash2 size={11} />
                        </button>
                    </div>
                </div>

                {/* Row 2: preview + date */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "4px" }}>
                    <span style={{
                        fontSize: "12.5px",
                        color: "var(--text-muted)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        flex: 1,
                    }}>
                        {getPreview(note.content) || "No content"}
                    </span>
                    <span style={{ fontSize: "11.5px", color: "var(--text-muted)", flexShrink: 0, marginLeft: "6px" }}>
                        {formatDate(note.updatedAt || note.createdAt)}
                    </span>
                </div>
            </div>
        );
    };

    const SectionLabel = ({ label }) => (
        <div style={{
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            padding: "12px 10px 4px",
        }}>
            {label}
        </div>
    );

    return (
        <>
            {/* Hover effect styles injected via style tag */}
            <style>{`
                .note-item:hover .note-actions { opacity: 1 !important; }
            `}</style>

            <div style={{
                width: "260px",
                minWidth: "260px",
                display: "flex",
                flexDirection: "column",
                height: "100vh",
                background: "var(--surface)",
                overflow: "hidden",
            }}>
                {/* ── Sidebar top: app name + controls ─────────── */}
                <div style={{
                    height: "44px",
                    minHeight: "44px",
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: "16px",
                    paddingRight: "10px",
                    gap: "6px",
                    borderBottom: "1px solid var(--border)",
                    flexShrink: 0,
                }}>
                    <span style={{
                        fontSize: "20px",
                        fontWeight: 700,
                        color: "var(--text-primary)",
                        letterSpacing: "-0.01em",
                        flex: 1,
                    }}>
                        SafeNotes
                    </span>

                    {/* Dark mode toggle */}
                    <button
                        onClick={toggleDark}
                        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                        style={iconBtnStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--surface3)"; e.currentTarget.style.color = "var(--text-primary)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-muted)"; }}
                    >
                        {isDark ? <Sun size={14} /> : <Moon size={14} />}
                    </button>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        title="Logout"
                        style={iconBtnStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--danger-bg)"; e.currentTarget.style.color = "var(--danger)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-muted)"; }}
                    >
                        <LogOut size={14} />
                    </button>
                </div>

                {/* ── New Note button ──────────────────────────── */}
                <div style={{ padding: "14px 12px 8px" }}>
                    <button
                        onClick={createNote}
                        style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "8px 12px",
                            background: "var(--accent)",
                            color: "#fff",
                            border: "none",
                            borderRadius: "7px",
                            fontSize: "13.5px",
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "opacity 0.15s",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                    >
                        <Plus size={14} />
                        New Note
                    </button>
                </div>

                {/* ── Notes list ───────────────────────────────── */}
                <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 16px" }}>
                    {sortedNotes.length === 0 ? (
                        <div style={{
                            padding: "32px 16px",
                            textAlign: "center",
                            color: "var(--text-muted)",
                            fontSize: "13.5px",
                        }}>
                            <p style={{ margin: 0 }}>No notes yet</p>
                            <p style={{ margin: "6px 0 0", fontSize: "12.5px" }}>Create your first note</p>
                        </div>
                    ) : (
                        <>
                            {pinnedNotes.length > 0 && (
                                <>
                                    <SectionLabel label="Pinned" />
                                    {pinnedNotes.map((note) => <NoteItem key={note.id} note={note} />)}
                                    {unpinnedNotes.length > 0 && <SectionLabel label="Notes" />}
                                </>
                            )}
                            {unpinnedNotes.map((note) => <NoteItem key={note.id} note={note} />)}
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default NotesSidebar;