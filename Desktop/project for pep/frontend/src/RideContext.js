import React, { createContext, useState, useEffect } from 'react';

export const RideContext = createContext();

export const RideProvider = ({ children }) => {
    const [rides, setRides] = useState([]);

    // Initialize rides from localStorage on mount
    useEffect(() => {
        const storedRides = JSON.parse(localStorage.getItem('driverRides') || '[]');
        const mappedRides = storedRides.map(ride => ({
            ...ride,
            pickupPoints: ride.pickupPoints || [ride.pickup1, ride.pickup2, ride.pickup3, ride.pickup4].filter(Boolean),
            dropPoints: ride.dropPoints || [ride.drop1, ride.drop2, ride.drop3, ride.drop4].filter(Boolean),
            basePrice: parseFloat(ride.price) || 0,
            availableSeats: ride.availableSeats !== undefined ? parseInt(ride.availableSeats) : (parseInt(ride.seats) || 0),
            driverName: ride.driverName || 'Verified Captain'
        }));
        setRides(mappedRides);
    }, []);

    // Sync rides to localStorage whenever they change
    useEffect(() => {
        if (rides.length > 0) {
            localStorage.setItem('driverRides', JSON.stringify(rides));
        }
    }, [rides]);

    return (
        <RideContext.Provider value={{ rides, setRides }}>
            {children}
        </RideContext.Provider>
    );
};
