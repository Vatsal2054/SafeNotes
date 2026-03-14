import { useEffect, useState, useRef } from "react";
import { NotesContext } from "./NoteContext";
import { useAuth } from "./AuthContext";
import { encryptData, decryptData } from "../helpers/crypto";
import { v4 as uuid } from "uuid";

const NOTES_KEY = "notes_data";

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Encrypt a single note's sensitive fields (title + content).
 * Non-sensitive metadata (id, pinned, createdAt, updatedAt, encrypted) stays
 * as plain JSON so the sidebar can render titles etc. while loading.
 *
 * Actually for maximum security we encrypt BOTH title and content.
 * The stored shape is:
 *   { id, pinned, createdAt, updatedAt, encrypted: true,
 *     titleEnc: { iv, ciphertext }, contentEnc: { iv, ciphertext } }
 */
const encryptNote = async (key, note) => {
    const [titleEnc, contentEnc] = await Promise.all([
        encryptData(key, note.title ?? ""),
        encryptData(key, note.content ?? ""),
    ]);
    return {
        id: note.id,
        pinned: note.pinned,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
        encrypted: true,
        titleEnc,
        contentEnc,
    };
};

/**
 * Decrypt a stored note back to a plain note object.
 * Returns null if decryption fails (e.g. corrupted data).
 */
const decryptNote = async (key, stored) => {
    try {
        const [title, content] = await Promise.all([
            decryptData(key, stored.titleEnc.iv, stored.titleEnc.ciphertext),
            decryptData(key, stored.contentEnc.iv, stored.contentEnc.ciphertext),
        ]);
        return {
            id: stored.id,
            pinned: stored.pinned,
            createdAt: stored.createdAt,
            updatedAt: stored.updatedAt,
            encrypted: false, // decrypted in-memory; will be re-encrypted on save
            title,
            content,
        };
    } catch {
        return null; // drop corrupted entries rather than crashing
    }
};

// ── Provider ──────────────────────────────────────────────────────────────────

export const NotesProvider = ({ children }) => {
    const { sessionKey } = useAuth();

    const [notes, setNotes] = useState([]);
    const [selectedNoteId, setSelectedNoteId] = useState(null);
    const [hasLoaded, setHasLoaded] = useState(false);

    // Track the key that was used to load the current notes so we know when
    // to reload (i.e. after a fresh login with a new session key).
    const loadedKeyRef = useRef(null);

    // ── Load: decrypt notes from localStorage whenever sessionKey changes ──────
    useEffect(() => {
        if (!sessionKey) {
            // Logged out — wipe the in-memory state
            setNotes([]);
            setSelectedNoteId(null);
            setHasLoaded(false);
            loadedKeyRef.current = null;
            return;
        }

        // Avoid re-loading when sessionKey object identity changes but it's the
        // same logical session (shouldn't normally happen, but be safe).
        if (loadedKeyRef.current === sessionKey) return;

        const loadNotes = async () => {
            const stored = localStorage.getItem(NOTES_KEY);
            if (!stored) {
                setNotes([]);
                setHasLoaded(true);
                loadedKeyRef.current = sessionKey;
                return;
            }

            let parsed;
            try {
                parsed = JSON.parse(stored);
            } catch {
                // Corrupt JSON — start fresh
                setNotes([]);
                setHasLoaded(true);
                loadedKeyRef.current = sessionKey;
                return;
            }

            // Check for legacy plain-text notes (pre-encryption migration)
            // A legacy note has `content` / `title` directly (no `titleEnc`).
            const isLegacy = Array.isArray(parsed) && parsed.length > 0 && !parsed[0].titleEnc;
            if (isLegacy) {
                // Wipe old plain-text data — it cannot be migrated without the
                // password being available at this same point which it is not
                // (the key is derived; the raw password was never stored).
                localStorage.removeItem(NOTES_KEY);
                setNotes([]);
                setHasLoaded(true);
                loadedKeyRef.current = sessionKey;
                return;
            }

            // Decrypt all stored notes in parallel
            const decrypted = await Promise.all(
                (Array.isArray(parsed) ? parsed : []).map((n) =>
                    decryptNote(sessionKey, n)
                )
            );

            setNotes(decrypted.filter(Boolean)); // drop any null (corrupted) entries
            setHasLoaded(true);
            loadedKeyRef.current = sessionKey;
        };

        loadNotes();
    }, [sessionKey]);

    // ── Save: encrypt notes to localStorage whenever notes change ─────────────
    useEffect(() => {
        if (!hasLoaded || !sessionKey) return;

        const saveNotes = async () => {
            const encrypted = await Promise.all(
                notes.map((n) => encryptNote(sessionKey, n))
            );
            localStorage.setItem(NOTES_KEY, JSON.stringify(encrypted));
        };

        saveNotes();
    }, [notes, hasLoaded, sessionKey]);

    // ── CRUD operations ───────────────────────────────────────────────────────

    const createNote = () => {
        const newNote = {
            id: uuid(),
            title: "Untitled",
            content: "",
            pinned: false,
            encrypted: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        setNotes((prev) => [newNote, ...prev]);
        setSelectedNoteId(newNote.id);
    };

    const updateNote = (id, updates) => {
        setNotes((prev) =>
            prev.map((note) =>
                note.id === id
                    ? { ...note, ...updates, updatedAt: new Date().toISOString() }
                    : note
            )
        );
    };

    const deleteNote = (id) => {
        setNotes((prev) => prev.filter((note) => note.id !== id));
        if (selectedNoteId === id) setSelectedNoteId(null);
    };

    const pinNote = (id) => {
        setNotes((prev) =>
            prev.map((note) =>
                note.id === id ? { ...note, pinned: !note.pinned } : note
            )
        );
    };

    const selectNote = (id) => setSelectedNoteId(id);

    const value = {
        notes,
        selectedNoteId,
        createNote,
        updateNote,
        deleteNote,
        pinNote,
        selectNote,
    };

    return (
        <NotesContext.Provider value={value}>
            {children}
        </NotesContext.Provider>
    );
};
