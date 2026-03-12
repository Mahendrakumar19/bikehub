import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Home() {
  const { user } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 text-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black mb-4">BikeHub</h1>
          <p className="text-xl mb-2">Share. Rent. Explore.</p>
          <p className="text-lg opacity-90">
            Peer-to-peer bike rental marketplace for UoH students
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
          {user ? (
            <>
              <Link
                to="/browse"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                Browse Bikes
              </Link>
              {user.role === 'bike_owner' && (
                <Link
                  to="/add-bike"
                  className="bg-yellow-400 text-blue-900 px-8 py-3 rounded-lg font-bold hover:bg-yellow-500 transition"
                >
                  List Your Bike
                </Link>
              )}
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-blue-600 transition"
              >
                Login
              </Link>
            </>
          )}
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-12">
          <div className="bg-white bg-opacity-10 p-6 rounded-lg backdrop-blur-sm">
            <div className="text-4xl mb-3">🚲</div>
            <h3 className="text-xl font-bold mb-2">Easy Listings</h3>
            <p>Add your bikes in minutes and start earning</p>
          </div>

          <div className="bg-white bg-opacity-10 p-6 rounded-lg backdrop-blur-sm">
            <div className="text-4xl mb-3">🗺️</div>
            <h3 className="text-xl font-bold mb-2">Find Nearby</h3>
            <p>Discover available bikes near your location on live map</p>
          </div>

          <div className="bg-white bg-opacity-10 p-6 rounded-lg backdrop-blur-sm">
            <div className="text-4xl mb-3">💰</div>
            <h3 className="text-xl font-bold mb-2">Fair Pricing</h3>
            <p>Affordable hourly rates set by owners, no middleman</p>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="bg-blue-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to ride?</h2>
          <p className="mb-6 text-blue-100">
            University of Hyderabad students, join BikeHub now
          </p>
          {!user && (
            <Link
              to="/register"
              className="bg-yellow-400 text-blue-900 px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition"
            >
              Create Account
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
