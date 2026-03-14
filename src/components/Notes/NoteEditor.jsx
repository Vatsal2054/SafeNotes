import { useNotes } from "../../context/NoteContext";
// import { useAuth } from "../../context/AuthContext";
import { useEffect, useRef, useState } from "react";
import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Code,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    List,
    ListOrdered,
    ChevronDown,
    Link,
    Smile,
    MoreHorizontal,
    LogOut,
    Plus,
    Pin,
    Trash2,
    Sparkles
} from "lucide-react";
import { useGlossary } from "../../context/GlossaryContext";
import { getGlossaryFromGroq } from "../../helpers/glossary";

const NoteEditor = ({ note }) => {
    const { updateNote } = useNotes();
    const editorRef = useRef(null);
    const [showHeaderDropdown, setShowHeaderDropdown] = useState(false);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [activeFormats, setActiveFormats] = useState({});
    const [isGlossaryLoading, setIsGlossaryLoading] = useState(false);
    const { glossary, setGlossary } = useGlossary();

    // Check active formats
    const checkActiveFormats = () => {
        const formats = {};
        try {
            formats.bold = document.queryCommandState('bold');
            formats.italic = document.queryCommandState('italic');
            formats.underline = document.queryCommandState('underline');
            formats.strikethrough = document.queryCommandState('strikethrough');
            formats.justifyLeft = document.queryCommandState('justifyLeft');
            formats.justifyCenter = document.queryCommandState('justifyCenter');
            formats.justifyRight = document.queryCommandState('justifyRight');
            formats.justifyFull = document.queryCommandState('justifyFull');
            formats.insertUnorderedList = document.queryCommandState('insertUnorderedList');
            formats.insertOrderedList = document.queryCommandState('insertOrderedList');
        } catch (e) {
            // Fallback for browsers that don't support queryCommandState
            console.log("queryCommandState not supported:", e);
        }
        setActiveFormats(formats);
    };

    useEffect(() => {
        if (editorRef.current && note.content !== editorRef.current.innerHTML) {
            editorRef.current.innerHTML = note.content;
        }
    }, [note.id]);

    useEffect(() => {
        const editor = editorRef.current;
        if (editor) {
            editor.addEventListener('keyup', checkActiveFormats);
            editor.addEventListener('mouseup', checkActiveFormats);
            editor.addEventListener('focus', checkActiveFormats);
        }

        return () => {
            if (editor) {
                editor.removeEventListener('keyup', checkActiveFormats);
                editor.removeEventListener('mouseup', checkActiveFormats);
                editor.removeEventListener('focus', checkActiveFormats);
            }
        };
    }, []);

    useEffect(() => {
        const showTooltip = (e) => {
            // Check if the target has the glossary-highlight class
            const highlightEl = e.target.closest('.glossary_highlight');
            if (!highlightEl) return;

            const term = highlightEl.dataset.term;
            if (!term || !glossary[term]) return;

            // Remove any existing tooltip
            const existingTooltip = document.querySelector('.glossary-tooltip');
            if (existingTooltip) {
                existingTooltip.remove();
            }

            const tooltip = document.createElement("div");
            tooltip.className = "glossary-tooltip";

            // Create tooltip content
            const tooltipContent = document.createElement("div");
            tooltipContent.style.cssText = `
            position: fixed;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 12px 16px;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
            backdrop-filter: blur(10px);
            z-index: 9999;
            font-size: 14px;
            font-weight: 500;
            max-width: 200px;
            word-wrap: break-word;
            opacity: 0;
            transition: all 0.2s ease-out;
            pointer-events: none;
        `;

            const termTitle = document.createElement("div");
            termTitle.style.cssText = "font-weight: 600; margin-bottom: 4px; color: #fff;";
            termTitle.textContent = term;

            const definition = document.createElement("div");
            definition.style.cssText = "color: rgba(255,255,255,0.9); line-height: 1.4;";
            definition.textContent = glossary[term];

            const arrow = document.createElement("div");
            arrow.style.cssText = `
            position: absolute;
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
        `;

            tooltipContent.appendChild(termTitle);
            tooltipContent.appendChild(definition);
            tooltipContent.appendChild(arrow);
            tooltip.appendChild(tooltipContent);

            // Position tooltip
            const rect = highlightEl.getBoundingClientRect();
            const tooltipHeight = 100; // Approximate height
            const tooltipWidth = 200; // Max width

            // Check if there's space above, otherwise show below
            const spaceAbove = rect.top;
            const spaceBelow = window.innerHeight - rect.bottom;

            let topPosition, arrowPosition;
            if (spaceAbove > tooltipHeight + 20) {
                // Position above
                topPosition = rect.top - tooltipHeight - 10;
                arrow.style.cssText += `
                bottom: -6px;
                left: 50%;
                transform: translateX(-50%);
                border-top: 6px solid #667eea;
                border-bottom: none;
            `;
            } else {
                // Position below
                topPosition = rect.bottom + 10;
                arrow.style.cssText += `
                top: -6px;
                left: 50%;
                transform: translateX(-50%);
                border-bottom: 6px solid #667eea;
                border-top: none;
            `;
            }

            // Center horizontally
            let leftPosition = rect.left + (rect.width / 2) - (tooltipWidth / 2);
            leftPosition = Math.max(10, Math.min(window.innerWidth - tooltipWidth - 10, leftPosition));

            tooltipContent.style.top = `${topPosition}px`;
            tooltipContent.style.left = `${leftPosition}px`;

            document.body.appendChild(tooltip);

            // Animate in
            requestAnimationFrame(() => {
                tooltipContent.style.opacity = '1';
            });

            highlightEl._tooltip = tooltip;
        };

        const hideTooltip = (e) => {
            const highlightEl = e.target.closest('.glossary_highlight');
            if (highlightEl && highlightEl._tooltip) {
                const tooltip = highlightEl._tooltip;
                const tooltipContent = tooltip.querySelector('div');
                if (tooltipContent) {
                    tooltipContent.style.opacity = '0';
                    setTimeout(() => {
                        if (tooltip.parentNode) {
                            tooltip.parentNode.removeChild(tooltip);
                        }
                    }, 200);
                }
                highlightEl._tooltip = null;
            }
        };

        const editor = editorRef.current;
        if (editor) {
            editor.addEventListener("mouseover", showTooltip);
            editor.addEventListener("mouseout", hideTooltip);
        }

        return () => {
            if (editor) {
                editor.removeEventListener("mouseover", showTooltip);
                editor.removeEventListener("mouseout", hideTooltip);
            }
            // Clean up any remaining tooltips
            const tooltips = document.querySelectorAll('.glossary-tooltip');
            tooltips.forEach(tooltip => tooltip.remove());
        };
    }, [glossary]);

    const handleGlossaryHighlighting = async () => {
        setIsGlossaryLoading(true);
        try {
            const plainText = editorRef.current.innerText;
            const glossaryData = await getGlossaryFromGroq(plainText);
            setGlossary(glossaryData);

            // Get the current HTML content
            let html = editorRef.current.innerHTML;

            // Create a temporary div to work with DOM
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = html;

            // First remove existing highlights to avoid duplicates
            const existingHighlights = tempDiv.querySelectorAll('.glossary_highlight');
            existingHighlights.forEach(el => {
                const parent = el.parentNode;
                parent.replaceChild(document.createTextNode(el.textContent), el);
            });

            // Function to highlight text in text nodes only
            const highlightInTextNodes = (node) => {
                if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                    let text = node.textContent;
                    let hasHighlights = false;

                    // Apply highlights for each glossary term
                    Object.keys(glossaryData).forEach((term) => {
                        const regex = new RegExp(`\\b(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi');
                        if (regex.test(text)) {
                            text = text.replace(
                                regex,
                                '<span class="glossary_highlight" data-term="$1">$1</span>'
                            );
                            hasHighlights = true;
                        }
                    });

                    if (hasHighlights) {
                        const wrapper = document.createElement('div');
                        wrapper.innerHTML = text;

                        // Replace the text node with the highlighted content
                        const parent = node.parentNode;
                        while (wrapper.firstChild) {
                            parent.insertBefore(wrapper.firstChild, node);
                        }
                        parent.removeChild(node);
                    }
                } else if (node.nodeType === Node.ELEMENT_NODE) {
                    // Skip if already a glossary highlight
                    if (!node.classList.contains('glossary_highlight')) {
                        // Process child nodes
                        const childNodes = Array.from(node.childNodes);
                        childNodes.forEach(highlightInTextNodes);
                    }
                }
            };

            // Process all nodes in the temp div
            const childNodes = Array.from(tempDiv.childNodes);
            childNodes.forEach(highlightInTextNodes);

            // Update the editor content
            editorRef.current.innerHTML = tempDiv.innerHTML;
            updateNote(note.id, { content: tempDiv.innerHTML });

        } catch (error) {
            console.error('Error highlighting glossary:', error);
        } finally {
            setIsGlossaryLoading(false);
        }
    };

    const handleInput = () => {
        console.log("Editor content changed: ", editorRef.current.innerHTML);
        updateNote(note.id, { content: editorRef.current.innerHTML });
        checkActiveFormats();
    };

    const exec = (cmd, value = null) => {
        editorRef.current.focus();
        document.execCommand(cmd, false, value);
        checkActiveFormats();
        handleInput();
    };

    const applyHeader = (level) => {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const selectedText = range.toString();

            if (selectedText) {
                const headerElement = document.createElement(`h${level}`);
                headerElement.textContent = selectedText;
                headerElement.className = level === 1 ? 'text-2xl font-bold mb-2' :
                    level === 2 ? 'text-xl font-semibold mb-2' :
                        'text-lg font-medium mb-1';

                range.deleteContents();
                range.insertNode(headerElement);
                selection.removeAllRanges();
                handleInput();
            }
        }
        setShowHeaderDropdown(false);
    };

    const applyColor = (color) => {
        exec('foreColor', color);
        setShowColorPicker(false);
    };

    const applyHighlight = (color) => {
        exec('hiliteColor', color);
        setShowColorPicker(false);
    };

    const insertList = (type) => {
        const selection = window.getSelection();
        if (selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);
        const selectedText = range.toString();

        if (selectedText) {
            const lines = selectedText.split('\n').filter(line => line.trim());
            const listElement = document.createElement(type === 'ul' ? 'ul' : 'ol');
            listElement.style.marginLeft = '20px';
            listElement.style.marginTop = '8px';
            listElement.style.marginBottom = '8px';

            lines.forEach(line => {
                const listItem = document.createElement('li');
                listItem.textContent = line.trim();
                listItem.style.marginBottom = '4px';
                listElement.appendChild(listItem);
            });

            range.deleteContents();
            range.insertNode(listElement);
            selection.removeAllRanges();
            handleInput();
        } else {
            // If no text selected, insert empty list
            const listElement = document.createElement(type === 'ul' ? 'ul' : 'ol');
            listElement.style.marginLeft = '20px';
            listElement.style.marginTop = '8px';
            listElement.style.marginBottom = '8px';

            const listItem = document.createElement('li');
            listItem.innerHTML = '&nbsp;';
            listItem.style.marginBottom = '4px';
            listElement.appendChild(listItem);

            range.insertNode(listElement);

            // Place cursor in the list item
            const newRange = document.createRange();
            newRange.selectNodeContents(listItem);
            newRange.collapse(false);
            selection.removeAllRanges();
            selection.addRange(newRange);

            handleInput();
        }
    };

    const colors = [
        '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#06B6D4', '#EF4444'
    ];

    const highlights = [
        '#DBEAFE', '#E0E7FF', '#D1FAE5', '#FEF3C7', '#CFFAFE', '#FEE2E2'
    ];

    const getButtonClasses = (isActive) => {
        return `p-2 rounded-lg transition-colors ${isActive
            ? 'bg-blue-100 text-blue-700 border border-blue-200'
            : 'text-gray-700 hover:bg-gray-100'
            }`;
    };

    return (
        <div className="flex flex-col h-full max-w-full overflow-hidden">
            {/* Toolbar */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center px-4 py-3 gap-1">
                    {/* Header Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowHeaderDropdown(!showHeaderDropdown)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            Header
                            <ChevronDown size={16} />
                        </button>
                        {showHeaderDropdown && (
                            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-32">
                                <div className="py-2">
                                    <button
                                        onClick={() => applyHeader(1)}
                                        className="w-full px-4 py-2 text-left text-2xl font-bold hover:bg-gray-100"
                                    >
                                        Header
                                    </button>
                                    <button
                                        onClick={() => applyHeader(2)}
                                        className="w-full px-4 py-2 text-left text-xl font-semibold hover:bg-gray-100"
                                    >
                                        Title
                                    </button>
                                    <button
                                        onClick={() => applyHeader(3)}
                                        className="w-full px-4 py-2 text-left text-lg font-medium hover:bg-gray-100"
                                    >
                                        Subtitle
                                    </button>
                                    <button
                                        onClick={() => exec('formatBlock', 'div')}
                                        className="w-full px-4 py-2 text-left text-base hover:bg-gray-100"
                                    >
                                        Normal text
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Color Picker */}
                    <div className="relative">
                        <button
                            onClick={() => setShowColorPicker(!showColorPicker)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <div className="w-4 h-4 bg-blue-500 rounded"></div>
                            <ChevronDown size={16} />
                        </button>
                        {showColorPicker && (
                            <div className="absolute top-full left-0 mt-1 bg-gray-800 text-white rounded-lg shadow-lg z-10 p-4 min-w-64">
                                <div className="mb-3">
                                    <div className="text-sm font-medium mb-2">Color</div>
                                    <div className="flex gap-2">
                                        {colors.map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => applyColor(color)}
                                                className="w-6 h-6 rounded hover:scale-110 transition-transform"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                        <button className="w-6 h-6 border border-gray-600 rounded flex items-center justify-center hover:bg-gray-700">
                                            <Plus size={12} />
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm font-medium mb-2">Highlight</div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => exec('hiliteColor', 'transparent')}
                                            className="w-6 h-6 border border-gray-600 rounded flex items-center justify-center hover:bg-gray-700"
                                        >
                                            <div className="w-3 h-3 border border-gray-400 rounded-full relative">
                                                <div className="absolute inset-0 bg-red-500 transform rotate-45 rounded-full opacity-20"></div>
                                            </div>
                                        </button>
                                        {highlights.map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => applyHighlight(color)}
                                                className="w-6 h-6 rounded hover:scale-110 transition-transform"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                        <button className="w-6 h-6 border border-gray-600 rounded flex items-center justify-center hover:bg-gray-700">
                                            <Plus size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="w-px h-6 bg-gray-300 mx-1"></div>

                    {/* Formatting Buttons */}
                    <button
                        onClick={() => exec('bold')}
                        className={getButtonClasses(activeFormats.bold)}
                        title="Bold"
                    >
                        <Bold size={16} />
                    </button>
                    <button
                        onClick={() => exec('italic')}
                        className={getButtonClasses(activeFormats.italic)}
                        title="Italic"
                    >
                        <Italic size={16} />
                    </button>
                    <button
                        onClick={() => exec('underline')}
                        className={getButtonClasses(activeFormats.underline)}
                        title="Underline"
                    >
                        <Underline size={16} />
                    </button>
                    <button
                        onClick={() => exec('strikethrough')}
                        className={getButtonClasses(activeFormats.strikethrough)}
                        title="Strikethrough"
                    >
                        <Strikethrough size={16} />
                    </button>
                    <button
                        onClick={() => exec('formatBlock', 'pre')}
                        className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Code"
                    >
                        <Code size={16} />
                    </button>

                    <div className="w-px h-6 bg-gray-300 mx-1"></div>

                    {/* Alignment Buttons */}
                    <button
                        onClick={() => exec('justifyLeft')}
                        className={getButtonClasses(activeFormats.justifyLeft)}
                        title="Align Left"
                    >
                        <AlignLeft size={16} />
                    </button>
                    <button
                        onClick={() => exec('justifyCenter')}
                        className={getButtonClasses(activeFormats.justifyCenter)}
                        title="Align Center"
                    >
                        <AlignCenter size={16} />
                    </button>
                    <button
                        onClick={() => exec('justifyRight')}
                        className={getButtonClasses(activeFormats.justifyRight)}
                        title="Align Right"
                    >
                        <AlignRight size={16} />
                    </button>
                    <button
                        onClick={() => exec('justifyFull')}
                        className={getButtonClasses(activeFormats.justifyFull)}
                        title="Justify"
                    >
                        <AlignJustify size={16} />
                    </button>

                    <div className="w-px h-6 bg-gray-300 mx-1"></div>

                    {/* List Buttons */}
                    <button
                        onClick={() => insertList('ul')}
                        className={getButtonClasses(activeFormats.insertUnorderedList)}
                        title="Bullet List"
                    >
                        <List size={16} />
                    </button>
                    <button
                        onClick={() => insertList('ol')}
                        className={getButtonClasses(activeFormats.insertOrderedList)}
                        title="Numbered List"
                    >
                        <ListOrdered size={16} />
                    </button>

                    <div className="w-px h-6 bg-gray-300 mx-1"></div>

                    {/* Additional Buttons */}
                    <button
                        onClick={() => {
                            const url = prompt('Enter URL:');
                            if (url) exec('createLink', url);
                        }}
                        className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Link"
                    >
                        <Link size={16} />
                    </button>
                    <button
                        className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Emoji"
                    >
                        <Smile size={16} />
                    </button>
                    <button
                        className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        title="More"
                    >
                        <MoreHorizontal size={16} />
                    </button>

                    {/* Enhanced AI Glossary Button */}
                    <button
                        onClick={handleGlossaryHighlighting}
                        disabled={isGlossaryLoading}
                        className={`relative p-2 rounded-lg transition-all duration-300 group ${isGlossaryLoading
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                            : 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105'
                            }`}
                        title="AI Glossary Highlight"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
                        <div className="relative flex items-center justify-center">
                            {isGlossaryLoading ? (
                                <div className="animate-spin">
                                    <Sparkles size={16} />
                                </div>
                            ) : (
                                <Sparkles size={16} />
                            )}
                        </div>
                    </button>
                </div>
            </div>

            {/* Title Input */}
            <div className="px-6 py-4 border-b border-gray-100">
                <input
                    type="text"
                    value={note.title}
                    onChange={(e) => updateNote(note.id, { title: e.target.value })}
                    placeholder="Untitled"
                    className="w-full text-2xl font-bold text-gray-900 placeholder-gray-400 border-none outline-none bg-transparent"
                />
            </div>

            {/* Editor Container with proper overflow handling */}
            <div className="flex-1 overflow-hidden">
                <div className="h-full px-6 py-4 overflow-y-auto overflow-x-hidden">
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={handleInput}
                        className="outline-none min-h-full text-gray-900 leading-relaxed"
                        style={{
                            wordWrap: 'break-word',
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'break-word',
                            maxWidth: '100%',
                            width: '100%'
                        }}
                        placeholder="Start writing..."
                    />
                </div>
            </div>
        </div>
    )
}

export default NoteEditor;