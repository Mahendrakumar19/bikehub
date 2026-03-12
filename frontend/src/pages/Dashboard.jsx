import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('bookings');
  const [myBookings, setMyBookings] = useState([]);
  const [myBikes, setMyBikes] = useState([]);
  const [earnings, setEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch user bookings
      const bookingsResponse = await api.get('/bookings/user/bookings');
      setMyBookings(bookingsResponse.data);

      // If bike owner, fetch bikes and earnings
      if (user?.role === 'bike_owner') {
        const bikesResponse = await api.get(`/bikes/owner/${user.userId}`);
        setMyBikes(bikesResponse.data);

        const earningsResponse = await api.get('/users/earnings');
        setEarnings(earningsResponse.data.totalEarnings);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api.put(`/bookings/${bookingId}/cancel`);
        fetchDashboardData();
        alert('Booking cancelled successfully');
      } catch (error) {
        alert('Failed to cancel booking');
      }
    }
  };

  const handleDeleteBike = async (bikeId) => {
    if (window.confirm('Are you sure you want to delete this bike?')) {
      try {
        await api.delete(`/bikes/${bikeId}`);
        fetchDashboardData();
        alert('Bike deleted successfully');
      } catch (error) {
        alert('Failed to delete bike');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-600 text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <div className="flex gap-4">
            <Link
              to="/edit-profile"
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-bold"
            >
              ✎ Edit Profile
            </Link>
            {user?.role === 'bike_owner' && (
              <Link
                to="/add-bike"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-bold"
              >
                + Add Bike
              </Link>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-gray-600 font-semibold mb-2">My Bookings</h3>
            <p className="text-3xl font-bold text-blue-600">
              {myBookings.filter(b => b.status === 'confirmed').length}
            </p>
          </div>

          {user?.role === 'bike_owner' && (
            <>
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-gray-600 font-semibold mb-2">My Bikes</h3>
                <p className="text-3xl font-bold text-green-600">{myBikes.length}</p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-gray-600 font-semibold mb-2">Total Earnings</h3>
                <p className="text-3xl font-bold text-purple-600">₹{earnings}</p>
              </div>
            </>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="border-b flex">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex-1 py-4 font-semibold text-center ${
                activeTab === 'bookings'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600'
              }`}
            >
              My Bookings ({myBookings.length})
            </button>

            {user?.role === 'bike_owner' && (
              <button
                onClick={() => setActiveTab('bikes')}
                className={`flex-1 py-4 font-semibold text-center border-l ${
                  activeTab === 'bikes'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600'
                }`}
              >
                My Bikes ({myBikes.length})
              </button>
            )}
          </div>

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="p-6">
              {myBookings.length === 0 ? (
                <p className="text-gray-600 text-center py-8">
                  No bookings yet.{' '}
                  <Link to="/browse" className="text-blue-600 font-bold">
                    Browse bikes
                  </Link>
                </p>
              ) : (
                <div className="space-y-4">
                  {myBookings.map(booking => (
                    <div
                      key={booking.id}
                      className="border border-gray-300 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-bold text-lg">{booking.bike_name}</h3>
                        <p className="text-gray-600">
                          {new Date(booking.start_time).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}{' '}
                          -{' '}
                          {new Date(booking.end_time).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        <p className="text-blue-600 font-bold">₹{booking.total_price}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full font-semibold ${
                          booking.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : booking.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {booking.status}
                        </span>
                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-semibold"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bikes Tab */}
          {activeTab === 'bikes' && user?.role === 'bike_owner' && (
            <div className="p-6">
              {myBikes.length === 0 ? (
                <p className="text-gray-600 text-center py-8">
                  No bikes listed yet.{' '}
                  <Link to="/add-bike" className="text-blue-600 font-bold">
                    Add your first bike
                  </Link>
                </p>
              ) : (
                <div className="space-y-4">
                  {myBikes.map(bike => (
                    <div
                      key={bike.id}
                      className="border border-gray-300 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-bold text-lg">{bike.bike_name}</h3>
                        <p className="text-gray-600">{bike.bike_model}</p>
                        <p className="text-blue-600 font-bold">₹{bike.price_per_hour}/hour</p>
                        <p className="text-sm text-gray-500">
                          📍 {bike.location}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full font-semibold ${
                          bike.status === 'available'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {bike.status}
                        </span>
                        <button
                          onClick={() => handleDeleteBike(bike.id)}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
