import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">🚴</span>
            </div>
            <span className="font-bold text-lg text-gray-900">BikeHub</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/browse" className="text-gray-700 hover:text-blue-600">
              🚲 Rent
            </Link>
            <Link to="/shop-bikes" className="text-gray-700 hover:text-green-600">
              🛒 Shop
            </Link>
            {user && user.role === 'bike_owner' && (
              <Link to="/add-bike" className="text-gray-700 hover:text-blue-600">
                + Add Bike
              </Link>
            )}
            {user && (
              <>
                <Link to="/dashboard" className="text-gray-700 hover:text-blue-600">
                  Dashboard
                </Link>
                <Link to="/my-sales" className="text-gray-700 hover:text-purple-600">
                  📊 Sales
                </Link>
              </>
            )}

            {user ? (
              <>
                <span className="text-gray-700">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 border-t">
            <Link to="/browse" className="block py-2 text-gray-700 hover:text-blue-600">
              🚲 Rent Bikes
            </Link>
            <Link to="/shop-bikes" className="block py-2 text-gray-700 hover:text-green-600">
              🛒 Shop Bikes
            </Link>
            {user && user.role === 'bike_owner' && (
              <Link to="/add-bike" className="block py-2 text-gray-700 hover:text-blue-600">
                + Add Bike
              </Link>
            )}
            {user && (
              <>
                <Link to="/dashboard" className="block py-2 text-gray-700 hover:text-blue-600">
                  Dashboard
                </Link>
                <Link to="/my-sales" className="block py-2 text-gray-700 hover:text-purple-600">
                  📊 Sales & Purchases
                </Link>
              </>
            )}
            {user ? (
              <button
                onClick={handleLogout}
                className="block w-full text-left py-2 text-red-600"
              >
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-gray-700">
                  Login
                </Link>
                <Link to="/register" className="block py-2 text-blue-600">
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
