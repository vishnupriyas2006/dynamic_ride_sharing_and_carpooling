import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';

const LocationSearch = ({ onSelect }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const searchLocations = async (text) => {
        if (text.length < 3) {
            setResults([]);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&limit=5`
            );
            const data = await response.json();
            setResults(data);
            setShowDropdown(true);
        } catch (error) {
            console.error('Error fetching locations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);

        // Debounce search
        const timeoutId = setTimeout(() => {
            searchLocations(value);
        }, 500);
        return () => clearTimeout(timeoutId);
    };

    const handleSelect = (place) => {
        setQuery(place.display_name);
        setShowDropdown(false);
        if (onSelect) {
            onSelect(place);
        }
    };

    return (
        <div className="relative w-full max-w-md" ref={dropdownRef}>
            <div className="relative group">
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${loading ? 'text-blue-500' : 'text-gray-400 group-focus-within:text-blue-500'}`} />
                <input
                    type="text"
                    value={query}
                    onChange={handleInputChange}
                    placeholder="Search for a location..."
                    className="w-full pl-12 pr-10 py-4 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-gray-700 shadow-sm"
                />
                {loading && (
                    <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500 animate-spin" />
                )}
            </div>

            {showDropdown && results.length > 0 && (
                <div className="absolute z-[100] top-full mt-2 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-slideUp">
                    {results.map((place) => (
                        <button
                            key={place.place_id}
                            onClick={() => handleSelect(place)}
                            className="w-full px-6 py-4 flex items-start gap-3 hover:bg-blue-50 transition-colors text-left group"
                        >
                            <MapPin className="w-5 h-5 text-gray-400 mt-0.5 group-hover:text-blue-500 transition-colors shrink-0" />
                            <div>
                                <p className="font-bold text-gray-800 text-sm line-clamp-1">{place.display_name}</p>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{place.type}</p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LocationSearch;
