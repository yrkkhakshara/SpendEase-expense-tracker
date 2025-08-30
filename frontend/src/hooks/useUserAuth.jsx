import { useContext, useEffect } from "react";
import { UserContext } from "../context/userContext";
import { useNavigate } from "react-router-dom";

const useUserAuth = () => {
    const { user, updateUser, clearUser } = useContext(UserContext);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        
        // If no token, redirect to login
        if (!token) {
            clearUser();
            navigate('/login');
            return;
        }

        // If user is not set but token exists, set a demo user
        if (!user && token) {
            updateUser({ 
                fullName: "Demo User", 
                email: "demo@example.com",
                _id: "demo-user-id" 
            });
        }
    }, [user, updateUser, clearUser, navigate]);

    return user;
};

export default useUserAuth;