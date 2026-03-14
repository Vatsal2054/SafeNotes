import { useState, useEffect } from "react";

const useDarkMode = () => {
    const [isDark, setIsDark] = useState(() => {
        return localStorage.getItem("theme") === "dark";
    });

    useEffect(() => {
        const html = document.documentElement;
        if (isDark) {
            html.setAttribute("data-theme", "dark");
            localStorage.setItem("theme", "dark");
        } else {
            html.setAttribute("data-theme", "light");
            localStorage.setItem("theme", "light");
        }
    }, [isDark]);

    // Apply on first mount without waiting for state change
    useEffect(() => {
        const saved = localStorage.getItem("theme");
        document.documentElement.setAttribute("data-theme", saved === "dark" ? "dark" : "light");
    }, []);

    const toggleDark = () => setIsDark((prev) => !prev);

    return [isDark, toggleDark];
};

export default useDarkMode;
