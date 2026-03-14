import { useState } from "react";
import {GlossaryContext} from "./GlossaryContext";

export const GlossaryProvider = ({ children }) => {
    const [glossary, setGlossary] = useState({});

    return (
        <GlossaryContext.Provider value={{ glossary, setGlossary }}>
            {children}
        </GlossaryContext.Provider>
    );
};