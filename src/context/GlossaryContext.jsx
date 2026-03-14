import { createContext, useContext } from "react";

export const GlossaryContext = createContext({
    glossary: {},
    setGlossary: () => {},
});

export const useGlossary = () => useContext(GlossaryContext);