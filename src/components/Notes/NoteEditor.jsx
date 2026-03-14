import { useEffect } from "react";
import { useNotes } from "../../context/NoteContext";
import { useEditor, EditorContent } from "@tiptap/react";
import { BubbleMenu, FloatingMenu } from "@tiptap/react/menus";

import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import SlashCommands from "../../helpers/SlashCommands";
import {
    Bold, Italic, Underline as UnderlineIcon,
    Strikethrough, Code, Link as LinkIcon,
    Highlighter, Heading1, Heading2, Heading3,
    Plus,
} from "lucide-react";

// ── Bubble menu toolbar ───────────────────────────────────────────────────────

const BubbleToolbar = ({ editor }) => {
    if (!editor) return null;

    const setLink = () => {
        const previousUrl = editor.getAttributes("link").href;
        const url = window.prompt("Enter URL:", previousUrl);
        if (url === null) return;
        if (url === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange("link").setLink({ href: url, target: "_blank" }).run();
    };

    const btnBase = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "27px",
        height: "27px",
        borderRadius: "5px",
        border: "none",
        cursor: "pointer",
        transition: "background 0.1s",
        fontSize: "13px",
        fontFamily: "inherit",
        color: "var(--bubble-text)",
    };

    const btn = (isActive) => ({
        ...btnBase,
        background: isActive ? "var(--accent)" : "transparent",
        color: isActive ? "var(--bubble-bg)" : "var(--bubble-text)",
    });

    const sep = (
        <div style={{ width: "1px", height: "16px", background: "var(--bubble-text)", opacity: 0.15, margin: "0 2px" }} />
    );

    return (
        <div style={{
            display: "flex",
            alignItems: "center",
            gap: "2px",
            background: "var(--bubble-bg)",
            borderRadius: "8px",
            padding: "4px 6px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.35)",
        }}>
            <button style={btn(editor.isActive("bold"))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }} title="Bold">
                <Bold size={13} />
            </button>
            <button style={btn(editor.isActive("italic"))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }} title="Italic">
                <Italic size={13} />
            </button>
            <button style={btn(editor.isActive("underline"))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleUnderline().run(); }} title="Underline">
                <UnderlineIcon size={13} />
            </button>
            <button style={btn(editor.isActive("strike"))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleStrike().run(); }} title="Strikethrough">
                <Strikethrough size={13} />
            </button>
            <button style={btn(editor.isActive("code"))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleCode().run(); }} title="Inline code">
                <Code size={13} />
            </button>
            <button
                style={{ ...btn(editor.isActive("highlight")), color: editor.isActive("highlight") ? "#fff" : "#f59e0b" }}
                onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHighlight().run(); }}
                title="Highlight"
            >
                <Highlighter size={13} />
            </button>
            <button style={btn(editor.isActive("link"))} onMouseDown={(e) => { e.preventDefault(); setLink(); }} title="Link">
                <LinkIcon size={13} />
            </button>

            {sep}

            <button style={btn(editor.isActive("heading", { level: 1 }))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 1 }).run(); }} title="Heading 1">
                <Heading1 size={13} />
            </button>
            <button style={btn(editor.isActive("heading", { level: 2 }))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }} title="Heading 2">
                <Heading2 size={13} />
            </button>
            <button style={btn(editor.isActive("heading", { level: 3 }))} onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 3 }).run(); }} title="Heading 3">
                <Heading3 size={13} />
            </button>
        </div>
    );
};

// ── Floating menu (shown on empty paragraph) ──────────────────────────────────

const FloatingToolbar = ({ editor }) => {
    if (!editor) return null;

    return (
        <div style={{
            display: "flex",
            alignItems: "center",
            opacity: 1, // Remove opacity as we will use the exact color
            pointerEvents: "none", // Let clicks pass through to editor
        }}>
            <div style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "15px", // Match editor font size
                color: "var(--text-placeholder)", // Exact placeholder color
                cursor: "text", // Show text cursor
                userSelect: "none",
                lineHeight: 1.75, // Match editor line height
            }}>
                <span>Start writing, or type <strong style={{ color: "var(--text-secondary)", fontWeight: 650 }}>/</strong> for commands…</span>
            </div>
        </div>
    );
};

// ── Main Editor ───────────────────────────────────────────────────────────────

const NoteEditor = ({ note }) => {
    const { updateNote } = useNotes();

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
                codeBlock: { HTMLAttributes: { class: "code-block" } },
            }),
            Underline,
            Link.configure({
                openOnClick: true,
                autolink: true,
                HTMLAttributes: { rel: "noopener noreferrer" },
            }),
            Highlight.configure({ multicolor: false }),
            Typography,
            Placeholder.configure({
                placeholder: "Start writing, or type / for commands…",
            }),
            TaskList,
            TaskItem.configure({ nested: true }),
            SlashCommands,
        ],
        content: note.content || "",
        editorProps: {
            attributes: {
                class: "tiptap-editor",
                style: "outline: none; min-height: 100%; padding: 14px 64px 80px;",
            },
        },
        onUpdate: ({ editor }) => {
            updateNote(note.id, { content: editor.getHTML() });
        },
    });

    // Sync content when switching between notes
    useEffect(() => {
        if (!editor) return;
        if (editor.getHTML() !== note.content) {
            editor.commands.setContent(note.content || "", false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [note.id]);

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", maxWidth: "100%", overflow: "hidden", background: "var(--editor-bg)" }}>

            {/* Outer scrollable container (takes up full width so scrollbar is on the far right) */}
            <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
                
                {/* Inner centered content container */}
                <div style={{
                    width: "100%",
                    maxWidth: "900px",
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                    minHeight: "100%", // ensure it takes at least full height
                }}>
                    {/* Title */}
                    <div style={{ padding: "80px 64px 8px" }}>
                        <input
                            type="text"
                            value={note.title}
                            onChange={(e) => updateNote(note.id, { title: e.target.value })}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    editor?.commands.focus();
                                }
                            }}
                            placeholder="Untitled"
                            style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "3rem",
                                fontWeight: 700,
                                letterSpacing: "-0.02em",
                                color: "var(--text-primary)",
                                width: "100%",
                                border: "none",
                                outline: "none",
                                background: "transparent",
                                lineHeight: 1.2,
                            }}
                        />
                    </div>

                    {/* Editor area */}
                    <div style={{ flex: 1 }}>
                        <EditorContent
                            editor={editor}
                            style={{ minHeight: "100%", cursor: "text" }}
                        />
                    </div>
                </div>
            </div>

            {/* Bubble menu — appears on text selection */}
            {editor && (
                <BubbleMenu
                    editor={editor}
                    tippyOptions={{ duration: [150, 100], animation: "shift-away" }}
                    shouldShow={({ editor, from, to }) =>
                        from !== to && !editor.isActive("codeBlock")
                    }
                >
                    <BubbleToolbar editor={editor} />
                </BubbleMenu>
            )}

            {/* Floating menu — appears on empty line */}
            {/* {editor && (
                <FloatingMenu
                    editor={editor}
                    tippyOptions={{ duration: [100, 50], placement: "left" }}
                    shouldShow={({ editor }) => {
                        const { selection } = editor.state;
                        const { $anchor, empty } = selection;
                        const isInParagraph = $anchor.parent.type.name === "paragraph";
                        return empty && isInParagraph && $anchor.parent.content.size === 0;
                    }}
                >
                    <FloatingToolbar editor={editor} />
                </FloatingMenu>
            )} */}

        </div>
    );
};

export default NoteEditor;