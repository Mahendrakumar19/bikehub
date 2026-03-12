import React from 'react';
import { Link } from 'react-router-dom';

export default function BikeCard({ bike, onBook }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Bike Image */}
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        {bike.image_url ? (
          <img
            src={bike.image_url}
            alt={bike.bike_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
            🚲
          </div>
        )}
        <div className="absolute top-2 right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold">
          ₹{bike.price_per_hour}/hr
        </div>
      </div>

      {/* Bike Info */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-1">{bike.bike_name}</h3>
        <p className="text-sm text-gray-600 mb-2">{bike.bike_model}</p>

        {/* Location */}
        <div className="flex items-center text-gray-500 text-sm mb-3">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" />
          </svg>
          {bike.location}
        </div>

        {/* Status Badge */}
        <div className="mb-3">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
            bike.status === 'available'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {bike.status === 'available' ? '✓ Available' : '✗ Unavailable'}
          </span>
        </div>

        {/* Action Button */}
        {bike.status === 'available' ? (
          <button
            onClick={() => onBook(bike.id)}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-semibold"
          >
            Book Now
          </button>
        ) : (
          <button disabled className="w-full bg-gray-300 text-gray-500 py-2 rounded-lg cursor-not-allowed font-semibold">
            Not Available
          </button>
        )}
      </div>
    </div>
  );
}
