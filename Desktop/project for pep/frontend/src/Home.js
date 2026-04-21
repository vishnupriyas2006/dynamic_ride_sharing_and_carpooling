import React from 'react';
import Navbar from './Navbar';
import { Shield, Wallet, Leaf, ArrowRight, Car } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />

            {/* Hero Section */}
            <div className="relative bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 text-white overflow-hidden">
                <div className="absolute inset-0 bg-black/10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-24 md:py-32 lg:py-40">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-center max-w-3xl mx-auto"
                    >
                        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
                            Smart, Secure & <span className="text-blue-300">Sustainable</span> Rides
                        </h1>
                        <p className="text-xl md:text-2xl text-blue-100 mb-10 font-light">
                            Join the community that’s revolutionizing daily commuting. Save money, reduce carbon footprint, and travel with confidence.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="w-full sm:w-auto px-8 py-4 bg-white text-indigo-700 font-bold rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                                >
                                    Get Started
                                    <ArrowRight size={20} />
                                </motion.button>
                            </Link>
                            <Link to="/register">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                                >
                                    Join as Driver
                                    <Car size={20} />
                                </motion.button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Features Section */}
            <div className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose RideShare?</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Experience the best way to travel city-to-city or commute daily with our premium features.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {/* Feature 1 */}
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="bg-gray-50 p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
                        >
                            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                                <Shield size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Safe & Secure</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Verified profiles, 24/7 support, and real-time ride tracking ensure your complete safety on every journey.
                            </p>
                        </motion.div>

                        {/* Feature 2 */}
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="bg-gray-50 p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
                        >
                            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-6">
                                <Wallet size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Affordable Rates</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Save up to 50% on travel costs by sharing rides. No hidden fees, just transparent and fair pricing.
                            </p>
                        </motion.div>

                        {/* Feature 3 */}
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="bg-gray-50 p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
                        >
                            <div className="w-14 h-14 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center mb-6">
                                <Leaf size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Eco-Friendly</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Reduce your carbon footprint by sharing a ride. Together we can make a positive impact on the planet.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
