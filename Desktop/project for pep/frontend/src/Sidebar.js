import React from 'react';
import { useNavigate, NavLink } from 'react-router-dom';

const Sidebar = ({ role, activeTab, setActiveTab }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Implement logout logic here (e.g., clear token)
        console.log('Logging out...');
        navigate('/login');
    };

    const menuItems = {
        ADMIN: [
            { name: 'Dashboard', path: '/admin' },
            { name: 'Manage Users', path: '/admin/users' },
            { name: 'Manage Rides', path: '/admin/rides' },
            { name: 'Bookings', path: '/admin/bookings' },
            { name: 'Payments', path: '/admin/payments' },
            { name: 'Settings', path: '/admin/settings' },
        ],
        DRIVER: [
            { name: 'Dashboard', path: '/driver' },
            { name: 'Post Ride', path: '/driver/post-ride' },
            { name: 'My Rides', path: '/driver/my-rides' },
            { name: 'Bookings', path: '/driver/bookings' },
            { name: 'Reviews', path: '/driver/reviews' },
            { name: 'Upload License', path: '/driver/license' },
            { name: 'Profile', path: '/driver/profile' },
            { name: 'Settings', path: '/driver/settings' },
        ],
        PASSENGER: [
            { name: 'Dashboard', path: '/passenger' },
            { name: 'Search Ride', path: '/passenger/search' },
            { name: 'My Bookings', path: '/passenger/bookings' },
            { name: 'Reviews & Ratings', path: '/passenger/reviews' },
            { name: 'Profile', path: '/passenger/profile' },
            { name: 'Settings', path: '/passenger/settings' },
        ],
    };

    const items = menuItems[role] || [];

    return (
        <div className="h-screen w-64 bg-slate-900 text-white fixed left-0 top-0 flex flex-col shadow-lg z-50">
            {/* Logo Area */}
            <div className="p-6 text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">
                RideShare
            </div>

            {/* Menu Items */}
            <nav className="flex-1 px-4 py-6 space-y-2">
                {items.map((item, index) => {
                    const isActive = activeTab === item.path.split('/').pop() || (item.path === '/driver' && activeTab === 'dashboard');

                    return (
                        <button
                            key={index}
                            onClick={() => {
                                const tab = item.path.split('/').pop() || 'dashboard';
                                if (setActiveTab) setActiveTab(tab);
                                navigate(item.path);
                            }}
                            className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-all duration-200 group ${isActive
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-105'
                                : 'hover:bg-white/10 text-gray-400 hover:text-white'
                                }`}
                        >
                            <span className="font-bold tracking-tight">{item.name}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Logout Button */}
            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-all duration-300"
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
