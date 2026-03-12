import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function BikeDetailSale() {
  const { id } = useParams();
  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBikeDetails();
  }, [id]);

  const fetchBikeDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/bikes-for-sale/${id}`);
      setBike(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bike details');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!window.confirm('Are you sure you want to purchase this bike?')) {
      return;
    }

    setPurchasing(true);
    try {
      const response = await api.post(`/bikes-for-sale/${id}/buy`);
      alert(`✅ ${response.data.message}\nPurchase ID: ${response.data.purchase.purchaseId}`);
      navigate('/my-sales');
    } catch (err) {
      setError(err.response?.data?.error || 'Purchase failed');
    } finally {
      setPurchasing(false);
    }
  };

  const contactSeller = () => {
    const message = `Hi ${bike.seller_name}, I'm interested in your ${bike.bike_name}. Can we discuss?`;
    window.location.href = `mailto:${bike.seller_email}?subject=About your ${bike.bike_name}&body=${encodeURIComponent(message)}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading bike details...</p>
      </div>
    );
  }

  if (!bike) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
          <p className="text-red-600 text-lg mb-4">{error || 'Bike not found'}</p>
          <button
            onClick={() => navigate('/shop-bikes')}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-bold"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  const isSeller = user?.id === bike.seller_id;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate('/shop-bikes')}
          className="text-blue-600 font-bold mb-6 hover:underline"
        >
          ← Back to Shop
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Images */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
              {bike.image_urls ? (
                <div className="bg-gray-300 h-96 flex items-center justify-center">
                  <img
                    src={bike.image_urls.split(',')[0]}
                    alt={bike.bike_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="bg-gray-300 h-96 flex items-center justify-center">
                  <span className="text-gray-600 text-3xl">🚲</span>
                </div>
              )}
            </div>

            {/* More images */}
            {bike.image_urls && bike.image_urls.split(',').length > 1 && (
              <div className="flex gap-2 mb-6">
                {bike.image_urls.split(',').map((url, idx) => (
                  <div
                    key={idx}
                    className="w-20 h-20 bg-gray-300 rounded hover:opacity-75 cursor-pointer"
                  >
                    <img src={url} alt={`${bike.bike_name}-${idx}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Description</h3>
              <p className="text-gray-700 mb-4">
                {bike.description || 'No description provided'}
              </p>

              {bike.features && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">Features:</h4>
                  <p className="text-gray-700">{bike.features}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Details & Purchase */}
          <div className="lg:col-span-1">
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              {/* Bike Name & Price */}
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{bike.bike_name}</h1>
              <p className="text-gray-600 mb-4">{bike.bike_make} {bike.bike_model}</p>

              <div className="mb-6 pb-6 border-b">
                <p className="text-4xl font-bold text-blue-600">₹{bike.price.toLocaleString()}</p>
              </div>

              {/* Specs */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Condition:</span>
                  <span className={`font-bold px-3 py-1 rounded text-sm ${
                    bike.condition === 'like_new' ? 'bg-green-100 text-green-800' :
                    bike.condition === 'excellent' ? 'bg-blue-100 text-blue-800' :
                    bike.condition === 'good' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {bike.condition}
                  </span>
                </div>

                {bike.year_purchased && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Year Purchased:</span>
                    <span className="font-bold">{bike.year_purchased}</span>
                  </div>
                )}

                {bike.mileage_km > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mileage:</span>
                    <span className="font-bold">{bike.mileage_km}km</span>
                  </div>
                )}

                {bike.warranty_info && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Warranty:</span>
                    <span className="font-bold">{bike.warranty_info}</span>
                  </div>
                )}

                {bike.location && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-bold">{bike.location}</span>
                  </div>
                )}
              </div>

              {/* Seller Info */}
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h4 className="font-bold text-gray-900 mb-2">Seller</h4>
                <p className="text-gray-700 font-semibold">{bike.seller_name}</p>
                <p className="text-gray-600 text-sm">{bike.seller_email}</p>
                {bike.seller_phone && (
                  <p className="text-gray-600 text-sm">{bike.seller_phone}</p>
                )}
              </div>

              {/* Action Buttons */}
              {isSeller ? (
                <div className="bg-yellow-50 p-4 rounded-lg border-2 border-yellow-300 text-center">
                  <p className="text-yellow-800 font-semibold">This is your listing</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={handlePurchase}
                    disabled={purchasing}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold disabled:opacity-50"
                  >
                    {purchasing ? 'Processing...' : '🛍️ Buy Now'}
                  </button>
                  <button
                    onClick={contactSeller}
                    className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-bold"
                  >
                    ✉️ Contact Seller
                  </button>
                </div>
              )}

              <button
                onClick={() => navigate('/shop-bikes')}
                className="w-full mt-3 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 font-bold"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
