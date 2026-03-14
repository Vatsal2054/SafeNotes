import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

const CATEGORY_ORDER = ["Text", "Lists", "Content"];

const SlashCommandsList = forwardRef(({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => setSelectedIndex(0), [items]);

    const selectItem = (index) => {
        const item = items[index];
        if (item) command(item);
    };

    useImperativeHandle(ref, () => ({
        onKeyDown: ({ event }) => {
            if (event.key === "ArrowUp") {
                setSelectedIndex((i) => (i + items.length - 1) % items.length);
                return true;
            }
            if (event.key === "ArrowDown") {
                setSelectedIndex((i) => (i + 1) % items.length);
                return true;
            }
            if (event.key === "Enter") {
                selectItem(selectedIndex);
                return true;
            }
            return false;
        },
    }));

    if (!items.length) return null;

    // Group by category
    const grouped = CATEGORY_ORDER.reduce((acc, cat) => {
        const group = items.filter((i) => i.category === cat);
        if (group.length) acc[cat] = group;
        return acc;
    }, {});

    // Flat index for keyboard navigation
    const flatItems = Object.values(grouped).flat();

    return (
        <div
            className="slash-commands-list"
            style={{
                background: "var(--surface)",
                border: "1px solid var(--border-strong)",
                borderRadius: "10px",
                boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
                padding: "6px",
                minWidth: "240px",
                maxHeight: "320px",
                overflowY: "auto",
                fontFamily: "Inter, sans-serif",
            }}
        >
            {Object.entries(grouped).map(([category, cmds]) => (
                <div key={category}>
                    <div style={{
                        fontSize: "10px",
                        fontWeight: 600,
                        color: "var(--text-placeholder)",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        padding: "6px 8px 2px",
                    }}>
                        {category}
                    </div>
                    {cmds.map((item) => {
                        const flatIndex = flatItems.indexOf(item);
                        const isSelected = flatIndex === selectedIndex;
                        return (
                            <button
                                key={item.title}
                                onClick={() => selectItem(flatIndex)}
                                onMouseEnter={() => setSelectedIndex(flatIndex)}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    width: "100%",
                                    padding: "7px 10px",
                                    borderRadius: "6px",
                                    border: "none",
                                    background: isSelected ? "var(--surface4)" : "transparent",
                                    cursor: "pointer",
                                    textAlign: "left",
                                    transition: "background 0.1s",
                                }}
                            >
                                <span style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: "28px",
                                    height: "28px",
                                    borderRadius: "6px",
                                    // background: isSelected ? "var(--surface2)" : "var(--surface4)",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                    color: "var(--text-primary)",
                                    flexShrink: 0,
                                    fontFamily: "Inter, sans-serif",
                                }}>
                                    {item.icon}
                                </span>
                                <div>
                                    <div style={{
                                        fontSize: "13.5px",
                                        fontWeight: 500,
                                        color: "var(--text-primary)",
                                        lineHeight: 1.3,
                                    }}>
                                        {item.title}
                                    </div>
                                    <div style={{
                                        fontSize: "11.5px",
                                        color: "#9ca3af",
                                        lineHeight: 1.3,
                                        marginTop: "1px",
                                    }}>
                                        {item.description}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            ))}
        </div>
    );
});

SlashCommandsList.displayName = "SlashCommandsList";
export default SlashCommandsList;
