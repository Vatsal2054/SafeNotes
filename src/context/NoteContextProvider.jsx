import { useEffect, useState } from "react";
import { NotesContext } from "./NoteContext";
import { v4 as uuid } from "uuid";

const NOTES_KEY = "notes_data";

export const NotesProvider = ({ children }) => {
    const [notes, setNotes] = useState([]);
    const [selectedNoteId, setSelectedNoteId] = useState(null);
    const [hasLoaded, setHasLoaded] = useState(false);


    useEffect(() => {
        const stored = localStorage.getItem(NOTES_KEY);
        if (stored) {
            setNotes(JSON.parse(stored));
        }
        setHasLoaded(true);
    }, []);

    useEffect(() => {
        if (!hasLoaded) return;
        localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    }, [notes]);

    const createNote = () => {
        console.log("Creating new note");
        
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
            prev.map((note) => (note.id === id ? { ...note, ...updates } : note))
        );
    };

    const deleteNote = (id) => {
        setNotes((prev) => prev.filter((note) => note.id !== id));
        if (selectedNoteId === id) {
            setSelectedNoteId(null);
        }
    };

    const pinNote = (id) => {
        setNotes((prev) =>
            prev.map((note) =>
                note.id === id ? { ...note, pinned: !note.pinned } : note
            )
        );
    };

    const encryptNote = (id, password) => {
        setNotes((prev) =>
            prev.map((note) =>
                note.id === id
                    ? {
                        ...note,
                        content: btoa(note.content + "::" + password), // placeholder only
                        encrypted: true,
                    }
                    : note
            )
        );
    };

    const decryptNote = (id, password) => {
        setNotes((prev) =>
            prev.map((note) => {
                if (note.id === id && note.encrypted) {
                    try {
                        const decoded = atob(note.content);
                        const [raw, pass] = decoded.split("::");
                        if (pass === password) {
                            return { ...note, content: raw, encrypted: false };
                        }
                    } catch {
                        return note;
                    }
                }
                return note;
            })
        );
    };

    const selectNote = (id) => {
        setSelectedNoteId(id);
    };

    const value = {
        notes,
        selectedNoteId,
        createNote,
        updateNote,
        deleteNote,
        pinNote,
        encryptNote,
        decryptNote,
        selectNote,
    };

    return (
        <NotesContext.Provider value={value}>
            {children}
        </NotesContext.Provider>
    );
};
