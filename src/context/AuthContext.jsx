import { createContext, useContext } from "react";

export const AuthContext = createContext({
    isAuthenticated: false,
    sessionKey: null,   // in-memory AES-GCM CryptoKey — never persisted
    login: () => { },
    setInitialPassword: () => { },
    logout: () => { },
});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
