import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function MySales() {
  const [activeTab, setActiveTab] = useState('purchases');
  const [listings, setListings] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [listingsRes, purchasesRes] = await Promise.all([
        api.get('/user-sales/listings'),
        api.get('/user-sales/purchases')
      ]);
      setListings(listingsRes.data);
      setPurchases(purchasesRes.data);
    } catch (error) {
      console.error('Error fetching sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveListing = async (bikeId) => {
    if (!window.confirm('Remove this listing?')) return;

    try {
      await api.delete(`/bikes-for-sale/${bikeId}`);
      setListings(listings.filter(b => b.id !== bikeId));
      alert('Listing removed successfully');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to remove listing');
    }
  };

  const getConditionColor = (condition) => {
    switch (condition) {
      case 'like_new':
        return 'bg-green-100 text-green-800';
      case 'excellent':
        return 'bg-blue-100 text-blue-800';
      case 'good':
        return 'bg-yellow-100 text-yellow-800';
      case 'fair':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">📊 Sales & Purchases</h1>
          <Link
            to="/sell-bike"
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-bold"
          >
            + Sell New Bike
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">Loading...</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
              <div className="border-b flex">
                <button
                  onClick={() => setActiveTab('purchases')}
                  className={`flex-1 py-4 font-semibold text-center transition-colors ${
                    activeTab === 'purchases'
                      ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  🛍️ My Purchases ({purchases.length})
                </button>

                <button
                  onClick={() => setActiveTab('listings')}
                  className={`flex-1 py-4 font-semibold text-center transition-colors ${
                    activeTab === 'listings'
                      ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  📤 My Listings ({listings.length})
                </button>
              </div>

              {/* Purchases Tab */}
              {activeTab === 'purchases' && (
                <div className="p-6">
                  {purchases.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-600 mb-4">You haven't purchased any bikes yet</p>
                      <Link
                        to="/shop-bikes"
                        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-bold"
                      >
                        Browse Bikes
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {purchases.map(purchase => (
                        <div
                          key={purchase.id}
                          className="border border-gray-300 rounded-lg p-6 flex items-center justify-between hover:shadow-lg transition-shadow"
                        >
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900">
                              {purchase.bike_name}
                            </h3>
                            <p className="text-gray-600 text-sm mb-2">
                              {purchase.bike_make} {purchase.bike_model}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getConditionColor(purchase.condition)}`}>
                                {purchase.condition}
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-800 px-3 py-1 rounded-full">
                                {purchase.mileage_km}km
                              </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-3">
                              <div>
                                <p className="text-gray-500">Price</p>
                                <p className="font-bold text-blue-600">₹{purchase.purchase_price}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Seller</p>
                                <p className="font-bold">{purchase.seller_name}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Date</p>
                                <p className="font-bold">
                                  {new Date(purchase.purchase_date).toLocaleDateString('en-IN')}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-500">Status</p>
                                <p className="font-bold text-green-600">
                                  {purchase.payment_status}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Listings Tab */}
              {activeTab === 'listings' && (
                <div className="p-6">
                  {listings.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-600 mb-4">You haven't listed any bikes yet</p>
                      <Link
                        to="/sell-bike"
                        className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 font-bold"
                      >
                        Sell Your Bike
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {listings.map(bike => (
                        <div
                          key={bike.id}
                          className="border border-gray-300 rounded-lg p-6 flex items-center justify-between hover:shadow-lg transition-shadow"
                        >
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900">
                              {bike.bike_name}
                            </h3>
                            <p className="text-gray-600 text-sm mb-2">
                              {bike.bike_make} {bike.bike_model}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getConditionColor(bike.condition)}`}>
                                {bike.condition}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                bike.status === 'available'
                                  ? 'bg-green-100 text-green-800'
                                  : bike.status === 'sold'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {bike.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mt-3">
                              <div>
                                <p className="text-gray-500">Price</p>
                                <p className="font-bold text-blue-600">₹{bike.price}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Mileage</p>
                                <p className="font-bold">{bike.mileage_km || 'N/A'}km</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Year</p>
                                <p className="font-bold">{bike.year_purchased || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Listed</p>
                                <p className="font-bold">
                                  {new Date(bike.created_at).toLocaleDateString('en-IN')}
                                </p>
                              </div>
                            </div>
                          </div>

                          {bike.status === 'available' && (
                            <button
                              onClick={() => handleRemoveListing(bike.id)}
                              className="ml-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-bold whitespace-nowrap"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h4 className="text-gray-600 font-semibold mb-2">Total Spent</h4>
                <p className="text-3xl font-bold text-blue-600">
                  ₹{purchases.reduce((sum, p) => sum + p.purchase_price, 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h4 className="text-gray-600 font-semibold mb-2">Bikes Purchased</h4>
                <p className="text-3xl font-bold text-green-600">{purchases.length}</p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h4 className="text-gray-600 font-semibold mb-2">Active Listings</h4>
                <p className="text-3xl font-bold text-purple-600">
                  {listings.filter(b => b.status === 'available').length}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
