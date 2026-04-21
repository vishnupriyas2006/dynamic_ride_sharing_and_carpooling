import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import Register from "./RegistrationForm";
import About from "./About";


import AdminDashboard from "./AdminDashboard";
import DriverDashboard from "./DriverDashboard";
import PassengerDashboard from "./PassengerDashboard";

import { RideProvider } from "./RideContext";

import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});


function App() {
    return (
        <RideProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/admin/*" element={<AdminDashboard />} />
                    <Route path="/driver/*" element={<DriverDashboard />} />
                    <Route path="/passenger/*" element={<PassengerDashboard />} />
                </Routes>
            </Router>
        </RideProvider>
    );
}

export default App;
