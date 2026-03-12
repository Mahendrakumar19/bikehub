import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function ShopBikes() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    condition: '',
    minPrice: '',
    maxPrice: '',
    make: '',
    location: '',
    sort: 'newest'
  });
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
      if (filters.condition) params.append('condition', filters.condition);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.make) params.append('make', filters.make);
      if (filters.location) params.append('location', filters.location);
      if (filters.sort) params.append('sort', filters.sort);

      const response = await api.get(`/bikes-for-sale?${params.toString()}`);
      setBikes(response.data);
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

  const handleReset = () => {
    setFilters({
      condition: '',
      minPrice: '',
      maxPrice: '',
      make: '',
      location: '',
      sort: 'newest'
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">🛒 Shop Bikes</h1>
          <Link
            to="/sell-bike"
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-bold"
          >
            + Sell Your Bike
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              <h3 className="text-lg font-bold mb-6 text-gray-900">Filters</h3>

              <div className="space-y-4">
                {/* Condition */}
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Condition
                  </label>
                  <select
                    name="condition"
                    value={filters.condition}
                    onChange={handleFilterChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  >
                    <option value="">All Conditions</option>
                    <option value="like_new">Like New</option>
                    <option value="excellent">Excellent</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                  </select>
                </div>

                {/* Make */}
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Brand/Make
                  </label>
                  <input
                    type="text"
                    name="make"
                    placeholder="e.g., Trek, Specialized"
                    value={filters.make}
                    onChange={handleFilterChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    name="minPrice"
                    placeholder="0"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    name="maxPrice"
                    placeholder="100000"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    placeholder="e.g., Campus"
                    value={filters.location}
                    onChange={handleFilterChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Sort By
                  </label>
                  <select
                    name="sort"
                    value={filters.sort}
                    onChange={handleFilterChange}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  >
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>

                {/* Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={handleApplyFilters}
                    className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-bold"
                  >
                    Apply
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 font-bold"
                  >
                    Reset
                  </button>
                </div>

                {/* My Sales Link */}
                <div className="pt-4 border-t">
                  <Link
                    to="/my-sales"
                    className="block w-full text-center bg-purple-600 text-white py-2 rounded hover:bg-purple-700 font-bold"
                  >
                    📊 My Sales & Purchases
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bikes Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">Loading bikes...</p>
              </div>
            ) : bikes.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <p className="text-gray-600 text-lg mb-4">No bikes found matching your filters</p>
                <button
                  onClick={handleReset}
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-bold"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bikes.map(bike => (
                  <Link
                    key={bike.id}
                    to={`/bike-detail/${bike.id}`}
                    className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                  >
                    {/* Bike Image */}
                    <div className="bg-gray-300 h-48 flex items-center justify-center">
                      {bike.image_urls ? (
                        <img
                          src={bike.image_urls.split(',')[0]}
                          alt={bike.bike_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-600 text-lg">🚲 No Image</span>
                      )}
                    </div>

                    {/* Bike Info */}
                    <div className="p-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{bike.bike_name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{bike.bike_make} {bike.bike_model}</p>

                      <div className="flex justify-between items-center mb-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          bike.condition === 'like_new' ? 'bg-green-100 text-green-800' :
                          bike.condition === 'excellent' ? 'bg-blue-100 text-blue-800' :
                          bike.condition === 'good' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                          {bike.condition}
                        </span>
                        <p className="text-xl font-bold text-blue-600">₹{bike.price}</p>
                      </div>

                      {bike.mileage_km > 0 && (
                        <p className="text-sm text-gray-500 mb-2">📍 {bike.mileage_km}km</p>
                      )}

                      {bike.year_purchased && (
                        <p className="text-sm text-gray-500">Year: {bike.year_purchased}</p>
                      )}

                      <p className="text-xs text-gray-400 mt-2">
                        By: {bike.seller_name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
