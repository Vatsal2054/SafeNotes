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
                {/* Reserved editor topbar (44px – empty for now, future toolbar) */}
                <div style={{
                    height: "44px",
                    minHeight: "44px",
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: "16px",
                    paddingRight: "16px",
                    borderBottom: "1px solid var(--border)",
                    background: "var(--editor-bg)",
                    flexShrink: 0,
                }} />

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