import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    return (
        <nav className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">

                    {/* Logo */}
                    <Link to="/" className="flex items-center">
                        <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-500 text-transparent bg-clip-text">
                            Rideshare
                        </span>
                    </Link>

                    {/* Right Side Menu */}
                    <div className="flex items-center space-x-6">

                        <Link
                            to="/"
                            className="text-gray-900 hover:text-blue-600 text-sm font-medium"
                        >
                            Home
                        </Link>

                        <Link
                            to="/about"
                            className="text-gray-500 hover:text-blue-600 text-sm font-medium"
                        >
                            About
                        </Link>

                        <Link
                            to="/login"
                            className="text-gray-500 hover:text-blue-600 text-sm font-medium"
                        >
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
                        >
                            Register
                        </Link>

                    </div>

                </div>
            </div>
        </nav>
    );
};

export default Navbar;