# BikeHub - Peer-to-Peer Campus Bike Rental Marketplace

A complete full-stack web application for University of Hyderabad students to share and rent bikes from peers. Built with modern, free technologies.

## 🚀 Features

### User Authentication
- ✅ University email only (`@uohyd.ac.in`)
- ✅ JWT-based authentication
- ✅ Bcrypt password hashing
- ✅ Two user roles: Renter & Bike Owner

### Bike Management
- ✅ Bike owners can list bikes with details
- ✅ Set hourly pricing
- ✅ Mark bike location with coordinates
- ✅ Upload bike images
- ✅ Track bike availability in real-time

### Booking System
- ✅ Browse available bikes
- ✅ Select time slot and book
- ✅ Automatic price calculation
- ✅ Cancel bookings
- ✅ Booking history

### Map & Location
- ✅ Live map using Leaflet + OpenStreetMap
- ✅ See all available bikes on map
- ✅ Click markers to book bikes
- ✅ Filter by location
- ✅ No Google Maps API required

### Real-time Updates
- ✅ Socket.IO for live notifications
- ✅ Bike availability updates across all clients
- ✅ Instant booking confirmations
- ✅ New listing notifications

### Additional Features
- ✅ Search & filter by price, location, availability
- ✅ User dashboard with bookings & earnings
- ✅ Bike owner dashboard
- ✅ Responsive design (mobile, tablet, desktop)

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite
- **React Router** v6 for routing
- **Tailwind CSS** for styling
- **Leaflet** + OpenStreetMap for maps
- **Socket.IO Client** for real-time updates
- **Axios** for API calls

### Backend
- **Node.js** + **Express.js**
- **PostgreSQL** (Supabase compatible)
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **Bcryptjs** for password hashing

### Database
- **PostgreSQL** with Supabase
- Fully normalized schema with indexes
- Support for reviews and ratings

### Deployment
- **Frontend**: Vercel (free tier)
- **Backend**: Render (free tier)
- **Database**: Supabase PostgreSQL (free tier)

## 📋 Prerequisites

- Node.js 16+ and npm
- PostgreSQL database (or Supabase account)
- Git

## 🚀 Quick Start (Local Development)

### 1. Clone and Setup

```bash
cd bike-rental-platform
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your configuration
# DATABASE_URL=postgresql://user:password@localhost/bike_rental
# JWT_SECRET=your_super_secret_key
# FRONTEND_URL=http://localhost:5173
```

### 3. Database Setup

```bash
# Log into your PostgreSQL or Supabase
# Run the schema SQL file
psql -U your_username -d bike_rental < ../database/schema.sql

# Or paste the contents of database/schema.sql in Supabase SQL editor
```

### 4. Start Backend

```bash
# Development mode with hot reload
npm run dev

# Server runs on http://localhost:5000
```

### 5. Frontend Setup (in another terminal)

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env if needed (defaults work for local dev)
# VITE_API_URL=http://localhost:5000/api
```

### 6. Start Frontend

```bash
npm run dev

# App runs on http://localhost:5173
```

## 📝 Database Schema

### Users Table
- id (Primary Key)
- email (Unique, @uohyd.ac.in only)
- password_hash (bcrypt)
- full_name
- phone
- role (renter or bike_owner)
- created_at, updated_at

### Bikes Table
- id (Primary Key)
- owner_id (Foreign Key to Users)
- bike_name, bike_model, description
- price_per_hour (decimal)
- location, latitude, longitude
- image_url
- status (available, unavailable, maintenance)
- created_at, updated_at

### Bookings Table
- id (Primary Key)
- user_id (Foreign Key)
- bike_id (Foreign Key)
- start_time, end_time
- total_price
- status (confirmed, cancelled, completed, no_show)
- created_at, updated_at

### Reviews Table
- id (Primary Key)
- bike_id (Foreign Key)
- user_id (Foreign Key)
- rating (1-5)
- review_text
- created_at

## 🔑 API Endpoints

### Authentication
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user (requires auth)
```

### Bikes
```
GET    /api/bikes            - Get all available bikes (with filters)
GET    /api/bikes/:id        - Get bike details
POST   /api/bikes            - Add new bike (owner only)
PUT    /api/bikes/:id        - Update bike (owner only)
DELETE /api/bikes/:id        - Delete bike (owner only)
GET    /api/bikes/owner/:ownerId - Get bikes by owner
```

### Bookings
```
POST   /api/bookings         - Create booking
GET    /api/bookings/user/bookings - Get user bookings
GET    /api/bookings/owner/bookings - Get owner's bookings
GET    /api/bookings/:id     - Get booking details
PUT    /api/bookings/:id/cancel - Cancel booking
PUT    /api/bookings/:id/complete - Complete booking
```

### Users
```
GET    /api/users/profile    - Get user profile
GET    /api/users/earnings   - Get owner earnings
GET    /api/users/dashboard  - Get dashboard stats
```

### Reviews
```
POST   /api/reviews          - Add review
GET    /api/reviews/bike/:bikeId - Get bike reviews
```

## 🌐 Environment Variables

### Backend (.env)

```env
# Server
NODE_ENV=development
PORT=5000

# Database (Supabase PostgreSQL)
DATABASE_URL=postgresql://user:password@db.supabase.co:5432/postgres

# JWT Secret
JWT_SECRET=your_super_secret_key_change_in_production

# Frontend CORS
FRONTEND_URL=http://localhost:5173

# Optional: Cloudinary (for image uploads)
CLOUDINARY_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

### Frontend (.env)

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api

# Socket.IO
VITE_SOCKET_URL=http://localhost:5000
```

## 🚢 Deployment

### Step 1: Deploy Backend to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com)
3. Click "New +" and select "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: bike-rental-api
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Add Environment Variables** (from .env):
     - DATABASE_URL
     - JWT_SECRET
     - FRONTEND_URL
6. Deploy

### Step 2: Setup Database on Supabase

1. Go to [supabase.com](https://supabase.com) and sign up
2. Create a new project
3. Go to SQL Editor
4. Run the SQL schema from `database/schema.sql`
5. Copy your PostgreSQL connection string to Backend's `.env`

### Step 3: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: frontend
   - **Add Environment Variables**:
     - VITE_API_URL = [your-render-backend-url]/api
     - VITE_SOCKET_URL = [your-render-backend-url]
4. Deploy

### Update Backend's CORS

Update the backend's `.env` with your Vercel frontend URL:
```env
FRONTEND_URL=https://your-app.vercel.app
```

## 📱 Usage Guide

### For Students (Renters)

1. **Register**: Create account with @uohyd.ac.in email
2. **Browse**: View available bikes on map or list
3. **Filter**: Filter by price, location, availability
4. **Book**: Select bike, choose time slot, confirm booking
5. **Dashboard**: Track your bookings

### For Bike Owners

1. **Register**: Select "Own bikes" role during registration
2. **List Bike**: Fill in bike details and location
3. **Set Price**: Set hourly rental rate
4. **Monitor**: Check bookings and earnings in dashboard
5. **Manage**: Update availability or delete bikes

## 🐛 Testing

Test with these credentials locally:

```
Email: test@uohyd.ac.in
Password: test123456
```

Or create your own accounts with @uohyd.ac.in emails.

## 📄 Project Structure

```
bike-rental-platform/
├── backend/
│   ├── server.js           # Main server file
│   ├── db.js               # Database configuration
│   ├── package.json
│   ├── routes/
│   │   ├── auth.js        # Authentication routes
│   │   ├── bikes.js       # Bike management routes
│   │   ├── bookings.js    # Booking routes
│   │   ├── users.js       # User profile routes
│   │   └── reviews.js     # Review routes
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   └── .env.example
│
├── frontend/
│   ├── index.html         # HTML entry point
│   ├── src/
│   │   ├── main.jsx       # React app entry
│   │   ├── index.css      # Global styles
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── BikeCard.jsx
│   │   │   ├── MapView.jsx
│   │   │   └── BookingModal.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Browse.jsx
│   │   │   ├── AddBike.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── api.js     # API client
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   └── hooks/
│   │       └── ProtectedRoute.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
├── database/
│   └── schema.sql         # PostgreSQL schema
│
└── README.md
```

## 🔒 Security Features

- ✅ JWT token authentication
- ✅ Bcrypt password hashing (cost factor: 10)
- ✅ Protected API routes (middleware)
- ✅ CORS configured
- ✅ University email validation
- ✅ Double-booking prevention
- ✅ Role-based authorization

## 📈 Scalability

The architecture is built for scalability:

- Indexed database queries for fast searches
- Modular Express routes
- Reusable React components
- Socket.IO for real-time at scale
- Free tier services that can scale with paid plans
- Stateless backend for horizontal scaling

## 💰 Cost Estimate (Free Tier)

- **Frontend**: Vercel - FREE (up to 100 deployments/month)
- **Backend**: Render - FREE (spinning may take 50s, pay for scaling)
- **Database**: Supabase - FREE (500MB storage, 2GB bandwidth/month)
- **Total**: $0 to start!

## 🤝 Contributing

To extend this project:

1. Add payment integration (Razorpay for India)
2. Email notifications via SendGrid
3. Bike reviews and ratings system
4. Instant messaging between renters and owners
5. Analytics dashboard for admins
6. Mobile app with React Native
7. Bike condition reporting system
8. Insurance integration

## 📞 Support

For issues or questions:
1. Check the README
2. Review the API documentation above
3. Check environment variables are set correctly
4. Verify database schema is initialized

## 📄 License

MIT License - Feel free to use for educational purposes

## 🎓 Made for University of Hyderabad

Built specifically for UoH students to quickly share bikes and earn money. No commercial use without permission.

---

**Happy Biking! 🚲**
