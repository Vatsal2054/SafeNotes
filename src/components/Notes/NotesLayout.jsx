import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNotes } from "../../context/NoteContext";
import { FileText } from "lucide-react";
import NotesSidebar from "./NotesSidebar";
import NoteEditor from "./NoteEditor";

const NotesLayout = () => {
    const { selectedNoteId, selectNote, notes } = useNotes();
    const { logout } = useAuth();

    useEffect(() => {
        if (!selectedNoteId && notes.length > 0) {
            selectNote(notes[0].id);
        }
    }, [selectedNoteId, notes, selectNote]);

    const currentNote = notes.find((n) => n.id === selectedNoteId);

    return (
        <div style={{
            display: "flex",
            flexDirection: "row",
            height: "100vh",
            width: "100vw",
            overflow: "hidden",
            background: "var(--bg)",
        }}>
            <NotesSidebar />

            {/* Editor column */}
            <div style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                background: "var(--editor-bg)",
                borderLeft: "1px solid var(--border)",
            }}>
                {/* Reserved editor topbar */}
                <div style={{
                    height: "44px",
                    minHeight: "44px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingLeft: "16px",
                    paddingRight: "16px",
                    borderBottom: "1px solid var(--border)",
                    background: "var(--editor-bg)",
                    flexShrink: 0,
                }}>
                    <span
                        style={{
                            fontSize: "12.5px",
                            fontWeight: 500,
                            color: "var(--text-muted)",
                            transition: "color 0.15s ease",
                        }}
                    >
                        Created by&nbsp;
                    </span>
                    <a
                        href="https://vatsalbharkhada.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            fontSize: "12.5px",
                            fontWeight: 500,
                            color: "var(--accent)",
                            textDecoration: "none",
                            transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => e.target.style.textDecoration = "underline"}
                        onMouseLeave={(e) => e.target.style.textDecoration = "none"}
                    >
                        Vatsal Bharkhada
                    </a>
                </div>

                {/* Note content */}
                {currentNote ? (
                    <NoteEditor note={currentNote} />
                ) : (
                    <div style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: "12px",
                        background: "var(--editor-bg)",
                    }}>
                        <div style={{
                            width: "48px",
                            height: "48px",
                            borderRadius: "12px",
                            background: "var(--surface3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}>
                            <FileText size={22} style={{ color: "var(--text-muted)" }} />
                        </div>
                        <p style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: 500, margin: 0 }}>
                            Select or create a note
                        </p>
                        <p style={{ color: "var(--text-muted)", fontSize: "12.5px", margin: 0 }}>
                            Your notes will appear here
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotesLayout;