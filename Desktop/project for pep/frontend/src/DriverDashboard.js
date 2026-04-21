import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Upload, Plus, Trash2, Calendar, MapPin, Clock, CreditCard,
    Car, FileText, User, Settings, CheckCircle, AlertCircle, X, Edit2
} from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Swal from 'sweetalert2';
import MapComponent from "./MapComponent";
import LocationAutocomplete from "./LocationAutocomplete";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";

const DriverDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [user, setUser] = useState({ username: 'Driver' });

    // Data State
    const [cars, setCars] = useState([]);
    const [rides, setRides] = useState([]);
    const [license, setLicense] = useState(null);
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropCoords, setDropCoords] = useState(null);
    const [form, setForm] = useState({
        from: '',
        to: '',
        date: '',
        time: '',
        price: '',
        seats: '',
        vehicle: '',
        description: ''
    });

    // Load Data on Mount
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));

        const storedCars = JSON.parse(localStorage.getItem('driverCars')) || [];
        setCars(storedCars);

        const storedRides = JSON.parse(localStorage.getItem('driverRides')) || [];
        setRides(storedRides);

        const storedLicense = JSON.parse(localStorage.getItem('driverLicense'));
        setLicense(storedLicense);
    }, [navigate]);

    // Handle Route Changes
    useEffect(() => {
        const path = location.pathname;
        if (path === '/driver' || path === '/driver/') setActiveTab('dashboard');
        else if (path.includes('post-ride')) setActiveTab('post-ride');
        else if (path.includes('my-rides')) setActiveTab('my-rides');
        else if (path.includes('license') || path.includes('documents')) setActiveTab('documents');
        else if (path.includes('bookings')) setActiveTab('bookings');
        else if (path.includes('profile')) setActiveTab('profile');
        else if (path.includes('settings')) setActiveTab('settings');
    }, [location]);

    useEffect(() => {
        const geocodeCities = async () => {
            if (form.from.includes(',') || form.to.includes(',')) return;
            if (form.from.length < 3 && form.to.length < 3) return;

            const fetchCoords = async (city) => {
                if (city.length < 3) return null;
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`);
                    const data = await res.json();
                    if (data && data.length > 0) {
                        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
                    }
                } catch (err) {
                    console.error("Geocoding error:", err);
                }
                return null;
            };

            const pickup = await fetchCoords(form.from);
            const drop = await fetchCoords(form.to);

            if (pickup) setPickupCoords(pickup);
            if (drop) setDropCoords(drop);
        };

        const timeoutId = setTimeout(geocodeCities, 1500);
        return () => clearTimeout(timeoutId);
    }, [form.from, form.to]);

    // Dummy Data for Bookings
    const [bookings, setBookings] = useState([]);
    useEffect(() => {
        fetchDriverBookings();
    }, []);

    const fetchDriverBookings = async () => {
        try {
            const driver = localStorage.getItem("username");

            const response = await fetch(
                `http://localhost:8080/bookings/driver?driver=${driver}`
            );

            const data = await response.json();

            console.log("Driver bookings:", data);

            // Ensure bookings is always an array
            setBookings(Array.isArray(data) ? data : []);

        } catch (error) {
            console.error("Error fetching driver bookings:", error);
            setBookings([]);
        }
    };

    // --- SUB-COMPONENTS ---

    const DashboardStats = () => {
        const totalEarnings = rides
            .filter(r => r.status === 'Completed')
            .reduce((acc, curr) => acc + (parseFloat(curr.price.replace(/[^\d.]/g, '')) || 0), 0);

        const activeRides = rides.filter(r => r.status === 'Scheduled').length;

        const stats = [
            { title: 'Total Earnings', value: `₹${totalEarnings}`, icon: CreditCard, color: 'from-blue-500 to-blue-600' },
            { title: 'Total Rides', value: rides.length, icon: Car, color: 'from-indigo-500 to-indigo-600' },
            { title: 'Active Rides', value: activeRides, icon: Clock, color: 'from-green-500 to-green-600' },
            { title: 'Total Vehicles', value: cars.length, icon: Settings, color: 'from-purple-500 to-purple-600' },
        ];
        const earningsData = [
            { month: "Jan", earnings: 4000 },
            { month: "Feb", earnings: 6000 },
            { month: "Mar", earnings: 8000 },
            { month: "Apr", earnings: 5000 },
            { month: "May", earnings: 9000 },
            { month: "Jun", earnings: 7000 }
        ];

        const rideData = [
            { name: "Completed", value: 18 },
            { name: "Active", value: 4 },
            { name: "Cancelled", value: 1 }
        ];

        const COLORS = ["#22c55e", "#6366f1", "#ef4444"];

        return (
            <div className="space-y-6 animate-fadeIn">
                <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, index) => (
                        <div key={index} className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 text-white shadow-lg transform hover:scale-105 transition-transform duration-200`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-white/80 text-sm font-medium">{stat.title}</p>
                                    <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
                                </div>
                                <div className="p-3 bg-white/20 rounded-lg backdrop-blur-sm">
                                    <stat.icon className="w-6 h-6 text-white" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

                    {/* Earnings Chart */}
                    <div className="bg-white rounded-xl shadow p-6">
                        <h3 className="text-lg font-bold mb-4 text-gray-700">
                            Earnings Overview
                        </h3>

                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={earningsData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="earnings"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Ride Distribution */}
                    <div className="bg-white rounded-xl shadow p-6">
                        <h3 className="text-lg font-bold mb-4 text-gray-700">
                            Ride Distribution
                        </h3>

                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={rideData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    dataKey="value"
                                    label
                                >
                                    {rideData.map((entry, index) => (
                                        <Cell
                                            key={index}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                </div>
            </div>
        );
    };

    const DocumentsSection = () => {
        const [showAddCar, setShowAddCar] = useState(false);
        const [licenseFile, setLicenseFile] = useState(null);

        // Vehicle Form State
        const [vehicleForm, setVehicleForm] = useState({
            company: '',
            model: '',
            year: '',
            number: '',
            color: '',
            rcFile: null,
            insuranceFile: null,
            photos: []
        });

        const handleLicenseUpload = (e) => {
            const file = e.target.files[0];
            if (file) {
                setLicenseFile(file.name);
                const licenseData = {
                    name: file.name,
                    status: 'Verified',
                    date: new Date().toLocaleDateString()
                };
                setLicense(licenseData);
                localStorage.setItem('driverLicense', JSON.stringify(licenseData));
            }
        };

        const handlePhotoChange = (e, index) => {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 10 * 1024 * 1024) {
                    alert('File too large. Maximum 10MB.');
                    return;
                }
                const newPhotos = [...vehicleForm.photos];
                newPhotos[index] = {
                    file: file,
                    preview: URL.createObjectURL(file)
                };
                setVehicleForm({ ...vehicleForm, photos: newPhotos.slice(0, 5) });
            }
        };

        const handleSaveVehicle = () => {
            const { company, model, year, number, color, rcFile, insuranceFile } = vehicleForm;
            if (!company || !model || !year || !number || !color || !rcFile || !insuranceFile) {
                alert("Please fill all fields and upload required documents");
                return;
            }

            const car = {
                id: Date.now(),
                company,
                model,
                year,
                number,
                color,
                // Converting files to names for dummy storage
                rcName: rcFile.name,
                insuranceName: insuranceFile.name,
                photoCount: vehicleForm.photos.length
            };

            const updatedCars = [...cars, car];
            setCars(updatedCars);
            localStorage.setItem('driverCars', JSON.stringify(updatedCars));

            // Success alert & Reset
            alert("Vehicle saved successfully!");
            setShowAddCar(false);
            setVehicleForm({
                company: '', model: '', year: '', number: '', color: '',
                rcFile: null, insuranceFile: null, photos: []
            });
        };

        return (
            <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
                <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-black text-gray-800">Registration & Vehicles</h2>
                    <button
                        onClick={() => setShowAddCar(true)}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-200 transition-all transform hover:scale-105"
                    >
                        + Add New Vehicle
                    </button>
                </div>

                {/* 1) Driving License Section */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 font-black text-gray-700 uppercase tracking-widest text-sm">
                        Driving License
                    </div>
                    <div className="p-8">
                        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center hover:bg-gray-50 transition-all group relative">
                            <input
                                type="file"
                                id="license-input"
                                className="hidden"
                                onChange={handleLicenseUpload}
                                accept="image/*,.pdf"
                            />
                            <label htmlFor="license-input" className="cursor-pointer">
                                <div className="text-5xl mb-4 text-gray-300 group-hover:text-blue-500 transition-colors">📄</div>
                                <p className="text-gray-700 font-bold text-lg">Upload Driving License</p>
                                <p className="text-gray-400 text-sm mt-1">PNG, JPG or PDF up to 10MB</p>
                            </label>
                        </div>
                        {(licenseFile || (license && license.name)) && (
                            <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-blue-600 text-xl font-bold">✓</span>
                                    <span className="text-gray-700 font-bold">{licenseFile || license.name}</span>
                                </div>
                                <span className="text-xs font-black text-blue-600 uppercase tracking-widest">Selected</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2) Add Vehicle Modal-style Card */}
                {showAddCar && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-slideUp">
                            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white flex justify-between items-center">
                                <div>
                                    <h3 className="text-2xl font-black">Add New Vehicle</h3>
                                    <p className="text-blue-100 text-sm mt-1">Provide vehicle details and documentation</p>
                                </div>
                                <button onClick={() => setShowAddCar(false)} className="text-white/60 hover:text-white text-3xl font-black">×</button>
                            </div>

                            <div className="p-8 space-y-10">
                                {/* Section 1: Basic Info */}
                                <div>
                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 border-b pb-2">SECTION 1: Basic Vehicle Information</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Car Company</label>
                                            <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                                placeholder="e.g. Toyota" value={vehicleForm.company} onChange={e => setVehicleForm({ ...vehicleForm, company: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Car Model</label>
                                            <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                                placeholder="e.g. Fortuner" value={vehicleForm.model} onChange={e => setVehicleForm({ ...vehicleForm, model: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Year of Model</label>
                                            <input type="number" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                                placeholder="e.g. 2023" value={vehicleForm.year} onChange={e => setVehicleForm({ ...vehicleForm, year: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Car Number</label>
                                            <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                                placeholder="e.g. MH-12-AB-1234" value={vehicleForm.number} onChange={e => setVehicleForm({ ...vehicleForm, number: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Car Color</label>
                                            <input className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                                                placeholder="e.g. Pearl White" value={vehicleForm.color} onChange={e => setVehicleForm({ ...vehicleForm, color: e.target.value })} />
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Documents */}
                                <div>
                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 border-b pb-2">SECTION 2: Vehicle Documents</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700">RC Book (Registration Certificate)</label>
                                            <div className="p-4 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-500 transition-colors cursor-pointer relative">
                                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer"
                                                    onChange={e => setVehicleForm({ ...vehicleForm, rcFile: e.target.files[0] })} />
                                                <div className="text-center font-bold text-gray-500">
                                                    {vehicleForm.rcFile ? vehicleForm.rcFile.name : "Click to upload RC Book (.pdf, .jpg, .png)"}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700">Insurance Certificate</label>
                                            <div className="p-4 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl hover:border-purple-500 transition-colors cursor-pointer relative">
                                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer"
                                                    onChange={e => setVehicleForm({ ...vehicleForm, insuranceFile: e.target.files[0] })} />
                                                <div className="text-center font-bold text-gray-500">
                                                    {vehicleForm.insuranceFile ? vehicleForm.insuranceFile.name : "Click to upload Insurance (.pdf, .jpg, .png)"}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 3: Photos */}
                                <div>
                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 border-b pb-2">SECTION 3: Vehicle Photos (Up to 5)</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                                        {[0, 1, 2, 3, 4].map(idx => (
                                            <div key={idx} className="aspect-square bg-gray-100 border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden relative group">
                                                {vehicleForm.photos[idx] ? (
                                                    <>
                                                        <img src={vehicleForm.photos[idx].preview} className="w-full h-full object-cover" />
                                                        <button
                                                            onClick={() => {
                                                                const ps = [...vehicleForm.photos];
                                                                ps.splice(idx, 1);
                                                                setVehicleForm({ ...vehicleForm, photos: ps });
                                                            }}
                                                            className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full font-bold flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            ×
                                                        </button>
                                                    </>
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                                                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*"
                                                            onChange={e => handlePhotoChange(e, idx)} />
                                                        <span className="text-2xl mb-1 opacity-20">📷</span>
                                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-tight">Photo {idx + 1}</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-4 pt-6 border-t">
                                    <button onClick={() => setShowAddCar(false)} className="flex-1 py-4 text-gray-500 font-black uppercase tracking-widest hover:bg-gray-100 rounded-2xl transition-all">Cancel</button>
                                    <button onClick={handleSaveVehicle} className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:shadow-indigo-200 transition-all transform hover:scale-[1.02]">Save Vehicle</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* 3) Managed Vehicles List */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 font-black text-gray-700 uppercase tracking-widest text-sm">
                        Managed Vehicles
                    </div>
                    <div className="p-6">
                        {cars.length === 0 ? (
                            <div className="text-center py-10">
                                <span className="text-5xl opacity-20 block mb-4">🚗</span>
                                <p className="text-gray-400 font-bold italic">No vehicles registered in the system.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {cars.map(car => (
                                    <div key={car.id} className="p-6 border-2 border-gray-50 rounded-3xl hover:border-blue-100 hover:shadow-lg transition-all flex gap-5 group">
                                        <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl italic font-black text-blue-300">
                                            {(car.company || 'V').charAt(0)}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{car.company}</p>
                                            <h5 className="text-xl font-black text-gray-800">{car.model} ({car.year})</h5>
                                            <p className="text-sm font-bold text-gray-500 mt-1">{car.number} • <span className="text-indigo-600 font-black">{car.color}</span></p>
                                            <div className="flex gap-2 mt-3">
                                                <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded font-black uppercase">Documents Verified</span>
                                                <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded font-black uppercase">{car.photoCount} Photos</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (window.confirm("Remove this vehicle?")) {
                                                    const updated = cars.filter(c => c.id !== car.id);
                                                    setCars(updated);
                                                    localStorage.setItem('driverCars', JSON.stringify(updated));
                                                }
                                            }}
                                            className="h-10 w-10 text-red-100 hover:text-red-500 hover:bg-red-50 rounded-full font-black text-2xl flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            🗑
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const PostRideSection = () => {
        const [step, setStep] = useState(1);
        const [form, setForm] = useState({
            from: '', to: '',
            pickup1: '', pickup2: '', pickup3: '', pickup4: '',
            drop1: '', drop2: '', drop3: '', drop4: '',
            date: '', time: '', seats: '', vehicleId: '',
            pickupLat: '', pickupLng: '', dropLat: '', dropLng: '',
            // 🔹 Fare calculation fields
            pricePerKm: '', baseFare: '', distanceKm: ''
        });

        // 🔹 Auto-calculate distance (Haversine) when coordinates change
        useEffect(() => {
            const { pickupLat, pickupLng, dropLat, dropLng } = form;
            if (!pickupLat || !pickupLng || !dropLat || !dropLng) return;
            const R = 6371;
            const dLat = (parseFloat(dropLat) - parseFloat(pickupLat)) * Math.PI / 180;
            const dLon = (parseFloat(dropLng) - parseFloat(pickupLng)) * Math.PI / 180;
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(parseFloat(pickupLat) * Math.PI / 180) * Math.cos(parseFloat(dropLat) * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const dist = (R * c).toFixed(2);
            setForm(prev => ({ ...prev, distanceKm: dist }));
        }, [form.pickupLat, form.pickupLng, form.dropLat, form.dropLng]);

        const isStep1Valid = form.from && form.to && form.vehicleId;
        const isStep2Valid = form.pickup1 && form.drop1;
        const isStep3Valid = form.date && form.time && form.seats && form.pricePerKm && form.baseFare;

        const handlePublish = async () => {
            if (cars.length === 0) {
                Swal.fire('Error', 'No vehicles found. Please add a vehicle first.', 'warning');
                return;
            }

            const selectedCar = cars.find(c => c.id.toString() === form.vehicleId);

            // 🔹 Prepare data for backend
            const rideData = {
                fromCity: form.from,
                toCity: form.to,
                rideDate: form.date,
                rideTime: form.time,
                availableSeats: parseInt(form.seats),
                driverName: localStorage.getItem("username"),

                pickupPoints: JSON.stringify(
                    [form.pickup1, form.pickup2, form.pickup3, form.pickup4]
                        .filter(Boolean)
                ),

                dropPoints: JSON.stringify(
                    [form.drop1, form.drop2, form.drop3, form.drop4]
                        .filter(Boolean)
                ),
                // 🔥 ADD THIS LINE
                price: parseFloat(form.baseFare) || 0,

                pricePerKm: parseFloat(form.pricePerKm) || 0,
                baseFare: parseFloat(form.baseFare) || 0,
                distanceKm: parseFloat(form.distanceKm) || 0
            };
            try {
                // 🔹 POST TO BACKEND
                const response = await fetch('http://localhost:8080/api/rides', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(rideData)
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error("Backend error:", errorText);
                    Swal.fire('Error', 'Backend rejected ride!', 'error');
                    return;
                }

                const savedRide = await response.json();
                console.log("Saved ride:", savedRide);

                const newRide = {
                    id: Date.now(),
                    ...form,
                    vehicle: selectedCar,
                    status: 'Scheduled',
                    earnings: '₹0',
                    // 🔹 Explicitly persist fare fields
                    pricePerKm: parseFloat(form.pricePerKm) || 0,
                    baseFare: parseFloat(form.baseFare) || 0,
                    distanceKm: parseFloat(form.distanceKm) || 0
                };

                const updatedRides = [newRide, ...rides];
                setRides(updatedRides);
                localStorage.setItem('driverRides', JSON.stringify(updatedRides));

                Swal.fire({
                    title: 'Success!',
                    text: 'Your ride has been published and saved to database.',
                    icon: 'success',
                    confirmButtonColor: '#3B82F6'
                }).then(() => {
                    setActiveTab('my-rides');
                    navigate('/driver/my-rides');
                });
            } catch (err) {
                console.error("Publish error:", err);
                Swal.fire('Error', 'Failed to save ride to backend. Please try again.', 'error');
            }
        };

        const renderStepIndicator = () => (
            <div className="flex items-center justify-center mb-10">
                {[1, 2, 3].map((s) => (
                    <React.Fragment key={s}>
                        <div className="flex flex-col items-center relative">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${step === s
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-transparent text-white shadow-lg'
                                : step > s
                                    ? 'bg-green-500 border-green-500 text-white'
                                    : 'bg-white border-gray-300 text-gray-500'
                                }`}>
                                {step > s ? <CheckCircle className="w-6 h-6" /> : s}
                            </div>
                            <span className={`absolute -bottom-6 text-xs font-semibold whitespace-nowrap ${step === s ? 'text-blue-600' : 'text-gray-400'}`}>
                                {s === 1 ? 'Basic Info' : s === 2 ? 'Locations' : 'Schedule'}
                            </span>
                        </div>
                        {s < 3 && (
                            <div className={`w-20 md:w-32 h-1 mx-2 rounded transition-all duration-300 ${step > s ? 'bg-green-500' : 'bg-gray-200'}`} />
                        )}
                    </React.Fragment>
                ))}
            </div>
        );

        return (
            <div className="max-w-4xl mx-auto animate-fadeIn">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden min-h-[500px] flex flex-col">
                    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <Plus className="w-8 h-8" /> Post a New Ride
                        </h2>
                        <p className="text-blue-100 text-sm mt-1 opacity-90">Follow 3 simple steps to list your ride</p>
                    </div>

                    <div className="p-8 md:p-10 flex-1">
                        {renderStepIndicator()}

                        <div className="text-gray-800">
                            {step === 1 && (
                                <div className="space-y-6 animate-slideInRight">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <LocationAutocomplete
                                            label="From City *"
                                            placeholder="e.g. Mumbai"
                                            value={form.from}
                                            onChange={(val) =>
                                                setForm(prev => ({ ...prev, from: val }))
                                            }
                                            onSelect={(location) => {
                                                const coords = { lat: location.lat, lng: location.lng };

                                                setPickupCoords(coords);

                                                setForm(prev => ({
                                                    ...prev,
                                                    pickupLat: location.lat,
                                                    pickupLng: location.lng
                                                }));
                                            }}
                                        />
                                        <LocationAutocomplete
                                            label="To City *"
                                            placeholder="e.g. Pune"
                                            value={form.to}
                                            onChange={(val) =>
                                                setForm(prev => ({ ...prev, to: val }))
                                            }
                                            onSelect={(location) => {
                                                const coords = { lat: location.lat, lng: location.lng };

                                                setDropCoords(coords);

                                                setForm(prev => ({
                                                    ...prev,
                                                    dropLat: location.lat,
                                                    dropLng: location.lng
                                                }));
                                            }}
                                        />
                                    </div>

                                    <div className="mt-6">
                                        <MapComponent
                                            pickupPosition={pickupCoords}
                                            dropPosition={dropCoords}

                                            onLocationSelect={(coords) => {
                                                const newCoord = { lat: coords.lat, lng: coords.lng };
                                                if (coords.type === 'pickup') {
                                                    setPickupCoords(newCoord);
                                                    setForm(prev => ({ ...prev, pickupLat: coords.lat, pickupLng: coords.lng }));
                                                } else {
                                                    setDropCoords(newCoord);
                                                }
                                            }}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Select Car *</label>
                                            <div className="relative group">
                                                <Car className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                                <select className="w-full pl-10 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                                                    value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
                                                    <option value="">-- Choose Car --</option>
                                                    {cars.map(c => <option key={c.id} value={c.id}>{c.model} ({c.number})</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-8 animate-slideInRight">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        {/* Pickup Locations */}
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
                                                <div className="w-2 h-2 bg-blue-600 rounded-full" /> Pickup Points
                                            </h3>
                                            {[1, 2, 3, 4].map((num) => (
                                                <div key={`pickup-${num}`} className="space-y-1">
                                                    <LocationAutocomplete
                                                        label={`Pickup Location ${num} ${num === 1 ? '*' : ''}`}
                                                        placeholder={`Enter pickup point ${num}`}
                                                        value={form[`pickup${num}`]}
                                                        onChange={val => setForm({ ...form, [`pickup${num}`]: val })}
                                                        onSelect={(location) => {
                                                            setForm(prev => ({ ...prev, [`pickup${num}`]: location.name }));
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>

                                        {/* Drop Locations */}
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
                                                <div className="w-2 h-2 bg-purple-600 rounded-full" /> Drop Points
                                            </h3>
                                            {[1, 2, 3, 4].map((num) => (
                                                <div key={`drop-${num}`} className="space-y-1">
                                                    <LocationAutocomplete
                                                        label={`Drop Location ${num} ${num === 1 ? '*' : ''}`}
                                                        placeholder={`Enter drop point ${num}`}
                                                        value={form[`drop${num}`]}
                                                        onChange={val => setForm({ ...form, [`drop${num}`]: val })}
                                                        onSelect={(location) => {
                                                            setForm(prev => ({ ...prev, [`drop${num}`]: location.name }));
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-8 animate-slideInRight">
                                    {/* Existing: Date, Time, Seats */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
                                            <div className="relative group">
                                                <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                                <input type="date" className="w-full pl-10 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                                    value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Time *</label>
                                            <div className="relative group">
                                                <Clock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                                <input type="time" className="w-full pl-10 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                                    value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Available Seats *</label>
                                            <div className="relative group">
                                                <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                                <input type="number" min="1" max="10" className="w-full pl-10 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                                    value={form.seats} onChange={e => setForm({ ...form, seats: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 🔹 NEW: Price Per KM + Base Fare */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Price Per KM (₹) *</label>
                                            <div className="relative group">
                                                <div className="absolute left-3 top-3.5 text-gray-400 font-bold group-focus-within:text-blue-500 transition-colors">₹</div>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.5"
                                                    className="w-full pl-8 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                    placeholder="e.g. 10"
                                                    value={form.pricePerKm}
                                                    onChange={e => setForm({ ...form, pricePerKm: e.target.value })}
                                                />
                                            </div>
                                            {form.distanceKm && (
                                                <p className="text-xs text-gray-400 mt-1 ml-1">Route distance: <span className="font-bold text-blue-600">{form.distanceKm} km</span></p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Base Fare (₹) *</label>
                                            <div className="relative group">
                                                <div className="absolute left-3 top-3.5 text-gray-400 font-bold group-focus-within:text-blue-500 transition-colors">₹</div>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    className="w-full pl-8 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                                    placeholder="e.g. 50"
                                                    value={form.baseFare}
                                                    onChange={e => setForm({ ...form, baseFare: e.target.value })}
                                                />
                                            </div>
                                            {form.pricePerKm && form.baseFare && form.distanceKm && (
                                                <p className="text-xs text-gray-400 mt-1 ml-1">
                                                    Est. fare/seat: <span className="font-bold text-green-600">₹{((parseFloat(form.distanceKm) * parseFloat(form.pricePerKm)) + parseFloat(form.baseFare)).toFixed(2)}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-start gap-4">
                                        <AlertCircle className="w-6 h-6 text-blue-500 mt-1" />
                                        <div>
                                            <h4 className="font-bold text-blue-900">Final Review</h4>
                                            <p className="text-sm text-blue-700 mt-1">
                                                You are publishing a ride from <span className="font-bold">{form.from}</span> to <span className="font-bold">{form.to}</span>.
                                                Ensure all details are correct before listing.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Navigation Buttons */}
                        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-100">
                            <button
                                onClick={() => setStep(s => s - 1)}
                                disabled={step === 1}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${step === 1 ? 'opacity-0 cursor-default' : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                Back
                            </button>

                            {step < 3 ? (
                                <button
                                    onClick={() => setStep(s => s + 1)}
                                    disabled={step === 1 ? !isStep1Valid : !isStep2Valid}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-200 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    Continue
                                </button>
                            ) : (
                                <button
                                    onClick={handlePublish}
                                    disabled={!isStep3Valid}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-indigo-200 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    Publish Ride
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };


    const MyRidesSection = () => {
        const handleCancel = (id) => {
            Swal.fire({
                title: 'Cancel Ride?',
                text: "You won't be able to revert this!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Yes, cancel it!'
            }).then((result) => {
                if (result.isConfirmed) {
                    const updated = rides.map(r => r.id === id ? { ...r, status: 'Cancelled' } : r);
                    setRides(updated);
                    localStorage.setItem('driverRides', JSON.stringify(updated));
                    Swal.fire('Cancelled!', 'Your ride has been cancelled.', 'success');
                }
            });
        };

        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="flex justify-between items-center px-2">
                    <h2 className="text-2xl font-bold text-gray-800">My Rides</h2>
                    <button onClick={() => navigate('/driver/post-ride')} className="flex items-center gap-1 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors">
                        <Plus className="w-4 h-4" /> Post New Ride
                    </button>
                </div>

                {rides.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-dashed border-gray-200">
                        <Car className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-600">No rides posted yet</h3>
                        <p className="text-gray-400 mt-2">Start your journey by posting your first ride!</p>
                        <button onClick={() => navigate('/driver/post-ride')} className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                            Post First Ride
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {rides.map(ride => (
                            <div key={ride.id} className="bg-white p-6 rounded-2xl shadow-md border border-gray-50 hover:shadow-xl transition-all duration-300 relative group">
                                {ride.status === 'Cancelled' && (
                                    <div className="absolute inset-0 bg-gray-50/60 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-2xl">
                                        <span className="bg-red-500 text-white px-6 py-2 rounded-full font-bold shadow-lg transform -rotate-12 border-4 border-white">CANCELLED</span>
                                    </div>
                                )}
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex-1 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-tighter ${ride.status === 'Scheduled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                                }`}>
                                                {ride.status}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-500 flex items-center gap-1.5">
                                                <Calendar className="w-4 h-4" /> {new Date(ride.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                                            </span>
                                            <span className="text-sm font-semibold text-gray-500 flex items-center gap-1.5">
                                                <Clock className="w-4 h-4" /> {ride.time}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-4 text-2xl font-black text-gray-800">
                                            <div className="flex flex-col items-center">
                                                <div className="w-3 h-3 rounded-full bg-blue-500" />
                                                <div className="w-0.5 h-6 bg-gray-200" />
                                                <div className="w-3 h-3 rounded-full bg-purple-500" />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <span>{ride.from}</span>
                                                <span className="text-sm text-gray-400 font-normal">to</span>
                                                <span>{ride.to}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-4 pt-2">
                                            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                <Car className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm font-bold text-gray-700">{ride.vehicle?.model}</span>
                                            </div>
                                            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                <User className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm font-bold text-gray-700">{ride.seats} Seats Available</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end justify-between self-stretch">
                                        <div className="text-right">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Base Fare</p>
                                            <p className="text-3xl font-black text-indigo-600">₹{ride.baseFare || 0}</p>
                                        </div>

                                        {ride.status !== 'Cancelled' && (
                                            <div className="flex gap-3 mt-4">
                                                <button className="px-4 py-2 text-sm font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
                                                    Reschedule
                                                </button>
                                                <button onClick={() => handleCancel(ride.id)} className="px-4 py-2 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
                                                    Cancel Ride
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };
    const BookingsSection = () => {
        const handleBookingAction = async (id, newStatus) => {

            try {

                if (newStatus === "ACCEPTED") {

                    await fetch(`http://localhost:8080/bookings/${id}/accept`, {
                        method: "PUT"
                    });

                } else if (newStatus === "CANCELLED") {

                    await fetch(`http://localhost:8080/bookings/${id}/cancel`, {
                        method: "PUT"
                    });

                }

                // reload bookings from backend
                fetchDriverBookings();

                Swal.fire(
                    "Success",
                    `Booking ${newStatus.toLowerCase()}!`,
                    "success"
                );

            } catch (error) {

                Swal.fire(
                    "Error",
                    "Something went wrong",
                    "error"
                );

            }
        };
        return (
            <div className="space-y-6 animate-fadeIn">
                <h2 className="text-2xl font-bold text-gray-800">My Bookings</h2>
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                                    <th className="px-6 py-4">Passenger Name</th>
                                    <th className="px-6 py-4">Route</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Seats</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {Array.isArray(bookings) && [...bookings].reverse().map((booking) => (
                                    <tr key={booking.id}>
                                        <td>{booking.passenger}</td>

                                        <td>
                                            {booking.fromCity} → {booking.toCity}
                                        </td>

                                        <td>{booking.rideDate}</td>

                                        <td>{booking.seats}</td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-bold ${booking.status === 'ACCEPTED'
                                                    ? 'bg-green-100 text-green-700'
                                                    : booking.status === 'CANCELLED'
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-yellow-100 text-yellow-700'
                                                    }`}
                                            >
                                                {booking.status}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                {booking.status === 'PENDING' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleBookingAction(booking.id, 'ACCEPTED')}
                                                            className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 transition-colors"
                                                        >
                                                            Accept
                                                        </button>

                                                        <button
                                                            onClick={() => handleBookingAction(booking.id, 'CANCELLED')}
                                                            className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded hover:bg-red-700 transition-colors"
                                                        >
                                                            Decline
                                                        </button>
                                                    </>
                                                )}

                                                {booking.status !== 'PENDING' && (
                                                    <span className="text-gray-400 text-xs italic">
                                                        Handled
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>


                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const ProfileSection = () => {
        const stats = [
            { label: 'Member Since', value: 'Jan 2024' },
            { label: 'Vehicle Count', value: cars.length },
            { label: 'Total Rides', value: rides.length },
        ];

        return (
            <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold text-gray-800">Driver Profile</h2>
                <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
                    <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-5xl font-black shadow-lg">
                            {(user.username || 'D').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h3 className="text-3xl font-black text-gray-800">{user.username}</h3>
                            <p className="text-blue-600 font-bold">Professional Driver</p>
                            <button className="mt-4 px-6 py-2 border-2 border-blue-600 text-blue-600 font-bold rounded-xl hover:bg-blue-600 hover:text-white transition-all transform hover:scale-105">
                                Edit Profile
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase">License Number</p>
                                    <p className="font-bold text-gray-700">DL-7392-XXXX-82</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <User className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase">Phone Number</p>
                                    <p className="font-bold text-gray-700">+91 98765 43210</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center">@</div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase">Email Address</p>
                                    <p className="font-bold text-gray-700">{(user.username || 'driver').toLowerCase()}@rideshare.com</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase">Member Since</p>
                                    <p className="font-bold text-gray-700">January 2024</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const SettingsSection = () => {
        const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
        const [error, setError] = useState('');
        const [success, setSuccess] = useState(false);

        const handleUpdatePassword = (e) => {
            e.preventDefault();
            if (pwForm.next !== pwForm.confirm) {
                setError('Passwords do not match');
                return;
            }
            setSuccess(true);
            setError('');
            setPwForm({ current: '', next: '', confirm: '' });
            setTimeout(() => setSuccess(false), 3000);
        };

        const isFormValid = pwForm.current && pwForm.next && pwForm.confirm && (pwForm.next === pwForm.confirm);

        return (
            <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-gray-800">Account Settings</h2>

                <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 underline decoration-blue-500 underline-offset-8">
                        <Settings className="w-5 h-5 text-blue-500" /> Change Password
                    </h3>

                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-600 mb-1">Current Password</label>
                            <input
                                type="password"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                value={pwForm.current}
                                onChange={e => setPwForm({ ...pwForm, current: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-600 mb-1">New Password</label>
                            <input
                                type="password"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                value={pwForm.next}
                                onChange={e => {
                                    setPwForm({ ...pwForm, next: e.target.value });
                                    if (pwForm.confirm && e.target.value !== pwForm.confirm) setError('Passwords do not match');
                                    else setError('');
                                }}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-600 mb-1">Confirm New Password</label>
                            <input
                                type="password"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                value={pwForm.confirm}
                                onChange={e => {
                                    setPwForm({ ...pwForm, confirm: e.target.value });
                                    if (pwForm.next && e.target.value !== pwForm.next) setError('Passwords do not match');
                                    else setError('');
                                }}
                            />
                            {error && <p className="text-red-500 text-xs mt-1 font-bold">{error}</p>}
                        </div>

                        <button
                            disabled={!isFormValid}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl mt-4 shadow-lg hover:shadow-blue-200 disabled:opacity-50 transition-all transform hover:scale-105 disabled:transform-none"
                        >
                            Update Password
                        </button>

                        {success && (
                            <div className="mt-4 p-3 bg-green-50 text-green-700 text-center rounded-lg font-bold animate-bounce">
                                Password updated successfully
                            </div>
                        )}
                    </form>
                </div>
            </div>
        );
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <DashboardStats />;
            case 'documents': return <DocumentsSection />;
            case 'post-ride': return <PostRideSection />;
            case 'my-rides': return <MyRidesSection />;
            case 'profile': return <ProfileSection />;
            case 'settings': return <SettingsSection />;
            case 'bookings': return <BookingsSection />;
            default: return <DashboardStats />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar role="DRIVER" activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="flex-1 flex flex-col ml-64">
                <Topbar />
                <main className="flex-1 p-8 mt-16 overflow-y-auto">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default DriverDashboard;
