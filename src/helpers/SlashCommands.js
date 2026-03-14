import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import { ReactRenderer } from "@tiptap/react";
import tippy from "tippy.js";
import SlashCommandsList from "../components/Notes/SlashCommandsList";

// ── Command definitions ───────────────────────────────────────────────────────

export const SLASH_COMMANDS = [
    {
        category: "Text",
        title: "Heading 1",
        description: "Large section heading",
        icon: "H1",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run();
        },
    },
    {
        category: "Text",
        title: "Heading 2",
        description: "Medium section heading",
        icon: "H2",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run();
        },
    },
    {
        category: "Text",
        title: "Heading 3",
        description: "Small section heading",
        icon: "H3",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run();
        },
    },
    {
        category: "Text",
        title: "Paragraph",
        description: "Plain body text",
        icon: "P",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).setParagraph().run();
        },
    },
    {
        category: "Lists",
        title: "Bullet List",
        description: "Unordered list",
        icon: "•",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleBulletList().run();
        },
    },
    {
        category: "Lists",
        title: "Numbered List",
        description: "Ordered numbered list",
        icon: "1.",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleOrderedList().run();
        },
    },
    {
        category: "Lists",
        title: "Task List",
        description: "Checklist with checkboxes",
        icon: "☑",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleTaskList().run();
        },
    },
    {
        category: "Content",
        title: "Code Block",
        description: "Monospace code block",
        icon: "</>",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleCodeBlock().run();
        },
    },
    {
        category: "Content",
        title: "Blockquote",
        description: "Indented quote block",
        icon: "❝",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleBlockquote().run();
        },
    },
    {
        category: "Content",
        title: "Divider",
        description: "Horizontal rule",
        icon: "—",
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).setHorizontalRule().run();
        },
    },
];

// ── Tiptap extension ──────────────────────────────────────────────────────────

const SlashCommands = Extension.create({
    name: "slashCommands",

    addOptions() {
        return {
            suggestion: {
                char: "/",
                command: ({ editor, range, props }) => {
                    props.command({ editor, range });
                },
                items: ({ query }) => {
                    return SLASH_COMMANDS.filter(
                        (cmd) =>
                            cmd.title.toLowerCase().includes(query.toLowerCase()) ||
                            cmd.description.toLowerCase().includes(query.toLowerCase())
                    ).slice(0, 10);
                },
                render: () => {
                    let component;
                    let popup;

                    return {
                        onStart: (props) => {
                            component = new ReactRenderer(SlashCommandsList, {
                                props,
                                editor: props.editor,
                            });

                            popup = tippy("body", {
                                getReferenceClientRect: props.clientRect,
                                appendTo: () => document.body,
                                content: component.element,
                                showOnCreate: true,
                                interactive: true,
                                trigger: "manual",
                                placement: "bottom-start",
                                animation: "shift-away",
                                duration: [150, 100],
                            });
                        },

                        onUpdate(props) {
                            component.updateProps(props);
                            if (!props.clientRect) return;
                            popup[0].setProps({ getReferenceClientRect: props.clientRect });
                        },

                        onKeyDown(props) {
                            if (props.event.key === "Escape") {
                                popup[0].hide();
                                return true;
                            }
                            return component.ref?.onKeyDown(props) ?? false;
                        },

                        onExit() {
                            popup[0].destroy();
                            component.destroy();
                        },
                    };
                },
            },
        };
    },

    addProseMirrorPlugins() {
        return [
            Suggestion({
                editor: this.editor,
                ...this.options.suggestion,
            }),
        ];
    },
});

export default SlashCommands;
