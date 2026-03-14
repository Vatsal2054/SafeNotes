import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import PasswordPrompt from "../components/Auth/PasswordPrompt";
import PasswordSetup from "../components/Auth/PasswordSetup";
import NotesLayout from "../components/Notes/NotesLayout";

const Home = () => {
    const { isAuthenticated } = useAuth();
    const [hasPassword, setHasPassword] = useState(false);

    useEffect(() => {
        const isSet = localStorage.getItem("isPasswordSet") === "true";
        setHasPassword(isSet);
    }, []);

    if (!hasPassword) return <PasswordSetup setHasPassword={setHasPassword} />;
    if (!isAuthenticated) return <PasswordPrompt />;
    else return <NotesLayout />;
};

export default Home;
