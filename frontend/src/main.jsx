import './index.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, OwnerRoute } from './hooks/ProtectedRoute'
import Navbar from './components/Navbar'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Browse from './pages/Browse'
import AddBike from './pages/AddBike'
import Dashboard from './pages/Dashboard'
import EditProfile from './pages/EditProfile'
import ShopBikes from './pages/ShopBikes'
import BikeDetailSale from './pages/BikeDetailSale'
import SellBike from './pages/SellBike'
import MySales from './pages/MySales'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/browse"
            element={
              <ProtectedRoute>
                <Browse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-bike"
            element={
              <OwnerRoute>
                <AddBike />
              </OwnerRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-profile"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shop-bikes"
            element={
              <ProtectedRoute>
                <ShopBikes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bike-detail/:id"
            element={
              <ProtectedRoute>
                <BikeDetailSale />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sell-bike"
            element={
              <ProtectedRoute>
                <SellBike />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-sales"
            element={
              <ProtectedRoute>
                <MySales />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </Router>
  </React.StrictMode>
)
