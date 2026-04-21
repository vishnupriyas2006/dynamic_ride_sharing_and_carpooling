import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";
import { RideContext } from './RideContext';
import MapComponent from "./MapComponent";
import LocationAutocomplete from "./LocationAutocomplete";

const PassengerSearchRide = ({ setCurrentBookings }) => {
    const navigate = useNavigate();
    const { rides, setRides, bookings, addBooking } = useContext(RideContext);
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropCoords, setDropCoords] = useState(null);

    const [searchData, setSearchData] = useState({
        from: '',
        to: '',
        date: ''
    });

    const [backendRides, setBackendRides] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const geocodeCities = async () => {
            // Avoid geocoding if inputs were just updated by a map click
            if (searchData.from.includes(',') || searchData.to.includes(',')) return;
            if (searchData.from.length < 3 && searchData.to.length < 3) return;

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

            const pickup = await fetchCoords(searchData.from);
            const drop = await fetchCoords(searchData.to);

            if (pickup) setPickupCoords(pickup);
            if (drop) setDropCoords(drop);

            if (pickup && drop) {
                // Haversine calculation for auto-distance
                const R = 6371;
                const dLat = (drop.lat - pickup.lat) * Math.PI / 180;
                const dLon = (drop.lng - pickup.lng) * Math.PI / 180;
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(pickup.lat * Math.PI / 180) * Math.cos(drop.lat * Math.PI / 180) *
                    Math.sin(dLon / 2) * Math.sin(dLon / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                const distance = (R * c).toFixed(2);

                setSearchData(prev => ({
                    ...prev,
                    distanceKm: distance,
                    selectedLat: pickup.lat,
                    selectedLng: pickup.lng,
                    dropLat: drop.lat,
                    dropLng: drop.lng
                }));
            }
        };

        const timeoutId = setTimeout(geocodeCities, 1500); // Increased debounce for stability
        return () => clearTimeout(timeoutId);
    }, [searchData.from, searchData.to]);

    const [step, setStep] = useState(1);
    const [selectedRide, setSelectedRide] = useState(null);
    const [bookingDetails, setBookingDetails] = useState({
        seats: 1,
        pickup: '',
        drop: ''
    });
    const [showConfirmPopup, setShowConfirmPopup] = useState(false);
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);

    const [totalFare, setTotalFare] = useState(0);
    const [dynamicDistanceKm, setDynamicDistanceKm] = useState(null);

    // 🔹 Geocode selected pickup & drop point names → calculate real Haversine distance
    useEffect(() => {
        const { pickup, drop } = bookingDetails;
        if (!pickup || !drop) { setDynamicDistanceKm(null); return; }

        const geocode = async (locationName) => {
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}&limit=1`
                );
                const data = await res.json();
                if (data && data.length > 0) {
                    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
                }
            } catch (err) {
                console.error('[BookingModal] Geocoding error:', err);
            }
            return null;
        };

        const calculateDistance = async () => {
            const p = await geocode(pickup);
            const d = await geocode(drop);
            if (!p || !d) { setDynamicDistanceKm(null); return; }

            const R = 6371;
            const dLat = (d.lat - p.lat) * Math.PI / 180;
            const dLon = (d.lng - p.lng) * Math.PI / 180;
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(p.lat * Math.PI / 180) * Math.cos(d.lat * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const dist = parseFloat((R * c).toFixed(2));
            setDynamicDistanceKm(dist);
        };

        calculateDistance();
    }, [bookingDetails.pickup, bookingDetails.drop]);

    // 🔹 Real-time fare recalculation — uses dynamic distance when available
    useEffect(() => {
        if (!selectedRide) { setTotalFare(0); return; }
        // Prefer dynamically calculated distance from selected pickup/drop points
        const dist = dynamicDistanceKm !== null
            ? dynamicDistanceKm
            : parseFloat(selectedRide.distanceKm) || parseFloat(searchData.distanceKm) || 0;
        const ppk = parseFloat(selectedRide.pricePerKm) || 0;
        const base = parseFloat(selectedRide.baseFare) || parseFloat(selectedRide.price) || 0;
        const fare = ((dist * ppk) + base) * (parseInt(bookingDetails.seats) || 1);
        setTotalFare(parseFloat(fare.toFixed(2)));
    }, [selectedRide, bookingDetails.seats, dynamicDistanceKm, searchData.distanceKm]);

    const calculateFare = (ride, seats) => {
        // 🔹 NEW formula: ((distance × pricePerKm) + baseFare) × seats
        const dist = parseFloat(ride.distanceKm) || parseFloat(searchData.distanceKm) || 0;
        const ppk = parseFloat(ride.pricePerKm) || 0;
        const base = parseFloat(ride.baseFare) || parseFloat(ride.price) || 0;
        return parseFloat((((dist * ppk) + base) * (parseInt(seats) || 1)).toFixed(2));
    };

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const filteredRides = [...new Map(
        backendRides.map(ride => [ride.id, ride])
    ).values()].filter(ride => {
        const rideDateStr = ride.date || ride.rideDate;
        if (!rideDateStr) return true;

        const rideDate = new Date(rideDateStr);
        rideDate.setHours(0, 0, 0, 0);

        return rideDate >= today;
    });

    const handleNextStep = async () => {
        if (step === 2) {
            try {
                setLoading(true);
                // 🔹 FETCH FROM BACKEND
                const response = await fetch(
                    `http://localhost:8080/api/rides/search?from=${encodeURIComponent(searchData.from)}&to=${encodeURIComponent(searchData.to)}&date=${searchData.date}`
                );
                const data = await response.json();
                console.log("Ride IDs from backend:", data.map(r => r.id));
                console.log("[PassengerSearch] Backend Results:", data);

                // Map backend fields to frontend fields if necessary
                const mappedResults = data.map(r => ({
                    ...r,
                    driverName: r.driverName,
                    from: r.fromCity,
                    to: r.toCity,
                    date: r.rideDate,
                    time: r.rideTime,
                    pickupPoints: r.pickupPoints ? JSON.parse(r.pickupPoints) : [],
                    dropPoints: r.dropPoints ? JSON.parse(r.dropPoints) : [],
                    availableSeats: r.availableSeats
                }));

                setBackendRides(mappedResults);
                setStep(3);
            } catch (err) {
                console.error("Search fetch error:", err);
                setStep(3); // Fallback to local filtering if server is down
            } finally {
                setLoading(false);
            }
        } else {
            setStep(s => s + 1);
        }
    };
    const handlePrevStep = () => setStep(s => s - 1);

    const handleConfirmBooking = () => {
        if (!selectedRide) return;
        if (!bookingDetails.pickup || !bookingDetails.drop) {
            alert("Please select pickup and drop points");
            return;
        }

        setShowConfirmPopup(true);
    };

    const confirmBookingFinal = async () => {
        try {
            const response = await fetch("http://localhost:8080/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    rideId: selectedRide.id,
                    passenger: localStorage.getItem("username") || "Passenger",
                    seats: bookingDetails.seats,

                    pickupPoint: bookingDetails.pickup,
                    dropPoint: bookingDetails.drop,
                    totalAmount: totalFare,

                    driverName: selectedRide.driverName,
                    fromCity: selectedRide.from,
                    toCity: selectedRide.to,
                    rideDate: selectedRide.date || selectedRide.rideDate
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Booking error:", errorText);

                Swal.fire({
                    icon: 'error',
                    title: 'Booking Failed',
                    text: errorText || 'Unable to complete booking. Please try again.',
                    confirmButtonColor: '#dc2626',
                    confirmButtonText: 'OK',
                    allowOutsideClick: false,
                    backdrop: 'rgba(0,0,0,0.6)'
                });

                return;
            }
            Swal.fire({
                title: 'Booking Confirmed!',
                text: 'Your ride has been successfully booked.',
                icon: 'success',
                confirmButtonColor: '#16a34a',
                confirmButtonText: 'OK',
                allowOutsideClick: false,
                backdrop: `
        rgba(0,0,0,0.6)
    `
            }).then(() => {
                setShowConfirmPopup(false);
                setSelectedRide(null);
                navigate('/passenger/bookings');
            });

            setShowConfirmPopup(false);
            setSelectedRide(null);
            setShowSuccessPopup(true);

        } catch (error) {
            console.error("Error:", error);

            Swal.fire({
                icon: 'error',
                title: 'Server Error',
                text: 'Something went wrong while processing your booking.',
                confirmButtonColor: '#dc2626',
                confirmButtonText: 'OK',
                allowOutsideClick: false,
                backdrop: 'rgba(0,0,0,0.6)'
            });
        }
    };


    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            {/* 3-Step Header */}
            <div className="flex items-center justify-center gap-4 mb-2">
                {[1, 2, 3].map(s => (
                    <div key={s} className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all ${step === s ? 'bg-blue-600 border-blue-600 text-white shadow-lg scale-110' :
                            step > s ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-200 text-gray-300'
                            }`}>
                            {step > s ? '✓' : s}
                        </div>
                        {s < 3 && <div className={`w-12 h-1 mx-2 rounded-full ${step > s ? 'bg-green-500' : 'bg-gray-100'}`} />}
                    </div>
                ))}
            </div>
            <div className="text-center mb-8">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">
                    {step === 1 ? 'Route Selection' : step === 2 ? 'Schedule Selection' : 'Available Rides'}
                </p>
            </div>

            {/* STEP 1: ROUTE */}
            {step === 1 && (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 animate-slideUp">
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-white">
                        <h2 className="text-2xl font-black">Plan Your Route</h2>
                        <p className="text-blue-100 text-sm mt-1">Tell us where you want to go</p>
                    </div>
                    <div className="p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <LocationAutocomplete
                                label="From City"
                                placeholder="e.g. Chennai"
                                value={searchData.from}
                                onChange={val => setSearchData({ ...searchData, from: val })}
                                onSelect={(location) => {
                                    console.log("[PassengerSearch] Selected From:", location);
                                    const coords = { lat: location.lat, lng: location.lng };
                                    setPickupCoords(coords);
                                    setSearchData(prev => ({
                                        ...prev,
                                        from: location.name,
                                        selectedLat: location.lat,
                                        selectedLng: location.lng
                                    }));
                                }}
                            />
                            <LocationAutocomplete
                                label="To City"
                                placeholder="e.g. Kerala"
                                value={searchData.to}
                                onChange={val => setSearchData({ ...searchData, to: val })}
                                onSelect={(location) => {
                                    console.log("[PassengerSearch] Selected To:", location);
                                    const coords = { lat: location.lat, lng: location.lng };
                                    setDropCoords(coords);
                                    setSearchData(prev => ({
                                        ...prev,
                                        to: location.name,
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
                                onDistanceCalculate={(distance) => {
                                    setSearchData(prev => ({
                                        ...prev,
                                        distanceKm: distance
                                    }));
                                }}
                                onLocationsSelected={(pickup, drop) => {
                                    setSearchData(prev => ({
                                        ...prev,
                                        from: pickup.displayName,
                                        to: drop.displayName,
                                        selectedLat: pickup.coords.lat,
                                        selectedLng: pickup.coords.lng,
                                        dropLat: drop.coords.lat,
                                        dropLng: drop.coords.lng
                                    }));
                                }}
                                onLocationSelect={(coords) => {
                                    const newCoord = { lat: coords.lat, lng: coords.lng };
                                    if (coords.type === 'pickup') {
                                        setPickupCoords(newCoord);
                                        setSearchData(prev => ({ ...prev, selectedLat: coords.lat, selectedLng: coords.lng }));
                                    } else {
                                        setDropCoords(newCoord);
                                        setSearchData(prev => ({ ...prev, dropLat: coords.lat, dropLng: coords.lng }));
                                    }
                                }}
                            />
                        </div>
                        <button
                            disabled={!searchData.from || !searchData.to}
                            onClick={handleNextStep}
                            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-2xl shadow-xl hover:shadow-blue-200 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
                        >
                            Next Step →
                        </button>
                    </div>
                </div>
            )}

            {/* STEP 2: DATE */}
            {step === 2 && (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 animate-slideUp">
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-white">
                        <h2 className="text-2xl font-black">Select Journey Date</h2>
                        <p className="text-indigo-100 text-sm mt-1">Choose your travel schedule</p>
                    </div>
                    <div className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Travel Date</label>
                            <input
                                type="date"
                                className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-gray-700"
                                value={searchData.date}
                                onChange={e => setSearchData({ ...searchData, date: e.target.value })}
                            />
                        </div>
                        <div className="flex gap-4">
                            <button onClick={handlePrevStep} className="flex-1 py-4 text-gray-400 font-bold hover:bg-gray-50 rounded-2xl transition-all">Back</button>
                            <button
                                disabled={!searchData.date}
                                onClick={handleNextStep}
                                className="flex-[2] py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black rounded-2xl shadow-xl hover:shadow-indigo-200 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
                            >
                                Find Available Rides →
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 3: RESULTS */}
            {step === 3 && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <h2 className="text-2xl font-black text-gray-800">Available Rides</h2>
                            <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">
                                {searchData.from} → {searchData.to} • {searchData.date}
                            </p>
                        </div>
                        <button onClick={handlePrevStep} className="text-sm font-black text-blue-600 hover:underline">Change Schedule</button>
                    </div>

                    {loading ? (
                        <div className="bg-white p-20 text-center rounded-3xl shadow-lg border border-gray-100 flex flex-col items-center">
                            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <h3 className="text-xl font-black text-gray-800">Searching for Rides...</h3>
                            <p className="text-gray-400 font-medium">Please wait while we check the latest routes.</p>
                        </div>
                    ) : (filteredRides.length === 0 ? (
                        <div className="bg-white p-20 text-center rounded-3xl shadow-lg border-2 border-dashed border-gray-100">
                            <p className="text-4xl mb-4">🚗💨</p>
                            <h3 className="text-xl font-black text-gray-800">No rides found</h3>
                            <p className="text-gray-400 font-medium">Try searching for common routes like Chennai to Kerala or Mumbai to Pune.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredRides.map(ride => (
                                <div key={ride.id} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-50 hover:border-blue-200 transition-all hover:shadow-2xl group flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black italic shadow-inner overflow-hidden border-2 border-white">
                                                {ride.car?.image ? (
                                                    <img src={ride.car.image} alt="Car" className="w-full h-full object-cover" />
                                                ) : (
                                                    (ride.driverName || ride.driver || 'D').charAt(0)
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-black text-gray-800 text-lg">{ride.driverName || ride.driver}</h4>
                                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                                                    {ride.date || ride.rideDate ? `${ride.date || ride.rideDate} • ${ride.time || ride.rideTime || ''}` : ride.driverName || ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Base Fare</p>
                                            <p className="text-3xl font-black text-gray-800 tracking-tighter">₹{ride.baseFare || 0}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-4 border-t border-gray-50 flex-1">
                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className="w-3 h-3 rounded-full border-2 border-blue-500" />
                                                <div className="w-0.5 h-6 bg-gray-100" />
                                                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                                            </div>
                                            <div className="flex-1 text-sm font-bold text-gray-700">
                                                <p>{ride.from}</p>
                                                <div className="my-2 h-0.5" />
                                                <p>{ride.to}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-black text-indigo-600">{ride.availableSeats} Seats left</p>
                                            </div>
                                        </div>

                                        {/* Car Details Section */}
                                        <div className="bg-gray-50 p-4 rounded-22xl space-y-3">
                                            <div className="flex justify-between items-center">
                                                <p className="text-sm font-black text-gray-800">
                                                    {ride.car?.company} {ride.car?.model}
                                                </p>
                                                <span className="text-[10px] font-black text-indigo-600 bg-white px-2 py-1 rounded-lg shadow-sm border border-indigo-50 uppercase tracking-widest">
                                                    {ride.car?.number}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {ride.car?.color && (
                                                    <span className="text-[8px] font-black text-gray-500 bg-white px-2 py-1 rounded border border-gray-100 uppercase">
                                                        {ride.car.color}
                                                    </span>
                                                )}
                                                {ride.car?.acType && (
                                                    <span className="text-[8px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 uppercase">
                                                        ❄️ {ride.car.acType}
                                                    </span>
                                                )}
                                                {ride.car?.musicType && (
                                                    <span className="text-[8px] font-black text-purple-600 bg-purple-50 px-2 py-1 rounded border border-purple-100 uppercase">
                                                        🎵 {ride.car.musicType}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 pb-2">
                                            <div className="bg-gray-50 p-2 rounded-xl">
                                                <p className="text-[8px] font-black text-gray-400 uppercase">Pickups</p>
                                                <p className="text-[10px] font-bold text-gray-600 truncate">{ride.pickupPoints?.join(', ') || 'Various points'}</p>
                                            </div>
                                            <div className="bg-gray-50 p-2 rounded-xl">
                                                <p className="text-[8px] font-black text-gray-400 uppercase">Drops</p>
                                                <p className="text-[10px] font-bold text-gray-600 truncate">{ride.dropPoints?.join(', ') || 'Various points'}</p>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => {
                                                setSelectedRide(ride);
                                                setBookingDetails(prev => ({ ...prev, seats: 1 }));
                                            }}
                                            className="w-full py-4 bg-gray-900 text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-xl mt-auto"
                                        >
                                            Book This Ride
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            )}

            {/* BOOKING MODAL */}
            {selectedRide && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slideUp">
                        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-white relative">
                            <h3 className="text-2xl font-black">Configure Booking</h3>
                            <p className="text-blue-100 text-sm mt-1">{selectedRide.from} → {selectedRide.to}</p>
                            <button onClick={() => setSelectedRide(null)} className="absolute top-6 right-6 text-3xl font-black text-white/40 hover:text-white transition-colors">×</button>
                        </div>

                        <div className="p-8 space-y-6 pb-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Number of Seats (Max {selectedRide?.availableSeats || 0})</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={selectedRide?.availableSeats}
                                    value={bookingDetails.seats}
                                    onChange={e => setBookingDetails({ ...bookingDetails, seats: Math.min(Math.max(1, parseInt(e.target.value) || 1), selectedRide?.availableSeats || 1) })}
                                    className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold text-gray-700 outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Select Pickup Point</label>
                                    <select
                                        className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold text-gray-700 outline-none focus:border-blue-500"
                                        value={bookingDetails.pickup}
                                        onChange={e => setBookingDetails({ ...bookingDetails, pickup: e.target.value })}
                                    >
                                        <option value="">-- Choose Pickup --</option>
                                        {selectedRide?.pickupPoints?.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Select Drop Point</label>
                                    <select
                                        className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold text-gray-700 outline-none focus:border-indigo-500"
                                        value={bookingDetails.drop}
                                        onChange={e => setBookingDetails({ ...bookingDetails, drop: e.target.value })}
                                    >
                                        <option value="">-- Choose Drop --</option>
                                        {selectedRide?.dropPoints?.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 mt-4">
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Estimated Total</p>
                                        <p className="text-3xl font-black text-indigo-700">₹{totalFare}</p>
                                    </div>
                                    <div className="text-right text-[10px] font-bold text-indigo-400 space-y-0.5">
                                        <p>Base: ₹{selectedRide?.baseFare || selectedRide?.price || 0}</p>
                                        <p>₹{selectedRide?.pricePerKm || 0}/km</p>
                                        <p>Tax: Included</p>
                                    </div>
                                </div>
                                {/* Fare breakdown */}
                                <div className="border-t border-indigo-100 pt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-bold text-indigo-500">
                                    <span>Distance</span>
                                    <span className="text-right">
                                        {dynamicDistanceKm !== null
                                            ? dynamicDistanceKm
                                            : (selectedRide?.distanceKm || searchData.distanceKm || '—')
                                        } km
                                    </span>
                                    <span>Price / km</span>
                                    <span className="text-right">₹{selectedRide?.pricePerKm || 0}</span>
                                    <span>Base Fare</span>
                                    <span className="text-right">₹{selectedRide?.baseFare || selectedRide?.price || 0}</span>
                                    <span>Seats</span>
                                    <span className="text-right">{bookingDetails.seats}</span>
                                    <span className="text-indigo-700 font-black">Total</span>
                                    <span className="text-right text-indigo-700 font-black">₹{totalFare}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleConfirmBooking}
                                className="w-full mt-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:shadow-blue-200 transition-all transform hover:scale-[1.02]"
                            >
                                Confirm Booking
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* PROFESSIONAL CONFIRMATION POPUP */}
            {showConfirmPopup && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-slideUp">

                        <div className="p-8 text-center">
                            <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                                <span className="text-4xl text-green-600 font-black">✓</span>
                            </div>

                            <h3 className="text-2xl font-black text-gray-800 mb-2">
                                Confirm Booking
                            </h3>

                            <p className="text-gray-500 font-medium mb-6">
                                Are you sure you want to book {bookingDetails.seats} seat(s)?
                            </p>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowConfirmPopup(false)}
                                    className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={confirmBookingFinal}
                                    className="flex-1 py-4 bg-green-600 text-white font-bold rounded-2xl shadow-lg hover:bg-green-700 hover:shadow-green-200 transition-all transform hover:scale-[1.03]"
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}
            {showSuccessPopup && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white w-[400px] rounded-2xl shadow-2xl p-8 text-center animate-fadeIn">

                        <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-600 text-4xl">✓</span>
                        </div>

                        <h2 className="text-2xl font-bold mb-2 text-gray-800">
                            Booking Successful!
                        </h2>

                        <p className="text-gray-600 mb-6">
                            Your booking request has been sent.
                            Waiting for driver approval.
                        </p>

                        <button
                            onClick={() => {
                                setShowSuccessPopup(false);
                                navigate('/passenger/bookings');
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition duration-300"
                        >
                            Go to My Bookings
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PassengerSearchRide;

