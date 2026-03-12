import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function EditProfile() {
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setFullName(user.fullName || '');
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!fullName.trim()) {
      setError('Full name cannot be empty');
      setLoading(false);
      return;
    }

    try {
      const response = await api.put('/users/profile', { fullName });
      
      // Update auth context with new user data
      const updatedUser = {
        ...user,
        fullName: response.data.user.full_name
      };
      login(localStorage.getItem('jwt_token'), updatedUser);
      
      setSuccess('Profile updated successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-900">Edit Profile</h1>
        <p className="text-center text-gray-600 mb-6">Update your profile information</p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4">
            {success}
          </div>
        )}

        <div className="mb-6 p-4 bg-gray-50 rounded">
          <p className="text-sm text-gray-600">Email</p>
          <p className="font-semibold text-gray-900">{user?.email}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-50 mb-3"
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>

          {/* Cancel Button */}
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-full bg-gray-400 text-white py-2 rounded font-bold hover:bg-gray-500"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}
