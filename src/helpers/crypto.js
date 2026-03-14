// ─── Crypto helpers ──────────────────────────────────────────────────────────
// All encryption is AES-GCM-256.  The key is derived from the user's password
// with PBKDF2 (100 000 iterations, SHA-256) and a per-installation random salt.
// The key is NEVER written to persistent storage — it lives only in memory for
// the duration of the session.
// ─────────────────────────────────────────────────────────────────────────────

const PBKDF2_ITERATIONS = 100_000;
const KEY_LENGTH = 256; // bits
const IV_LENGTH = 12;   // bytes (96-bit IV recommended for AES-GCM)
const SALT_LENGTH = 16; // bytes

// ── Low-level helpers ─────────────────────────────────────────────────────────

const toBase64 = (buffer) =>
    btoa(String.fromCharCode(...new Uint8Array(buffer)));

const fromBase64 = (b64) =>
    Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

// ── Salt ──────────────────────────────────────────────────────────────────────

/**
 * Generate a new random salt (call once on first-time password setup).
 * Returns a Base64 string safe for localStorage.
 */
export const generateSalt = () => {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    return toBase64(salt);
};

// ── Key derivation ────────────────────────────────────────────────────────────

/**
 * Derive an AES-GCM CryptoKey from a plaintext password + Base64 salt.
 * The returned key can be used directly with encryptData / decryptData.
 *
 * @param {string} password   - The user's plaintext password
 * @param {string} saltBase64 - Base64-encoded salt (from localStorage)
 * @returns {Promise<CryptoKey>}
 */
export const deriveKey = async (password, saltBase64) => {
    const enc = new TextEncoder();
    const salt = fromBase64(saltBase64);

    // Import the raw password bytes as a PBKDF2 key material
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    // Derive a proper AES-GCM key
    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt,
            iterations: PBKDF2_ITERATIONS,
            hash: "SHA-256",
        },
        keyMaterial,
        { name: "AES-GCM", length: KEY_LENGTH },
        false,          // not extractable — the raw key bytes can never leave the runtime
        ["encrypt", "decrypt"]
    );
};

// ── Encrypt / Decrypt ─────────────────────────────────────────────────────────

/**
 * Encrypt a plaintext string with the session CryptoKey.
 * Returns an object { iv, ciphertext } where both values are Base64 strings.
 *
 * @param {CryptoKey} key
 * @param {string}    plaintext
 * @returns {Promise<{ iv: string, ciphertext: string }>}
 */
export const encryptData = async (key, plaintext) => {
    const enc = new TextEncoder();
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

    const ciphertextBuffer = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        enc.encode(plaintext)
    );

    return {
        iv: toBase64(iv),
        ciphertext: toBase64(ciphertextBuffer),
    };
};

/**
 * Decrypt a { iv, ciphertext } pair (both Base64) back to a plaintext string.
 * Throws a DOMException ("OperationError") if the key or ciphertext is wrong.
 *
 * @param {CryptoKey} key
 * @param {string}    ivBase64
 * @param {string}    ciphertextBase64
 * @returns {Promise<string>}
 */
export const decryptData = async (key, ivBase64, ciphertextBase64) => {
    const iv = fromBase64(ivBase64);
    const ciphertext = fromBase64(ciphertextBase64);

    const plaintextBuffer = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        ciphertext
    );

    return new TextDecoder().decode(plaintextBuffer);
};
