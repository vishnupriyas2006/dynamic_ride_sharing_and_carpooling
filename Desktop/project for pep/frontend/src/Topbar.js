import React from 'react';
import { useNavigate } from 'react-router-dom';

const Topbar = () => {
    const navigate = useNavigate();
    const [user, setUser] = React.useState({ username: "User" });

    React.useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
            } catch (error) {
                console.error("Failed to parse user from localStorage", error);
            }
        }
    }, []);

    const username = user.username || "User";

    const handleLogout = () => {
        console.log('Logging out...');
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        localStorage.removeItem("username");
        navigate('/login');
    };

    return (
        <div className="h-16 bg-white shadow-sm flex items-center justify-between px-8 ml-64 fixed top-0 right-0 left-0 z-40">
            {/* Left side (Breadcrumbs or Page Title could go here) */}
            <div className="text-gray-500 text-sm font-medium">
                Welcome back, <span className="text-gray-900 font-bold">{username}</span>
            </div>

            {/* Right side (User Profile & Actions) */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-white font-bold text-sm">
                        {username.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden sm:block">
                        {username}
                    </span>
                </div>

                <button
                    onClick={handleLogout}
                    className="text-sm text-red-500 hover:text-red-700 font-medium ml-2"
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Topbar;
