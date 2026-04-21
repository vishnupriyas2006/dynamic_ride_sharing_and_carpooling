import LocationAutocomplete from "../LocationAutocomplete";

const [pickup1, setPickup1] = useState("");
const [pickup1Coords, setPickup1Coords] = useState(null);

<LocationAutocomplete
    label="Pickup Location 1"
    value={pickup1}
    onChange={setPickup1}
    onSelect={(location) => {
        setPickup1(location.name);
        setPickup1Coords({
            lat: location.lat,
            lng: location.lng,
        });
    }}
/>

