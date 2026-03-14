import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Lock } from "lucide-react";

const PasswordPrompt = () => {
    const { login } = useAuth();
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        const success = await login(password);
        if (!success) setError("Incorrect password");
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <div className="flex flex-col items-center mb-6">
                    <div className="bg-blue-100 p-3 rounded-full mb-4">
                        <Lock className="text-blue-600" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Enter your password</h2>
                    <p className="text-gray-500 text-sm">To access your encrypted notes</p>
                </div>
                
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <input
                            type="password"
                            placeholder="Enter password"
                            value={password}
                            autoComplete="current-password"
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError("");
                            }}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                        />
                        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Unlock Notes
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PasswordPrompt;