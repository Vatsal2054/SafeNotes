import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";

const PASSWORD_KEY = "notes_password_hash";
const IS_SET_KEY = "isPasswordSet";

const hashPassword = async (password) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const isSet = localStorage.getItem(IS_SET_KEY) === "true";
        if (!isSet) {
            setIsAuthenticated(false);
        }
    }, []);

    const setInitialPassword = async (password) => {
        const hash = await hashPassword(password);
        localStorage.setItem(PASSWORD_KEY, hash);
        localStorage.setItem(IS_SET_KEY, "true");
        setIsAuthenticated(true);
        return true;
    };

    const login = async (password) => {
        const storedHash = localStorage.getItem(PASSWORD_KEY);
        const inputHash = await hashPassword(password);
        const success = storedHash === inputHash;
        setIsAuthenticated(success);
        return success;
    };

    const logout = () => {
        setIsAuthenticated(false);
    };

    const value = {
        isAuthenticated,
        login,
        setInitialPassword,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
