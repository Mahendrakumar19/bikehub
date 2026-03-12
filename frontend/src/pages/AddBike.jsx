import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function AddBike() {
  const [formData, setFormData] = useState({
    bikeName: '',
    bikeModel: '',
    pricePerHour: '',
    location: '',
    latitude: '',
    longitude: '',
    description: '',
    imageUrl: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role !== 'bike_owner') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString()
        }));
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.bikeName || !formData.bikeModel || !formData.pricePerHour || 
        !formData.location || !formData.latitude || !formData.longitude) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      await api.post('/bikes', {
        bikeName: formData.bikeName,
        bikeModel: formData.bikeModel,
        pricePerHour: parseFloat(formData.pricePerHour),
        location: formData.location,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        imageUrl: formData.imageUrl
      });

      alert('Bike added successfully!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add bike');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">List a New Bike</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bike Name */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Bike Name*
              </label>
              <input
                type="text"
                name="bikeName"
                placeholder="Mountain Bike"
                value={formData.bikeName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Bike Model */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Bike Model*
              </label>
              <input
                type="text"
                name="bikeModel"
                placeholder="Trek X-Caliber"
                value={formData.bikeModel}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Price Per Hour */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Price per Hour (₹)*
              </label>
              <input
                type="number"
                name="pricePerHour"
                placeholder="50"
                value={formData.pricePerHour}
                onChange={handleChange}
                min="1"
                step="0.01"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Location*
              </label>
              <input
                type="text"
                name="location"
                placeholder="UoH Campus, Hostel A"
                value={formData.location}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Latitude */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Latitude*
              </label>
              <input
                type="number"
                name="latitude"
                placeholder="17.4602"
                value={formData.latitude}
                onChange={handleChange}
                step="0.0001"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Longitude */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Longitude*
              </label>
              <input
                type="number"
                name="longitude"
                placeholder="78.4740"
                value={formData.longitude}
                onChange={handleChange}
                step="0.0001"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>
          </div>

          {/* Get Current Location Button */}
          <button
            type="button"
            onClick={handleCurrentLocation}
            className="mt-4 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            📍 Use Current Location
          </button>

          {/* Image URL */}
          <div className="mt-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Image URL
            </label>
            <input
              type="url"
              name="imageUrl"
              placeholder="https://example.com/bike.jpg"
              value={formData.imageUrl}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Description */}
          <div className="mt-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Description
            </label>
            <textarea
              name="description"
              placeholder="Describe your bike and any special features..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded font-bold hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Adding Bike...' : 'Add Bike'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
