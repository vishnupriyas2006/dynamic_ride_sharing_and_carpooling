import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

const PassengerBookings = () => {

    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [showCancelPopup, setShowCancelPopup] = useState(false);
    const [rideToCancel, setRideToCancel] = useState(null);
    const [showPaymentPopup, setShowPaymentPopup] = useState(false);
    const [showPaymentOptions, setShowPaymentOptions] = useState(false);
    const [showConfirmingPayment, setShowConfirmingPayment] = useState(false);
    const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState(0);
    const [selectedPayment, setSelectedPayment] = useState("");
    const [showBookingCancelled, setShowBookingCancelled] = useState(false);
    const [rideToPay, setRideToPay] = useState(null);
    const [paidRides, setPaidRides] = useState([]);


    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const username = localStorage.getItem("username");
            const response = await fetch(`http://localhost:8080/bookings?passenger=${username}`);
            const data = await response.json();
            setBookings(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching bookings:", error);
        }
    };

    const handleCancel = (id) => {
        setRideToCancel(id);
        setShowCancelPopup(true);
    };

    const confirmCancelRide = async () => {

        try {

            await fetch(`http://localhost:8080/bookings/passenger-cancel/${rideToCancel}`, {
                method: "PUT"
            });

            fetchBookings();
            setShowBookingCancelled(true);

        } catch (error) {
            console.error("Cancel failed", error);
        }

        setShowCancelPopup(false);
        setRideToCancel(null);
    };
    const openReceipt = (booking) => {

        const receiptWindow = window.open("", "Receipt", "width=600,height=700");

        receiptWindow.document.write(`
        <html>
        <head>
            <title>RideShare Receipt</title>
            <style>
                body{
                    font-family: Arial;
                    padding:40px;
                }
                h1{
                    color:#4f46e5;
                }
                .box{
                    border:1px solid #ddd;
                    padding:20px;
                    border-radius:10px;
                    margin-top:20px;
                }
                .row{
                    display:flex;
                    justify-content:space-between;
                    margin:10px 0;
                }
                .total{
                    font-size:20px;
                    font-weight:bold;
                    margin-top:20px;
                }
                button{
                    margin-top:30px;
                    padding:10px 20px;
                    background:#4f46e5;
                    color:white;
                    border:none;
                    border-radius:5px;
                    cursor:pointer;
                }
            </style>
        </head>

        <body>

            <h1>RideShare Receipt</h1>

            <div class="box">

                <div class="row">
                    <span>Passenger</span>
                    <span>${localStorage.getItem("username")}</span>
                </div>

                <div class="row">
                    <span>Driver</span>
                    <span>${booking.driverName}</span>
                </div>

                <div class="row">
                    <span>From</span>
                    <span>${booking.fromCity}</span>
                </div>

                <div class="row">
                    <span>To</span>
                    <span>${booking.toCity}</span>
                </div>

                <div class="row">
                    <span>Date</span>
                    <span>${booking.rideDate}</span>
                </div>

                <div class="row">
                    <span>Pickup</span>
                    <span>${booking.pickupPoint}</span>
                </div>

                <div class="row">
                    <span>Drop</span>
                    <span>${booking.dropPoint}</span>
                </div>

                <div class="row">
                    <span>Seats</span>
                    <span>${booking.seats}</span>
                </div>

                <div class="row total">
                    <span>Total Paid</span>
                    <span>₹ ${booking.totalAmount}</span>
                </div>

            </div>

            <button onclick="window.print()">Print</button>

        </body>
        </html>
    `);

        receiptWindow.document.close();
    };
    return (
        <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">

            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black text-gray-800">My Bookings</h2>

                <div className="bg-blue-50 px-4 py-2 rounded-xl text-blue-600 font-bold text-sm">
                    {bookings.filter(b => b.status === 'PENDING').length} Pending Requests
                </div>
            </div>

            {bookings.length === 0 ? (

                <div className="bg-white rounded-3xl p-20 text-center shadow-lg border-2 border-dashed border-gray-100">
                    <p className="text-5xl mb-6">🎫</p>

                    <h3 className="text-2xl font-black text-gray-800">No bookings yet</h3>

                    <p className="text-gray-400 font-medium max-w-sm mx-auto mt-2">
                        You haven't booked any rides. Head over to the Search page to find your next journey!
                    </p>
                </div>

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {[...new Map(bookings.map(b => [b.id, b])).values()].reverse().map(booking => (

                        <div key={booking.id} className="bg-white rounded-3xl shadow-xl border border-gray-50 flex flex-col relative group overflow-hidden transition-all hover:shadow-2xl">

                            <div className="h-2 w-full bg-gradient-to-r from-purple-600 to-blue-600" />

                            {booking.status === 'CANCELLED' && (
                                <div className="absolute inset-0 bg-gray-50/70 backdrop-blur-[2px] z-10 flex items-center justify-center">
                                    <span className="bg-red-500 text-white px-8 py-3 rounded-full font-black transform -rotate-12 border-4 border-white shadow-xl">
                                        CANCELLED
                                    </span>
                                </div>
                            )}

                            <div className="p-8 pb-4">

                                <div className="flex justify-between items-start mb-6">

                                    <div className="flex flex-col gap-1">

                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter w-fit 
                                            ${booking.status === 'ACCEPTED'
                                                ? 'bg-green-100 text-green-700'
                                                : booking.status === 'PENDING'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}>

                                            {booking.status}

                                        </span>

                                        <h3 className="text-2xl font-black text-gray-800 mt-2">
                                            {booking.fromCity} → {booking.toCity}
                                        </h3>

                                        <p className="text-xs font-bold text-gray-400 tracking-widest uppercase">
                                            {booking.rideDate}
                                        </p>

                                    </div>

                                    <div className="text-right">

                                        <p className="text-3xl font-black text-indigo-600 tracking-tighter">
                                            ₹{booking.totalAmount}
                                        </p>

                                        <p className="text-[10px] font-black text-gray-400 uppercase">
                                            Paid Total
                                        </p>

                                    </div>

                                </div>

                                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-50">

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Pickup Point</p>
                                        <p className="font-bold text-gray-700 truncate">{booking.pickupPoint}</p>
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Drop Point</p>
                                        <p className="font-bold text-gray-700 truncate">{booking.dropPoint}</p>
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Seats</p>
                                        <p className="font-bold text-gray-700">
                                            {booking.seats} Passenger{booking.seats > 1 ? 's' : ''}
                                        </p>
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Driver</p>
                                        <p className="font-bold text-gray-700">{booking.driverName}</p>
                                    </div>

                                </div>

                            </div>

                            <div className="p-6 bg-gray-50/50 mt-auto flex gap-4">


                                {booking.status === 'PENDING' && (
                                    <button
                                        onClick={() => handleCancel(booking.id)}
                                        className="flex-1 py-3 bg-red-50 text-red-600 text-sm font-black rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                    >
                                        Cancel Ride
                                    </button>
                                )}


                                {(booking.status === 'CONFIRMED' || paidRides.includes(booking.id)) ? (

                                    <div className="flex gap-3 w-full">

                                        <button
                                            onClick={() => openReceipt(booking)}
                                            className="flex-1 py-3 bg-blue-600 text-white text-sm font-black rounded-2xl hover:bg-blue-700 transition-all shadow-sm"
                                        >
                                            Print Receipt
                                        </button>

                                        <button
                                            onClick={() => handleCancel(booking.id)}
                                            className="flex-1 py-3 bg-red-600 text-white text-sm font-black rounded-2xl hover:bg-red-700 transition-all shadow-sm"
                                        >
                                            Cancel Booking
                                        </button>

                                        <button
                                            onClick={() => {
                                                localStorage.setItem("reviewBooking", JSON.stringify(booking)); // ⭐ IMPORTANT
                                                navigate("/passenger/reviews");
                                            }}
                                            className="flex-1 py-3 bg-yellow-500 text-white text-sm font-black rounded-2xl hover:bg-yellow-600 transition-all shadow-sm"
                                        >
                                            Rate Driver ⭐
                                        </button>

                                    </div>

                                ) : booking.status === 'ACCEPTED' ? (

                                    <div className="flex gap-3 w-full">

                                        <button
                                            onClick={() => {
                                                setPaymentAmount(booking.totalAmount);
                                                setRideToPay(booking.id);
                                                setShowPaymentPopup(true);
                                            }}
                                            className="flex-1 py-3 bg-green-600 text-white text-sm font-black rounded-2xl hover:bg-green-700 transition-all shadow-sm"
                                        >
                                            Proceed to Payment
                                        </button>

                                        <button
                                            onClick={() => handleCancel(booking.id)}
                                            className="flex-1 py-3 bg-red-600 text-white text-sm font-black rounded-2xl hover:bg-red-700 transition-all shadow-sm"
                                        >
                                            Cancel Ride
                                        </button>

                                    </div>
                                ) : null}



                            </div>

                        </div>

                    ))}

                </div>

            )}

            {showCancelPopup && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[400] flex items-center justify-center p-4 animate-fadeIn">

                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-slideUp">

                        <div className="p-8 text-center">

                            <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                                <span className="text-4xl text-red-600 font-black">!</span>
                            </div>

                            <h3 className="text-2xl font-black text-gray-800 mb-2">
                                Cancel Ride?
                            </h3>

                            <p className="text-gray-500 font-medium mb-6">
                                Are you sure you want to cancel this confirmed ride?
                            </p>

                            <div className="flex gap-4">

                                <button
                                    onClick={() => setShowCancelPopup(false)}
                                    className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                                >
                                    Keep Ride
                                </button>

                                <button
                                    onClick={confirmCancelRide}
                                    className="flex-1 py-4 bg-red-600 text-white font-bold rounded-2xl shadow-lg hover:bg-red-700 transition-all transform hover:scale-[1.03]"
                                >
                                    Yes, Cancel
                                </button>

                            </div>

                        </div>

                    </div>

                </div>
            )}
            {showPaymentOptions && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

                    <div className="bg-white rounded-2xl shadow-xl w-[650px] flex overflow-hidden">


                        {/* LEFT SIDE (Payment Summary) */}

                        <div className="w-1/2 bg-gradient-to-b from-purple-600 to-blue-600 text-white p-6">

                            <h2 className="text-xl font-bold mb-6">
                                RideShare Payment
                            </h2>

                            <div className="bg-white/20 p-4 rounded-xl mb-6">

                                <p className="text-sm opacity-80">
                                    Price Summary
                                </p>

                                <p className="text-3xl font-bold">
                                    ₹{paymentAmount}
                                </p>

                            </div>

                            <p className="text-sm opacity-80">
                                Secure payments powered by RideShare
                            </p>

                        </div>


                        {/* RIGHT SIDE (Payment Options) */}

                        <div className="w-1/2 p-6">

                            <h2 className="text-lg font-black mb-6">
                                Payment Options
                            </h2>

                            <div className="space-y-3">

                                <div className="space-y-3">

                                    <button
                                        onClick={() => setSelectedPayment("UPI")}
                                        className={`w-full flex justify-between items-center border p-3 rounded-xl transition 
${selectedPayment === "UPI" ? "border-purple-600 bg-purple-50" : "hover:bg-gray-50"}`}
                                    >
                                        <span className="font-bold">📱 UPI</span>
                                        <span className="text-sm text-gray-400">GPay / PhonePe</span>
                                    </button>


                                    <button
                                        onClick={() => setSelectedPayment("CARD")}
                                        className={`w-full flex justify-between items-center border p-3 rounded-xl transition 
${selectedPayment === "CARD" ? "border-purple-600 bg-purple-50" : "hover:bg-gray-50"}`}
                                    >
                                        <span className="font-bold">💳 Cards</span>
                                        <span className="text-sm text-gray-400">Visa / Mastercard</span>
                                    </button>


                                    <button
                                        onClick={() => setSelectedPayment("NETBANKING")}
                                        className={`w-full flex justify-between items-center border p-3 rounded-xl transition 
${selectedPayment === "NETBANKING" ? "border-purple-600 bg-purple-50" : "hover:bg-gray-50"}`}
                                    >
                                        <span className="font-bold">🏦 Net Banking</span>
                                        <span className="text-sm text-gray-400">All Banks</span>
                                    </button>


                                    <button
                                        onClick={() => setSelectedPayment("WALLET")}
                                        className={`w-full flex justify-between items-center border p-3 rounded-xl transition 
${selectedPayment === "WALLET" ? "border-purple-600 bg-purple-50" : "hover:bg-gray-50"}`}
                                    >
                                        <span className="font-bold">👛 Wallet</span>
                                        <span className="text-sm text-gray-400">Paytm / AmazonPay</span>
                                    </button>

                                </div>



                            </div>
                            {selectedPayment === "UPI" && (

                                <div className="mt-6 border rounded-xl p-4 text-center">

                                    <p className="font-bold mb-3">
                                        Scan QR using any UPI app
                                    </p>

                                    <img
                                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=RideSharePayment"
                                        className="mx-auto"
                                    />

                                    <p className="text-sm text-gray-400 mt-3">
                                        Google Pay / PhonePe / Paytm
                                    </p>

                                </div>

                            )}


                            <button
                                onClick={() => {
                                    setShowPaymentOptions(false);
                                    setShowConfirmingPayment(true);

                                    setTimeout(async () => {

                                        setShowConfirmingPayment(false);
                                        setShowPaymentSuccess(true);

                                        await fetch(`http://localhost:8080/bookings/confirm/${rideToPay}`, {
                                            method: "PUT"
                                        });

                                        // remember this ride as paid
                                        setPaidRides(prev => [...prev, rideToPay]);

                                        // update UI
                                        setBookings(prev =>
                                            prev.map(b =>
                                                b.id === rideToPay ? { ...b, status: "CONFIRMED" } : b
                                            )
                                        );

                                    }, 3000);
                                }}
                                className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold shadow-lg transition"
                            >
                                Confirm Payment
                            </button>




                        </div>

                    </div>

                </div>
            )}


            {
                showConfirmingPayment && (

                    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

                        <div className="bg-white p-10 rounded-2xl text-center">

                            <div className="text-center">

                                <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>

                                <h2 className="text-xl font-black mb-2">
                                    Confirming Payment
                                </h2>

                                <p className="text-gray-500">
                                    This may take a few seconds
                                </p>

                            </div>

                        </div>

                    </div>

                )
            }
            {
                showPaymentSuccess && (

                    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

                        <div className="bg-white p-10 rounded-2xl text-center">

                            <h2 className="text-2xl font-bold text-green-600 mb-4">
                                Payment Successful
                            </h2>

                            <p className="text-gray-500 mb-6">
                                Your ride has been confirmed.
                            </p>

                            <button
                                onClick={() => {
                                    setShowPaymentSuccess(false);
                                }}
                                className="px-6 py-3 bg-green-600 text-white rounded-xl font-bold"
                            >
                                OK
                            </button>

                        </div>

                    </div>

                )
            }
            {showBookingCancelled && (

                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

                    <div className="bg-white p-10 rounded-2xl text-center">

                        <h2 className="text-2xl font-bold text-red-600 mb-4">
                            Booking Cancelled
                        </h2>

                        <p className="text-gray-500 mb-6">
                            Your ride has been cancelled successfully.
                        </p>

                        <button
                            onClick={() => setShowBookingCancelled(false)}
                            className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold"
                        >
                            OK
                        </button>

                    </div>

                </div>

            )}
            {
                showPaymentPopup && (
                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

                        <div className="bg-white p-8 rounded-2xl shadow-2xl w-[400px] text-center">

                            <h2 className="text-xl font-bold mb-4">Payment</h2>

                            <p className="text-gray-500 mb-2">Total Amount</p>

                            <p className="text-3xl font-bold text-green-600 mb-6">
                                ₹{paymentAmount}
                            </p>

                            <p className="text-sm text-gray-400 mb-6">
                                You will be redirected to secure payment gateway
                            </p>

                            <div className="flex gap-4">

                                <button
                                    onClick={() => setShowPaymentPopup(false)}
                                    className="flex-1 py-3 bg-gray-200 rounded-xl font-bold"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={() => {
                                        setShowPaymentPopup(false);
                                        setShowPaymentOptions(true);
                                    }}
                                    className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold"
                                >
                                    Pay ₹{paymentAmount}
                                </button>

                            </div>

                        </div>
                    </div>
                )
            }

        </div >
    );
};

export default PassengerBookings;