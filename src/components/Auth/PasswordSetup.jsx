import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import { Key } from "lucide-react";

const PasswordSetup = ({ setHasPassword }) => {
    const { setInitialPassword } = useAuth();
    const [password, setPassword] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!password.trim()) return;
        const success = await setInitialPassword(password);
        if (success) {
            setHasPassword(true);
            toast.success("Password set successfully!");
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <div className="flex flex-col items-center mb-6">
                    <div className="bg-blue-100 p-3 rounded-full mb-4">
                        <Key className="text-blue-600" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Create a password</h2>
                    <p className="text-gray-500 text-sm">Secure your notes with encryption</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="password"
                            placeholder="Set password"
                            value={password}
                            autoComplete="new-password"
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Set Password
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PasswordSetup;