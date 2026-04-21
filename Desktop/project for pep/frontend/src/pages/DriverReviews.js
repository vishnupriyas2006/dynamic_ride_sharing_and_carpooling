import React, { useEffect, useState } from "react";

const DriverReviews = () => {

const [reviews, setReviews] = useState([]);

useEffect(() => {

fetch("http://localhost:8080/api/reviews")
.then(res => res.json())
.then(data => setReviews(data));

}, []);

return (

<div className="p-8">

<h2 className="text-2xl font-bold mb-6">⭐ User Reviews</h2>

<div className="space-y-6">

{reviews.map((r, index) => (

<div key={index} className="bg-white rounded-xl p-6 shadow">

<div className="flex justify-between mb-3">

<h3 className="font-bold">{r.driverName}</h3>

<span className="text-yellow-500">
{"⭐".repeat(r.rating)}
</span>

</div>

<p className="text-gray-600 mb-2">
{r.fromCity} → {r.toCity}
</p>

<p className="text-gray-500">
{r.comment || "No comment provided"}
</p>

</div>

))}

</div>

</div>

);

};

export default DriverReviews;