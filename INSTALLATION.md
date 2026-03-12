# Installation Guide - BikeHub

Complete step-by-step instructions to set up BikeHub locally for development.

## 🖥️ System Requirements

- **OS**: Windows, macOS, or Linux
- **Node.js**: v16.0.0 or higher
- **npm**: v7.0.0 or higher
- **PostgreSQL**: v12+ (local or cloud)
- **Git**: Latest version

### Check your versions:

```bash
node --version
npm --version
git --version
```

If Node.js not installed, download from https://nodejs.org (LTS version)

---

## 📦 Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/bike-rental-platform.git
cd bike-rental-platform
```

### 2. Setup Backend

#### 2.1 Navigate to backend

```bash
cd backend
```

#### 2.2 Install dependencies

```bash
npm install
```

This installs:
- express (web framework)
- pg (PostgreSQL driver)
- socket.io (real-time communication)
- jsonwebtoken (JWT auth)
- bcryptjs (password hashing)
- cors (cross-origin requests)
- dotenv (environment variables)

#### 2.3 Create environment file

```bash
cp .env.example .env
```

#### 2.4 Configure .env file

Edit `backend/.env`:

```env
# Server options
NODE_ENV=development
PORT=5000

# Database connection string
# Format: postgresql://username:password@host:port/database
# For local PostgreSQL:
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/bike_rental

# For Supabase (free hosting):
# DATABASE_URL=postgresql://postgres:[password]@[project].supabase.co:5432/postgres

# JWT Secret (use a random string)
JWT_SECRET=your_super_secret_jwt_key_generate_something_random_123456

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Optional - Cloudinary for image uploads
CLOUDINARY_NAME=optional
CLOUDINARY_API_KEY=optional
CLOUDINARY_API_SECRET=optional
```

**Generate JWT_SECRET:**

Using command line:
```bash
# On macOS/Linux:
openssl rand -hex 32

# On Windows (PowerShell):
[System.Guid]::NewGuid()
```

#### 2.5 Setup Database

**Option A: Local PostgreSQL**

1. Install PostgreSQL from https://www.postgresql.org/download/
2. Start PostgreSQL service
3. Create a new database:

```bash
psql -U postgres
```

In PostgreSQL prompt:
```sql
CREATE DATABASE bike_rental;
```

4. Run the schema:

```bash
psql -U postgres -d bike_rental < ../database/schema.sql
```

**Option B: Supabase (Recommended - Free Cloud DB)**

1. Sign up at https://supabase.com
2. Create project, get connection string
3. In Supabase dashboard → SQL Editor → New Query
4. Copy contents of `database/schema.sql` and run it
5. Update `DATABASE_URL` in `.env` with Supabase connection string

#### 2.6 Start Backend Server

```bash
# Development mode with auto-reload (recommended)
npm run dev

# Or normal mode:
npm start
```

Output should show:
```
🚀 Server running on port 5000
✅ Database connected successfully
```

Test it works:
```bash
curl http://localhost:5000/api/health
```

Should return:
```json
{"status":"Server is running","timestamp":"..."}
```

**Backend is now running!** ✅

---

### 3. Setup Frontend

#### 3.1 Open new terminal and navigate to frontend

```bash
cd frontend
```

#### 3.2 Install dependencies

```bash
npm install
```

This installs:
- react (UI library)
- react-router-dom (routing)
- axios (HTTP client)
- leaflet (maps)
- react-leaflet (React maps)
- socket.io-client (real-time client)
- tailwindcss (styling)

#### 3.3 Create environment file

```bash
cp .env.example .env
```

#### 3.4 Configure .env file

Edit `frontend/.env`:

```env
# API endpoint (points to backend)
VITE_API_URL=http://localhost:5000/api

# Socket.IO server URL
VITE_SOCKET_URL=http://localhost:5000
```

#### 3.5 Start Frontend Development Server

```bash
npm run dev
```

Output should show:
```
➜  Local:   http://localhost:5173/
```

**Frontend is now running!** ✅

---

## 🎉 You're All Set!

Now you have:
- ✅ Backend running on http://localhost:5000
- ✅ Frontend running on http://localhost:5173
- ✅ Database configured

### Next Step: Test the Application

1. Open browser: http://localhost:5173
2. Click "Get Started" or "Register"
3. Create account with email: `test@uohyd.ac.in`
4. Set password and choose role (renter or bike_owner)
5. Explore the app!

---

## 📝 Project Structure After Installation

```
bike-rental-platform/
├── backend/
│   ├── node_modules/        (created by npm install)
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   ├── .env                 (create with cp command)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── bikes.js
│   │   ├── bookings.js
│   │   ├── users.js
│   │   └── reviews.js
│   └── middleware/
│       └── auth.js
│
├── frontend/
│   ├── node_modules/        (created by npm install)
│   ├── src/
│   │   ├── main.jsx
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── context/
│   ├── package.json
│   ├── .env                 (create with cp command)
│   ├── vite.config.js
│   └── index.html
│
└── database/
    └── schema.sql
```

---

## 🆘 Troubleshooting

### Problem: "Cannot find module 'express'"

**Solution:**
```bash
cd backend
npm install
```

### Problem: "Database connection failed"

**Check:**
1. Is PostgreSQL running?
   ```bash
   psql -U postgres
   ```
2. Is DATABASE_URL correct in `.env`?
3. Does database exist?
   ```bash
   psql -U postgres -l
   ```

### Problem: "Port 5000 already in use"

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill it
kill -9 [PID]

# Or use different port - change in .env and restart
PORT=5001 npm run dev
```

### Problem: "Frontend can't reach backend"

**Check:**
1. Is backend running? http://localhost:5000/api/health
2. Is VITE_API_URL correct in frontend/.env?
3. Restart frontend after changing .env

### Problem: "CORS Error"

**Solution:**
1. Check FRONTEND_URL in backend/.env matches frontend URL
2. Restart backend:
   ```bash
   npm run dev
   ```

### Problem: "Cannot register - email validation fails"

**Solution:**
- Use emails ending with `@uohyd.ac.in` only
- Example: `yourname@uohyd.ac.in`

---

## 🎨 Useful Development Commands

### Backend

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start

# Check linter
npm run lint
```

### Frontend

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🧪 Testing User Flows

### Test Account Creation

1. Frontend: http://localhost:5173
2. Click "Register"
3. Use email: `student@uohyd.ac.in`
4. Password: `test123456`
5. Role: renter
6. Click "Create Account"

### Test Bike Listing

1. Log out
2. Register another account with role: `bike_owner`
3. Click "Dashboard" → "Add Bike"
4. Fill bike details:
   - Name: Test Bike
   - Model: Trek X-Caliber
   - Price: 50 (₹/hour)
   - Location: UoH Campus
   - Use location button for coordinates
5. Click "Add Bike"

### Test Bike Browsing & Booking

1. Log out and login as renter account
2. Click "Browse Bikes"
3. See the bike on map and list
4. Click "Book Now"
5. Select dates and confirm

---

## 📚 Next Steps

After installation:

1. **Explore the code** - Read comments and understand flow
2. **Modify features** - Try adding new fields or functionality
3. **Deploy** - Follow DEPLOYMENT.md for live hosting
4. **Scale** - Add database indexes, caching, monitoring

---

## 🤝 Getting Help

### Resources

- **Backend**: Check server.js and route files
- **Frontend**: Check src/pages and src/components
- **Database**: Check database/schema.sql
- **API**: Check README.md for endpoint documentation

### Common Issues

See **Troubleshooting** section above for:
- Port conflicts
- Database connection issues
- CORS errors
- Module not found errors

---

**Installation Complete! Happy Coding! 🚀**

