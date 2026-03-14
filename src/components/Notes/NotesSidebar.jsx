import { Pin, Plus, Trash2 } from "lucide-react";
import { useNotes } from "../../context/NoteContext";
import toast from "react-hot-toast";

const NotesSidebar = () => {
    const {
        notes,
        selectedNoteId,
        selectNote,
        createNote,
        deleteNote,
        pinNote,
    } = useNotes();

    const sortedNotes = [...notes].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 24 * 7) {
            return date.toLocaleDateString([], { weekday: 'short' });
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
    };

    const getPreview = (content) => {
        const div = document.createElement('div');
        div.innerHTML = content;
        const text = div.textContent || div.innerText || '';
        return text.length > 50 ? text.substring(0, 50) + '...' : text;
    };

    const handleDeleteNote = (noteId) => {
        toast((t) => (
            <div className="flex flex-col space-y-4 min-w-70">
                <div>
                    <p className="font-medium text-gray-900">Delete this note?</p>
                    <p className="text-sm text-gray-500">This action cannot be undone.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => {
                            deleteNote(noteId);
                            toast.dismiss(t.id);
                        }}
                        className="px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-2xl hover:bg-red-700 focus:outline-none"
                    >
                        Delete
                    </button>
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="px-3 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-2xl hover:bg-gray-50 focus:outline-none"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        ), {
            duration: Infinity,
        });
    };

    return (
        <div className="min-w-80 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
                <button
                    onClick={createNote}
                    className="w-full flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                    <Plus size={18} />
                    New Note
                </button>
            </div>

            {/* Notes List */}
            <div className="flex-1 overflow-y-auto">
                {sortedNotes.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                        <p>No notes yet</p>
                        <p className="text-sm">Create your first note to get started</p>
                    </div>
                ) : (
                    <div className="p-2">
                        {sortedNotes.map((note) => (
                            <div
                                key={note.id}
                                onClick={() => selectNote(note.id)}
                                className={`group relative p-3 mb-2 rounded-lg cursor-pointer transition-all hover:shadow-sm ${note.id === selectedNoteId
                                    ? 'bg-blue-50 border border-blue-200'
                                    : 'bg-white border border-transparent hover:border-gray-200'
                                    }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1 mb-1">
                                            {note.pinned && <Pin size={12} className="text-blue-600" />}
                                            {note.encrypted && <span className="text-xs">🔒</span>}
                                            <h3 className={`text-sm font-medium text-gray-900 truncate ${note.pinned ? 'font-semibold' : ''
                                                }`}>
                                                {note.title || 'Untitled'}
                                            </h3>
                                        </div>
                                        <p className="text-xs text-gray-500 line-clamp-2">
                                            {getPreview(note.content)}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {formatDate(note.updatedAt || note.createdAt)}
                                        </p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                pinNote(note.id);
                                            }}
                                            className={`p-1 rounded hover:bg-gray-100 ${note.pinned ? 'text-blue-600' : 'text-gray-400'
                                                }`}
                                            title={note.pinned ? 'Unpin' : 'Pin'}
                                        >
                                            <Pin size={12} />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteNote(note.id);
                                            }}
                                            className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-600"
                                            title="Delete"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotesSidebar;