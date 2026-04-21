import React, { useState } from "react";
import { loginUser } from "./api";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const [form, setForm] = useState({
        email: "",
        password: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const submit = async () => {
        if (!form.email || !form.password) {
            Swal.fire({
                icon: 'warning',
                title: 'Missing Fields',
                text: 'Please fill in all fields.',
                confirmButtonColor: '#4f46e5'
            });
            return;
        }

        setLoading(true);
        try {
            const res = await loginUser(form);
            if (res.ok) {
                const data = await res.json();

                if (data.status === "success" && data.role) {
                    localStorage.setItem("role", data.role);
                    // Store the entire user object for easy access
                    localStorage.setItem("user", JSON.stringify(data));
                    if (data.username) {
                        localStorage.setItem("username", data.username);
                    }

                    Swal.fire({
                        icon: 'success',
                        title: 'Welcome Back!',
                        text: 'Login successful',
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        switch (data.role) {
                            case "ADMIN":
                                navigate("/admin");
                                break;
                            case "DRIVER":
                                navigate("/driver");
                                break;
                            case "PASSENGER":
                                navigate("/passenger");
                                break;
                            default:
                                Swal.fire({
                                    icon: 'error',
                                    title: 'Login Error',
                                    text: 'Unknown role: ' + data.role,
                                    confirmButtonColor: '#ef4444'
                                });
                        }
                    });
                } else {
                    // Handle case where status is not success or role is missing in a 200 OK response if that's possible
                    Swal.fire({
                        icon: 'error',
                        title: 'Login Failed',
                        text: data.message || 'Invalid login response',
                        confirmButtonColor: '#ef4444'
                    });
                }

            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Login Failed',
                    text: 'Invalid email or password',
                    confirmButtonColor: '#ef4444'
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Something went wrong. Please try again.',
                confirmButtonColor: '#ef4444'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-md p-8 relative overflow-hidden"
            >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-pink-500"></div>

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h2>
                    <p className="text-gray-500">Please sign in to continue</p>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                onChange={handleChange}
                                className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={submit}
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-indigo-500/30 transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span>Signing in...</span>
                            </>
                        ) : (
                            <span>Sign In</span>
                        )}
                    </motion.button>

                    <div className="text-center text-sm text-gray-500 space-y-2">

                        <div>
                            Don't have an account?{" "}
                            <Link
                                to="/register"
                                className="text-indigo-600 hover:text-indigo-500 font-medium hover:underline"
                            >
                                Sign up
                            </Link>
                        </div>

                        <div>
                            <button
                                onClick={() => navigate("/")}
                                className="text-gray-500 hover:text-gray-700 font-medium hover:underline transition"
                            >
                                ← Back to Home
                            </button>
                        </div>

                    </div>

                </div> {/* space-y-6 */}
            </motion.div>
        </div>
    );
}

export default Login;