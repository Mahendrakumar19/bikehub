import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-shadow.png',
});

export default function MapView({ bikes, onBikeClick }) {
  const [mapKey, setMapKey] = useState(0);
  const [mapCenter, setMapCenter] = useState([17.4602, 78.4740]); // UoH coordinates

  // University of Hyderabad coordinates
  const defaultCenter = [17.4602, 78.4740];

  useEffect(() => {
    // Trigger map re-render when bikes change
    setMapKey(prev => prev + 1);
    
    // Calculate center based on bikes with valid coordinates
    if (bikes && bikes.length > 0) {
      const bikesWithCoords = bikes.filter(
        bike => bike.latitude && bike.longitude && 
                !isNaN(parseFloat(bike.latitude)) && 
                !isNaN(parseFloat(bike.longitude))
      );
      
      if (bikesWithCoords.length > 0) {
        // Calculate average center of all bikes
        const avgLat = bikesWithCoords.reduce((sum, bike) => sum + parseFloat(bike.latitude), 0) / bikesWithCoords.length;
        const avgLng = bikesWithCoords.reduce((sum, bike) => sum + parseFloat(bike.longitude), 0) / bikesWithCoords.length;
        setMapCenter([avgLat, avgLng]);
      } else {
        setMapCenter(defaultCenter);
      }
    } else {
      setMapCenter(defaultCenter);
    }
  }, [bikes]);

  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-lg">
      <MapContainer
        key={mapKey}
        center={mapCenter}
        zoom={15}
        style={{ width: '100%', height: '100%' }}
      >
        {/* OpenStreetMap tile layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Bike markers */}
        {bikes &&
          bikes.map((bike) => {
            // Only show marker if coordinates exist and are valid
            if (!bike.latitude || !bike.longitude || 
                isNaN(parseFloat(bike.latitude)) || 
                isNaN(parseFloat(bike.longitude))) {
              return null;
            }
            
            return (
              <Marker
                key={bike.id}
                position={[parseFloat(bike.latitude), parseFloat(bike.longitude)]}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-lg">{bike.bike_name}</h3>
                    <p className="text-gray-600 text-sm">{bike.bike_model}</p>
                    <p className="text-blue-600 font-semibold">₹{bike.price_per_hour}/hr</p>
                    <p className="text-sm mt-2">{bike.location}</p>
                    <button
                      onClick={() => onBikeClick(bike.id)}
                      className="mt-2 w-full bg-blue-600 text-white py-1 rounded hover:bg-blue-700 text-sm font-semibold"
                    >
                      Book Now
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
}
