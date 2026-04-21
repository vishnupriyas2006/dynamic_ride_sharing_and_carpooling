import React from 'react';
import Navbar from './Navbar';
import { Shield, Users, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

const About = () => {
    const fadeIn = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                {/* Header Section */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.6 }}
                    variants={fadeIn}
                    className="text-center max-w-3xl mx-auto mb-16"
                >
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
                        About <span className="text-blue-600">RideShare</span>
                    </h1>
                    <p className="text-xl text-gray-600 leading-relaxed theme-font">
                        We are on a mission to revolutionize daily commuting. By connecting drivers and passengers, we create a community that values sustainability, affordability, and connection.
                    </p>
                </motion.div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
                    {/* Card 1: Safety */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        whileHover={{ y: -10 }}
                        className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
                    >
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6 mx-auto text-blue-600">
                            <Shield size={32} strokeWidth={2} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">Safety First</h3>
                        <p className="text-gray-600 text-center leading-relaxed">
                            Our rigorous verification process and 24/7 support ensure that every journey you take is safe, secure, and worry-free.
                        </p>
                    </motion.div>

                    {/* Card 2: Community */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        whileHover={{ y: -10 }}
                        className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
                    >
                        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-6 mx-auto text-indigo-600">
                            <Users size={32} strokeWidth={2} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">Community Driven</h3>
                        <p className="text-gray-600 text-center leading-relaxed">
                            More than just a ride. We build connections between people, turning daily commutes into opportunities for friendship.
                        </p>
                    </motion.div>

                    {/* Card 3: Eco Friendly */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                        whileHover={{ y: -10 }}
                        className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
                    >
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6 mx-auto text-green-600">
                            <Leaf size={32} strokeWidth={2} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">Eco Friendly</h3>
                        <p className="text-gray-600 text-center leading-relaxed">
                            Reducing carbon footprints one ride at a time. Shared rides mean fewer cars on the road and a healthier planet.
                        </p>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default About;
