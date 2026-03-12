import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import MapView from '../components/MapView';
import BikeCard from '../components/BikeCard';
import BookingModal from '../components/BookingModal';
import api from '../services/api';

export default function Browse() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBikeId, setSelectedBikeId] = useState(null);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: ''
  });
  const [showBooking, setShowBooking] = useState(false);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      fetchBikes();
    }
  }, [user, navigate]);

  const fetchBikes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.location) params.append('location', filters.location);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

      const response = await api.get(`/bikes?${params.toString()}`);
      setBikes(response.data.bikes);
    } catch (error) {
      console.error('Error fetching bikes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    fetchBikes();
  };

  const handleBookBike = (bikeId) => {
    setSelectedBikeId(bikeId);
    setShowBooking(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Available Bikes</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Map and Filters */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            {/* Map */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden h-64">
              <MapView
                bikes={bikes}
                onBikeClick={handleBookBike}
              />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow-lg p-4">
              <h3 className="text-lg font-bold mb-4 text-gray-900">Filters</h3>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g., Campus, Hostel"
                  value={filters.location}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">
                  Min Price (₹/hr)
                </label>
                <input
                  type="number"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">
                  Max Price (₹/hr)
                </label>
                <input
                  type="number"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>

              <button
                onClick={handleApplyFilters}
                className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700"
              >
                Apply Filters
              </button>
            </div>
          </div>

          {/* Main Content - Bikes Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">Loading bikes...</p>
              </div>
            ) : bikes.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <p className="text-gray-600 text-lg">No bikes available matching your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {bikes.map(bike => (
                  <BikeCard
                    key={bike.id}
                    bike={bike}
                    onBook={handleBookBike}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && selectedBikeId && (
        <BookingModal
          bikeId={selectedBikeId}
          onClose={() => setShowBooking(false)}
        />
      )}
    </div>
  );
}
