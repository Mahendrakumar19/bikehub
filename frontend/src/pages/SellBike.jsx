import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function SellBike() {
  const [formData, setFormData] = useState({
    bikeName: '',
    bikeMake: '',
    bikeModel: '',
    yearPurchased: new Date().getFullYear(),
    mileageKm: '',
    condition: 'good',
    description: '',
    features: '',
    warrantyInfo: '',
    price: '',
    imageUrls: '',
    location: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.bikeName || !formData.price) {
      setError('Bike name and price are required');
      setLoading(false);
      return;
    }

    if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
      setError('Price must be a positive number');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/bikes-for-sale', {
        bikeName: formData.bikeName,
        bikeMake: formData.bikeMake || null,
        bikeModel: formData.bikeModel || null,
        yearPurchased: formData.yearPurchased ? parseInt(formData.yearPurchased) : null,
        mileageKm: formData.mileageKm ? parseInt(formData.mileageKm) : 0,
        condition: formData.condition,
        description: formData.description || null,
        features: formData.features || null,
        warrantyInfo: formData.warrantyInfo || null,
        price: parseFloat(formData.price),
        imageUrls: formData.imageUrls || null,
        location: formData.location || null
      });

      setSuccess('✅ Bike listed for sale successfully!');
      setTimeout(() => {
        navigate('/my-sales');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to list bike');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🚲 Sell Your Bike</h1>
        <p className="text-gray-600 mb-6">Fill in the details and list your bike for sale</p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Bike Name */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">
                Bike Name* (e.g., Mountain Bike, Road Bike)
              </label>
              <input
                type="text"
                name="bikeName"
                placeholder="Enter bike name"
                value={formData.bikeName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Make & Model */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Brand/Make (e.g., Trek, Specialized)
              </label>
              <input
                type="text"
                name="bikeMake"
                placeholder="Bike brand"
                value={formData.bikeMake}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Model
              </label>
              <input
                type="text"
                name="bikeModel"
                placeholder="Bike model"
                value={formData.bikeModel}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Year & Mileage */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Year Purchased
              </label>
              <input
                type="number"
                name="yearPurchased"
                min="1990"
                max={new Date().getFullYear()}
                value={formData.yearPurchased}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Mileage (km)
              </label>
              <input
                type="number"
                name="mileageKm"
                placeholder="0"
                min="0"
                value={formData.mileageKm}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Condition */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Condition
              </label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              >
                <option value="like_new">Like New</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Price (₹)*
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                name="price"
                placeholder="5000"
                value={formData.price}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            {/* Location */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">
                Location (where buyers can pick it up)
              </label>
              <input
                type="text"
                name="location"
                placeholder="e.g., UoH Campus, Hostel A"
                value={formData.location}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Warranty */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">
                Warranty Info
              </label>
              <input
                type="text"
                name="warrantyInfo"
                placeholder="e.g., No warranty, 1 year from manufacturer"
                value={formData.warrantyInfo}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">
                Description
              </label>
              <textarea
                name="description"
                placeholder="Describe the condition, any damage, repairs, etc."
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Features */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">
                Features (gear, suspension, brakes, etc.)
              </label>
              <textarea
                name="features"
                placeholder="List bike features and components"
                value={formData.features}
                onChange={handleChange}
                rows="3"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Image URLs */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">
                Image URLs (comma-separated)
              </label>
              <input
                type="text"
                name="imageUrls"
                placeholder="https://example.com/bike1.jpg, https://example.com/bike2.jpg"
                value={formData.imageUrls}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              />
              <p className="text-xs text-gray-500 mt-1">Enter image URLs separated by commas</p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold disabled:opacity-50"
            >
              {loading ? 'Listing...' : '📤 List for Sale'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop-bikes')}
              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
