import React, { useState } from "react";
import Swal from "sweetalert2";

const PassengerReviews = ({ booking, onClose }) => {

    const stored = JSON.parse(localStorage.getItem("reviewBooking") || "null");
    console.log("Review booking:", stored);

    if (!stored) {
        return <p>No booking selected</p>;
    }
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");



    const submitReview = async () => {
        await fetch("http://localhost:8080/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                rating: rating,
                comment: comment,
                driverName: stored.driverName,
                fromCity: stored.fromCity,
                toCity: stored.toCity
            })
        });

        Swal.fire({
            title: "Success 🎉",
            text: "Your review has been submitted!",
            icon: "success",
            confirmButtonColor: "#2563eb",
            confirmButtonText: "OK"
        }).then(() => {
            localStorage.removeItem("reviewBooking"); // ✅ remove AFTER user clicks
            onClose(); // ✅ navigate back AFTER popup
        });
    };

    return (
        <div className="p-8 max-w-xl mx-auto">

            <h2 className="text-2xl font-bold mb-6">Rate Your Driver</h2>

            <div className="bg-white p-6 rounded-xl shadow">

                <p className="text-lg font-semibold">
                    {stored.fromCity} → {stored.toCity}
                </p>

                <p className="text-gray-500 mb-4">
                    Driver: {stored.driverName}
                </p>

                {/* Rating */}
                <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            onClick={() => setRating(star)}
                            className={`text-2xl ${star <= rating ? "text-yellow-500" : "text-gray-300"
                                }`}
                        >
                            ★
                        </button>
                    ))}
                </div>

                {/* Comment */}
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write your review..."
                    className="w-full border p-3 rounded-lg mb-4"
                />

                <button
                    onClick={submitReview}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg"
                >
                    Submit Review
                </button>

            </div>

        </div>
    );
};

export default PassengerReviews;