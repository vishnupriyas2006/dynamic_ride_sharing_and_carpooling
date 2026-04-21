import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Polyline } from 'react-leaflet';
import { useEffect, useState, memo } from 'react';
import L from 'leaflet';

// Fix Leaflet Default Icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper to determine if a position object is valid for Leaflet
const isValidCoord = (pos) => {
    return pos &&
        typeof pos.lat === 'number' &&
        typeof pos.lng === 'number' &&
        !isNaN(pos.lat) &&
        !isNaN(pos.lng);
};

function HaversineDistance(pos1, pos2) {
    if (!isValidCoord(pos1) || !isValidCoord(pos2)) return 0;
    const R = 6371; // Radius of the Earth in km
    const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
    const dLon = (pos2.lng - pos1.lng) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(pos1.lat * Math.PI / 180) * Math.cos(pos2.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// 🎯 Safe View Controller to prevent _leaflet_pos error
const ChangeView = ({ pickupPosition, dropPosition }) => {
    const map = useMap();

    useEffect(() => {
        if (!map) return;

        // 🛡️ Strict validation before any map movement
        if (
            pickupPosition &&
            dropPosition &&
            typeof pickupPosition.lat === "number" &&
            typeof pickupPosition.lng === "number" &&
            typeof dropPosition.lat === "number" &&
            typeof dropPosition.lng === "number"
        ) {
            try {
                // Use animate: false to prevent transition conflicts
                map.fitBounds([
                    [pickupPosition.lat, pickupPosition.lng],
                    [dropPosition.lat, dropPosition.lng]
                ], { padding: [50, 50], animate: false });
            } catch (err) {
                console.warn("Map fitBounds prevented crash:", err.message);
            }
        } else if (isValidCoord(pickupPosition)) {
            map.setView([pickupPosition.lat, pickupPosition.lng], 13, { animate: false });
        } else if (isValidCoord(dropPosition)) {
            map.setView([dropPosition.lat, dropPosition.lng], 13, { animate: false });
        }
    }, [pickupPosition, dropPosition, map]);

    return null;
};

const MapEvents = ({ pickupPos, setPickupPos, dropPos, setDropPos, onLocationSelect, onDistanceCalculate, onLocationsSelected }) => {
    const reverseGeocode = async (lat, lon) => {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
            const data = await response.json();
            return data.display_name || "Selected Location";
        } catch (error) {
            console.error("Reverse geocoding error:", error);
            return "Selected Location";
        }
    };

    useMapEvents({
        async click(e) {
            const { lat, lng } = e.latlng;
            const newPos = { lat, lng };

            if (!isValidCoord(pickupPos) || (isValidCoord(pickupPos) && isValidCoord(dropPos))) {
                setPickupPos(newPos);
                setDropPos(null);
                if (onLocationSelect) onLocationSelect({ ...newPos, type: 'pickup' });
            } else {
                setDropPos(newPos);
                const distance = HaversineDistance(pickupPos, newPos);
                if (onDistanceCalculate) onDistanceCalculate(distance.toFixed(2));
                if (onLocationSelect) onLocationSelect({ ...newPos, type: 'drop' });

                if (onLocationsSelected) {
                    const pickupName = await reverseGeocode(pickupPos.lat, pickupPos.lng);
                    const dropName = await reverseGeocode(lat, lng);
                    onLocationsSelected(
                        { coords: pickupPos, displayName: pickupName },
                        { coords: newPos, displayName: dropName }
                    );
                }
            }
        },
    });
    return null;
};

const MapComponent = ({ pickupPosition, dropPosition, onLocationSelect, onDistanceCalculate, onLocationsSelected }) => {
    const defaultPosition = [20.5937, 78.9629]; // Center of India
    const [pickupPos, setPickupPos] = useState(null);
    const [dropPos, setDropPos] = useState(null);

    // Sync external props to local state ONLY if valid
    useEffect(() => {
        if (isValidCoord(pickupPosition)) {
            setPickupPos(pickupPosition);
        } else {
            setPickupPos(null);
        }
    }, [pickupPosition]);

    useEffect(() => {
        if (isValidCoord(dropPosition)) {
            setDropPos(dropPosition);
        } else {
            setDropPos(null);
        }
    }, [dropPosition]);

    return (
        <div className="w-full rounded-2xl overflow-hidden shadow-inner border border-gray-100 bg-gray-50" style={{ height: "400px" }}>
            <MapContainer
                center={defaultPosition}
                zoom={5}
                style={{ height: "100%", width: "100%" }}
                zoomControl={true}
                scrollWheelZoom={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapEvents
                    pickupPos={pickupPos} setPickupPos={setPickupPos}
                    dropPos={dropPos} setDropPos={setDropPos}
                    onLocationSelect={onLocationSelect}
                    onDistanceCalculate={onDistanceCalculate}
                    onLocationsSelected={onLocationsSelected}
                />

                <ChangeView pickupPosition={pickupPos} dropPosition={dropPos} />

                {/* 🛡️ Conditional rendering with validation */}
                {isValidCoord(pickupPos) && (
                    <Marker position={[pickupPos.lat, pickupPos.lng]}>
                        <Popup>Pickup Location</Popup>
                    </Marker>
                )}

                {isValidCoord(dropPos) && (
                    <Marker position={[dropPos.lat, dropPos.lng]}>
                        <Popup>Drop Location</Popup>
                    </Marker>
                )}

                {isValidCoord(pickupPos) && isValidCoord(dropPos) && (
                    <Polyline
                        positions={[
                            [pickupPos.lat, pickupPos.lng],
                            [dropPos.lat, dropPos.lng]
                        ]}
                        color="#3b82f6"
                        weight={5}
                        dashArray="10, 15"
                        lineCap="round"
                    />
                )}
            </MapContainer>
        </div>
    );
};

export default memo(MapComponent);
