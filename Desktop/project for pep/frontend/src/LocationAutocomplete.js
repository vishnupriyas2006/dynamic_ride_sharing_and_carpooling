import React, { useState, useEffect, useRef } from "react";

const LocationAutocomplete = ({
    value,
    onChange,
    onSelect,
    placeholder = "Enter location",
    label,
}) => {
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef(null);

    // 🔹 Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // 🔹 Debounced API call
    useEffect(() => {
        console.log(`[Autocomplete] Input changed: "${value}"`);

        const delayDebounce = setTimeout(() => {
            if (value && value.length >= 3 && !value.includes(",")) {
                fetchSuggestions(value);
            } else {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [value]);

    const fetchSuggestions = async (query) => {
        console.log(`[Autocomplete] Fetching for: "${query}"`);

        try {
            setLoading(true);

            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                    query
                )}&limit=5`,
                {
                    headers: {
                        "Accept-Language": "en",
                        "User-Agent": "RideShare-App-Development",
                    },
                }
            );

            const data = await response.json();
            console.log(`[Autocomplete] Found ${data.length} results`);

            setSuggestions(data);
            setShowSuggestions(true);
        } catch (error) {
            console.error("[Autocomplete] Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (place) => {
        console.log(`[Autocomplete] Selected: ${place.display_name}`);

        const selectedLocation = {
            name: place.display_name,
            lat: parseFloat(place.lat),
            lng: parseFloat(place.lon),
        };

        // Notify parent
        onSelect(selectedLocation);
        setShowSuggestions(false);
    };

    return (
        <div className="relative w-full" ref={wrapperRef}>
            {label && (
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest pl-1 mb-1">
                    {label}
                </label>
            )}

            <div className="relative">
                <input
                    type="text"
                    value={value}
                    onChange={(e) => {
                        console.log(
                            `[Autocomplete] Parent onChange firing: ${e.target.value}`
                        );
                        onChange(e.target.value);
                    }}
                    placeholder={placeholder}
                    className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-gray-700"
                />

                {loading && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute z-[9999] bg-white border border-gray-100 w-full mt-2 rounded-2xl shadow-2xl max-h-60 overflow-y-auto overflow-x-hidden animate-fadeIn">
                    {suggestions.map((place, index) => (
                        <li
                            key={index}
                            className="p-4 hover:bg-gray-50 cursor-pointer text-sm border-b border-gray-50 last:border-none flex flex-col gap-1 transition-colors"
                            onClick={() => handleSelect(place)}
                        >
                            <span className="font-bold text-gray-800 line-clamp-1">
                                {place.display_name.split(",")[0]}
                            </span>
                            <span className="text-xs text-gray-500 line-clamp-1">
                                {place.display_name
                                    .split(",")
                                    .slice(1)
                                    .join(",")
                                    .trim()}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default LocationAutocomplete;
