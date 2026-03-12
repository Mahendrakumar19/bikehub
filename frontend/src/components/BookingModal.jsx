import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function BookingModal({ bikeId, onClose }) {
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (bikeId) {
      fetchBike();
    }
  }, [bikeId]);

  const fetchBike = async () => {
    try {
      const response = await api.get(`/bikes/${bikeId}`);
      setBike(response.data);
    } catch (err) {
      setError('Failed to load bike details');
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (!startTime || !endTime) {
      setError('Please select start and end times');
      setLoading(false);
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      setError('End time must be after start time');
      setLoading(false);
      return;
    }

    try {
      await api.post('/bookings', {
        bikeId,
        startTime,
        endTime
      });
      alert('Booking confirmed! Check your dashboard.');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!bike) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Book {bike.bike_name}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
            ×
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleBooking}>
          {/* Start Time */}
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Start Time
            </label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            />
          </div>

          {/* End Time */}
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              End Time
            </label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            />
          </div>

          {/* Price Calculation */}
          {startTime && endTime && new Date(endTime) > new Date(startTime) && (
            <div className="bg-gray-100 p-3 rounded mb-4">
              <p className="text-gray-700">
                Duration: {Math.ceil((new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60))} hours
              </p>
              <p className="font-bold text-lg">
                Total: ₹{Math.ceil((new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60)) * bike.price_per_hour}
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-semibold disabled:opacity-50"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
