import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Search, Calendar, User, Clock, MapPin,
    CreditCard, ArrowRight, CheckCircle, XCircle,
    Edit2, Save, Shield, Settings, Trash2, AlertCircle
} from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Swal from 'sweetalert2';
import PassengerSearchRide from './PassengerSearchRide';
import PassengerBookings from './PassengerBookings';
import PassengerReviews from "./pages/PassengerReviews";


const PassengerDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [currentUser, setCurrentUser] = useState({ username: 'Passenger', email: 'passenger@example.com' });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setCurrentUser(JSON.parse(storedUser));
    }, [navigate]);

    // Sync activeTab with URL
    useEffect(() => {
        const path = location.pathname;
        if (path === '/passenger' || path === '/passenger/') setActiveTab('dashboard');
        else {
            const tab = path.split('/').pop();
            setActiveTab(tab);
        }
    }, [location]);

    // Dummy Data
    // Dummy Data
    const [myBookings, setMyBookings] = useState([]);
    const [reviewBooking, setReviewBooking] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState(0);
    const [rideToPay, setRideToPay] = useState(null);
    const [showPaymentPopup, setShowPaymentPopup] = useState(false);

    useEffect(() => {
        const savedReview = JSON.parse(localStorage.getItem("reviewBooking"));
        if (savedReview) {
            setReviewBooking(savedReview);
        }
    }, []);
    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem("passengerBookings")) || [];
        setMyBookings(saved);
    }, []);
    const confirmPayment = (bookingId) => {
        const updatedBookings = myBookings.map(b =>
            b.id === bookingId
                ? { ...b, status: "CONFIRMED", paymentDone: true }
                : b
        );

        setMyBookings(updatedBookings);

        localStorage.setItem(
            "passengerBookings",
            JSON.stringify(updatedBookings)
        );
    };
    const handleCancel = (bookingId) => {
        const updatedBookings = myBookings.map(b =>
            b.id === bookingId
                ? { ...b, status: "CANCELLED" }
                : b
        );

        setMyBookings(updatedBookings);

        localStorage.setItem(
            "passengerBookings",
            JSON.stringify(updatedBookings)
        );
    };

    // ✅ ADD HERE 👇
    const openReceipt = (booking) => {
        alert(`Receipt:\n${booking.fromCity} → ${booking.toCity}\n₹${booking.totalAmount}`);
    };

    const DashboardHome = () => (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight">Welcome, {currentUser.username}! 👋</h1>
                    <p className="text-gray-500 mt-1 font-medium">Ready for your next journey?</p>
                </div>
                <button
                    onClick={() => { setActiveTab('search'); navigate('/passenger/search'); }}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-200 transition-all transform hover:scale-105"
                >
                    <Search className="w-5 h-5" /> Find a Ride
                </button>
            </div>

            {/* Upcoming Ride Card */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-blue-50 relative overflow-hidden group transition-all duration-300 hover:shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-10 -mt-10 transition-all duration-500 group-hover:scale-110" />
                <h2 className="text-lg font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Clock className="w-5 h-5" /> Upcoming Ride
                </h2>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                    <div className="flex-1">
                        <p className="text-blue-600 font-black text-sm mb-2 px-3 py-1 bg-blue-50 rounded-full inline-block">Tomorrow, 09:00 AM</p>
                        <div className="flex items-center gap-4 text-3xl font-black text-gray-800">
                            <span>Mumbai</span>
                            <ArrowRight className="w-8 h-8 text-blue-500" />
                            <span>Pune</span>
                        </div>
                        <p className="text-gray-500 mt-3 font-semibold flex items-center gap-2">
                            <User className="w-5 h-5" /> Driver: <span className="text-gray-800">John Doe</span> • <span className="bg-gray-100 px-2 py-0.5 rounded">Toyota Camry (XYZ-123)</span>
                        </p>
                    </div>
                    <button className="w-full md:w-auto px-8 py-3 text-sm font-bold bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors border-2 border-transparent hover:border-gray-200">
                        View Details
                    </button>
                </div>
            </div>

            {/* Quick Stats/Recent Activity */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">Recent Activity</h2>
                    <span className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">View All</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase">Driver</th>
                                <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase">Route</th>
                                <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase">Status</th>
                                <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase">Amount</th>
                                <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {myBookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50 transition-colors group">

                                    <td className="px-8 py-4 font-bold text-gray-700">
                                        {booking.driverName}
                                    </td>

                                    <td className="px-8 py-4 font-medium text-gray-600">
                                        {booking.fromCity} → {booking.toCity}
                                    </td>

                                    <td className="px-8 py-4">
                                        <span
                                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter
                    ${booking.status === "ACCEPTED"
                                                    ? "bg-green-100 text-green-700"
                                                    : booking.status === "PENDING"
                                                        ? "bg-yellow-100 text-yellow-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            {booking.status}
                                        </span>
                                    </td>

                                    <td className="px-8 py-4 font-bold text-indigo-600">
                                        ₹{booking.totalAmount}
                                    </td>

                                    <td className="px-8 py-4 flex gap-3">

                                        {booking.status === "PENDING" && (
                                            <button
                                                onClick={() => handleCancel(booking.id)}
                                                className="px-3 py-1 bg-red-500 text-white text-xs rounded-lg"
                                            >
                                                Cancel
                                            </button>
                                        )}

                                        {booking.status === "ACCEPTED" && !booking.paymentDone && (
                                            <button
                                                onClick={() => {
                                                    setPaymentAmount(booking.totalAmount);
                                                    setRideToPay(booking.id);
                                                    setShowPaymentPopup(true);
                                                }}
                                                className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg"
                                            >
                                                Pay
                                            </button>
                                        )}


                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const SearchSection = () => <PassengerSearchRide />;
    const BookingsSection = () => <PassengerBookings />;

    const ProfileSection = () => {
        const [isEditing, setIsEditing] = useState(false);
        const [profile, setProfile] = useState({
            name: currentUser.username,
            email: currentUser.username.toLowerCase() + '@example.com',
            phone: '+91 99887 76655',
            since: 'Feb 2024'
        });

        const handleSave = () => {
            setIsEditing(false);
            setCurrentUser({ ...currentUser, username: profile.name });
            Swal.fire('Success', 'Profile updated successfully!', 'success');
        };

        return (
            <div className="animate-fadeIn max-w-4xl mx-auto space-y-8">
                <h2 className="text-2xl font-black text-gray-800">My Profile</h2>
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
                    <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600 relative">
                        <div className="absolute -bottom-16 left-12 w-32 h-32 rounded-3xl bg-white p-1.5 shadow-xl">
                            <div className="w-full h-full rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-5xl font-black">
                                {profile.name.charAt(0).toUpperCase()}
                            </div>
                        </div>
                    </div>

                    <div className="pt-20 px-12 pb-12">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-3xl font-black text-gray-800">{profile.name}</h3>
                                <p className="text-blue-600 font-bold">Premium Passenger</p>
                            </div>
                            {!isEditing ? (
                                <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-6 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-black rounded-xl transition-all border border-gray-200">
                                    <Edit2 className="w-4 h-4" /> Edit Profile
                                </button>
                            ) : (
                                <button onClick={handleSave} className="flex items-center gap-2 px-8 py-2.5 bg-green-600 hover:bg-green-700 text-white font-black rounded-xl transition-all shadow-lg">
                                    <Save className="w-4 h-4" /> Save Changes
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Full Name</label>
                                    {isEditing ? (
                                        <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                            value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} />
                                    ) : (
                                        <p className="text-lg font-bold text-gray-700">{profile.name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Email Address</label>
                                    {isEditing ? (
                                        <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                            value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} />
                                    ) : (
                                        <p className="text-lg font-bold text-gray-700">{profile.email}</p>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Phone Number</label>
                                    {isEditing ? (
                                        <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                            value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} />
                                    ) : (
                                        <p className="text-lg font-bold text-gray-700">{profile.phone}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Member Since</label>
                                    <p className="text-lg font-bold text-gray-700">{profile.since}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const SettingsSection = () => {
        return <div className="p-6">Settings Page</div>;
    };
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <DashboardHome />;
            case 'search':
                return <SearchSection />;
            case 'bookings':
                return <BookingsSection />;
            case 'reviews':
                return <PassengerReviews onClose={() => {
                    setActiveTab('dashboard');
                    navigate('/passenger');
                }} />;
            case 'profile':
                return <ProfileSection />;
            case 'settings':
                return <SettingsSection />;
            default:
                return <DashboardHome />;
        }
    };
    return (
        <div className="flex h-screen bg-gray-50">

            <Sidebar role="PASSENGER" activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="flex-1 flex flex-col ml-64">

                <Topbar />

                <main className="flex-1 p-8 mt-16 overflow-y-auto">
                    {renderContent()}
                </main>

            </div>

            {/* ✅ ADD THIS */}
            {showPaymentPopup && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">

                    <div className="bg-white p-6 rounded-xl shadow text-center">

                        <h2 className="text-xl font-bold mb-4">
                            Confirm Payment ₹{paymentAmount}
                        </h2>

                        <button
                            onClick={() => {
                                confirmPayment(rideToPay);
                                setShowPaymentPopup(false);
                            }}
                            className="px-6 py-2 bg-green-600 text-white rounded"
                        >
                            Confirm Payment
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}


export default PassengerDashboard;
