import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { deriveKey, encryptData, decryptData, generateSalt } from "../helpers/crypto";

// localStorage keys
const SALT_KEY = "notes_salt";      // random Base64 salt (not secret)
const VERIFY_IV_KEY = "notes_verify_iv"; // IV for the verification token
const VERIFY_CT_KEY = "notes_verify_ct"; // encrypted "verify-ok" token
const IS_SET_KEY = "isPasswordSet";

// A fixed plaintext we encrypt on setup and try to decrypt on every login.
// If decryption succeeds the password (and therefore the derived key) is correct.
const VERIFY_PLAINTEXT = "smartnote-verify-ok";

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [sessionKey, setSessionKey] = useState(null); // CryptoKey — lives only in memory

    // On mount we just check whether a password has been set before.
    // We do NOT restore a session — user must log in fresh every page load.
    useEffect(() => {
        const isSet = localStorage.getItem(IS_SET_KEY) === "true";
        if (!isSet) {
            setIsAuthenticated(false);
        }
    }, []);

    /**
     * First-time setup: generate salt, derive key, store verification token.
     * @param {string} password - raw password from the user
     */
    const setInitialPassword = async (password) => {
        const salt = generateSalt();
        localStorage.setItem(SALT_KEY, salt);

        const key = await deriveKey(password, salt);

        // Encrypt the verification token so we can prove correct password on login
        const { iv, ciphertext } = await encryptData(key, VERIFY_PLAINTEXT);
        localStorage.setItem(VERIFY_IV_KEY, iv);
        localStorage.setItem(VERIFY_CT_KEY, ciphertext);
        localStorage.setItem(IS_SET_KEY, "true");

        setSessionKey(key);
        setIsAuthenticated(true);
        return true;
    };

    /**
     * Login: derive key from password, attempt to decrypt the stored verification
     * token. Only if decryption returns the exact expected plaintext do we accept.
     * @param {string} password - raw password from the user
     */
    const login = async (password) => {
        const salt = localStorage.getItem(SALT_KEY);
        const iv = localStorage.getItem(VERIFY_IV_KEY);
        const ct = localStorage.getItem(VERIFY_CT_KEY);

        if (!salt || !iv || !ct) {
            // Corrupt / missing data
            return false;
        }

        try {
            const key = await deriveKey(password, salt);
            const plain = await decryptData(key, iv, ct);

            if (plain === VERIFY_PLAINTEXT) {
                setSessionKey(key);
                setIsAuthenticated(true);
                return true;
            }
            return false;
        } catch {
            // AES-GCM throws an error on bad key / tampered ciphertext
            return false;
        }
    };

    /** Logout: clear the in-memory key. The garbage collector discards it. */
    const logout = () => {
        setSessionKey(null);
        setIsAuthenticated(false);
    };

    const value = {
        isAuthenticated,
        sessionKey,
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
