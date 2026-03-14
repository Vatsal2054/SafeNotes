import { createContext, useContext } from "react";

export const NotesContext = createContext({
    notes: [],
    selectedNoteId: null,
    createNote: () => {},
    updateNote: () => {},
    deleteNote: () => {},
    pinNote: () => {},
    encryptNote: () => {},
    decryptNote: () => {},
    selectNote: () => {},
});

export const useNotes = () => {
    const context = useContext(NotesContext);
    if (!context) {
        throw new Error("useNotes must be used within a NotesProvider");
    }
    return context;
};
