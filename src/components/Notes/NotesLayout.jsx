import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNotes } from "../../context/NoteContext";
import { LogOut, Plus } from "lucide-react";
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
        <div className="h-screen max-w-screen bg-white flex flex-col overflow-hidden">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900">SmartNote</h1>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden max-w-screen">
                <NotesSidebar />
                <div className="flex flex-col !w-[80%] overflow-hidden">
                    {currentNote ? (
                        <NoteEditor note={currentNote} />
                    ) : (
                        <div className="flex-1 flex items-center justify-center bg-gray-50">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                                    <Plus size={24} className="text-gray-400" />
                                </div>
                                <p className="text-gray-500 text-lg font-medium">Select or create a note to get started</p>
                                <p className="text-gray-400 text-sm mt-1">Your notes will appear here</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotesLayout;