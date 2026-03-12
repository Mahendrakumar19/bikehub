# Quick Start Guide - BikeHub

Your complete bike rental marketplace is ready! Follow this guide to get started in minutes.

---

## ⚡ 5-Minute Quick Start (Local)

### 1. Clone and Navigate
```bash
cd bike-rental-platform
```

### 2. Backend Setup (Terminal 1)
```bash
cd backend
npm install
cp .env.example .env

# Edit .env and set:
# DATABASE_URL=postgresql://postgres:password@localhost:5432/bike_rental
# JWT_SECRET=your_random_secret_key

npm run dev
# Should see: "🚀 Server running on port 5000"
```

### 3. Database Setup (PostgreSQL required)
```bash
# Create database
psql -U postgres
CREATE DATABASE bike_rental;

# Run schema
psql -U postgres -d bike_rental < database/schema.sql
```

### 4. Frontend Setup (Terminal 2)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
# Should see: "➜  Local:   http://localhost:5173/"
```

### 5. Test the App
- Open http://localhost:5173
- Register with: `test@uohyd.ac.in`, password: `test123456`
- Role: renter
- Explore the app!

✅ Done! App is running locally!

---

## 🚀 Deploy to Production (30 Minutes)

### Step 1: Supabase Database (5 min)
```
1. Go to https://supabase.com → Sign up
2. Create new project
3. Go to SQL Editor → New Query
4. Copy entire database/schema.sql
5. Run query
6. Copy connection string for backend
```

### Step 2: Backend on Render (10 min)
```
1. Go to https://render.com → Sign up
2. New Web Service → GitHub → Select repo
3. Name: bike-rental-api
4. Root Directory: backend
5. Build: npm install
6. Start: node server.js
7. Add Environment Variables:
   - DATABASE_URL=[supabase-connection]
   - JWT_SECRET=[random-string]
   - FRONTEND_URL=https://your-vercel-domain.vercel.app
8. Deploy
```

### Step 3: Frontend on Vercel (10 min)
```
1. Go to https://vercel.com → Sign up with GitHub
2. Import Project → Select repo
3. Root Directory: frontend
4. Framework: Vite
5. Add Environment Variables:
   - VITE_API_URL=https://your-render-domain.onrender.com/api
   - VITE_SOCKET_URL=https://your-render-domain.onrender.com
6. Deploy
```

### Step 4: Connect Everything (2 min)
- Update Render with Vercel frontend URL
- Verify CORS settings
- Test: Open Vercel URL, should see homepage

✅ Live! Your app is on production!

---

## 📁 Project Structure At A Glance

```
backend/              → API Server (Node.js + Express)
  server.js           Main server
  db.js               Database setup
  routes/             API endpoints (auth, bikes, bookings, etc.)
  middleware/         JWT authentication

frontend/             → Web App (React + Vite)
  src/main.jsx        App entry point
  src/pages/          Pages (Home, Login, Browse, Dashboard, etc.)
  src/components/     Reusable components (Navbar, BikeCard, MapView)
  src/services/       API client (axios)
  src/context/        Auth state (Context API)

database/
  schema.sql          PostgreSQL schema

Documentation/
  README.md           Overview & features
  INSTALLATION.md     Local setup guide
  DEPLOYMENT.md       Production deployment guide
  API_DOCUMENTATION.md API reference
  SOCKET_IO_GUIDE.md   Real-time updates guide
```

---

## 🔑 Key Usernames & Passwords

For testing:

```
Renter Account:
  Email: renter@uohyd.ac.in
  Password: test123456

Bike Owner Account:
  Email: owner@uohyd.ac.in
  Password: test123456
```

**Note**: Create your own @uohyd.ac.in test accounts

---

## ✨ Main Features

### For Renters 🚴
- 🔍 Browse available bikes on live map
- 💰 Filter by price, location
- 📅 Book bikes for specific time
- 📊 Track your bookings in dashboard
- ⭐ Leave reviews

### For Bike Owners 🚲
- ➕ List your bikes with price & location
- 💵 Track earnings
- 📦 Manage bookings
- 📞 Contact renters
- ⭐ Get ratings

### For Everyone
- 🔐 Secure login (@uohyd.ac.in only)
- 🗺️ Live map with markers
- ⚡ Real-time updates
- 📱 Mobile-friendly
- 🌙 Responsive design

---

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check port 5000 is free
lsof -i :5000

# Try different port
PORT=5001 npm run dev
```

### Database connection failed
```bash
# Verify PostgreSQL running
psql -U postgres

# Check DATABASE_URL in .env
# Format: postgresql://username:password@host:port/database
```

### Frontend can't reach backend
```bash
# Restart frontend after updating .env
# Clear browser cache (Ctrl+Shift+Delete)
# Check backend API is running (http://localhost:5000/api/health)
```

### CORS errors
```bash
# Verify FRONTEND_URL in backend/.env
# Should match exactly: http://localhost:5173 (local)
# Restart backend after changes
```

### Can't register
```bash
# Use email ending with @uohyd.ac.in
# Example: yourname@uohyd.ac.in
# Password must be at least 8 characters
```

---

## 📊 What's Included

### Code Files
- ✅ 10 Backend routes (23 endpoints)
- ✅ 6 Frontend pages
- ✅ 4 Frontend components
- ✅ Complete database schema
- ✅ JWT authentication middleware
- ✅ Socket.IO real-time integration
- ✅ Error handling throughout

### Documentation
- ✅ README.md (overview)
- ✅ INSTALLATION.md (local setup)
- ✅ DEPLOYMENT.md (production)
- ✅ API_DOCUMENTATION.md (endpoints)
- ✅ SOCKET_IO_GUIDE.md (real-time)
- ✅ PROJECT_SUMMARY.md (complete overview)
- ✅ This quick-start guide!

### Technology
- ✅ 100% free stack (no paid APIs)
- ✅ Scalable architecture
- ✅ Production-ready code
- ✅ Responsive design
- ✅ Security best practices

---

## 🎯 Common Tasks

### Add a test bike
1. Register as bike_owner
2. Dashboard → "Add Bike"
3. Fill: Name, Model, Price, Location
4. Click button for current GPS location
5. Upload image URL (optional)
6. Submit

### Book a bike
1. Register as renter
2. Browse Bikes
3. Click "Book Now" on bike
4. Select start/end times
5. See calculated total price
6. Confirm booking

### View bookings
1. Dashboard
2. "My Bookings" tab
3. See all bookings with status
4. Cancel if needed

### Check earnings
1. Register as bike_owner
2. Dashboard
3. View "Total Earnings" card
4. Click "My Bikes" tab to see details

---

## 📞 Getting Help

### Check Documentation
1. Read relevant .md file
2. Check code comments
3. Review error messages

### Common Issues
- See "Troubleshooting" section above
- Check .env files have correct values
- Verify services are running
- Clear browser cache

### Debug Tips
- Check browser console (Frontend issues)
- Check Render logs (Backend issues)
- Use `curl` to test API endpoints
- Check database directly with psql

---

## 🔄 Development Workflow

### Make Changes
1. Edit code
2. Save file
3. Frontend/Backend auto-reload (npm run dev)
4. Test in browser

### Test Features
1. Open browser console (F12)
2. Check for errors
3. Test user flows
4. Check network requests (Network tab)

### Commit Changes
```bash
git add .
git commit -m "Your message"
git push origin main
```

### Deploy Changes
1. GitHub → Vercel auto-deploys frontend
2. Push to GitHub → Render auto-deploys backend
3. Changes live in ~2-5 minutes

---

## 💾 Data Management

### Reset Database
```bash
# Drop and recreate
psql -U postgres

DROP DATABASE bike_rental;
CREATE DATABASE bike_rental;

# Run schema again
psql -U postgres -d bike_rental < database/schema.sql
```

### Export Data
```sql
-- From PostgreSQL
\COPY users TO 'users_export.csv' WITH CSV HEADER;
\COPY bikes TO 'bikes_export.csv' WITH CSV HEADER;
```

### Backup Database
```bash
# PostgreSQL backup
pg_dump bike_rental > backup.sql

# Or use Supabase dashboard for cloud backups
```

---

## 📈 Performance Tips

### Frontend
- Use browser DevTools to check bundle size
- Lazy load components for large apps
- Optimize images before uploading
- Enable caching in Vercel

### Backend
- Use database indexes (already included)
- Implement caching for frequently accessed data
- Use connection pooling (already done)
- Monitor Render logs for slow queries

### Database
- Verify indexes exist (check schema.sql)
- Analyze slow queries with EXPLAIN
- Consider denormalization if needed
- Archive old data periodically

---

## 🔐 Security Checklist

- ✅ Change JWT_SECRET before production
- ✅ Use strong database password
- ✅ Verify CORS only allows your domain
- ✅ Enable HTTPS (auto on Vercel/Render)
- ✅ Use environment variables for secrets
- ✅ Never commit .env file (use .env.example)
- ✅ Keep dependencies updated
- ✅ Monitor for security updates

---

## 📚 Learning Resources

### Frontend
- React: https://react.dev
- Tailwind CSS: https://tailwindcss.com/docs
- React Router: https://reactrouter.com
- Leaflet Maps: https://leafletjs.com

### Backend
- Express: https://expressjs.com
- PostgreSQL: https://www.postgresql.org/docs
- Socket.IO: https://socket.io/docs
- JWT: https://jwt.io

### Deployment
- Vercel: https://vercel.com/docs
- Render: https://render.com/docs
- Supabase: https://supabase.com/docs

---

## 🎓 Next Steps

1. **Get It Running**
   - Follow "5-Minute Quick Start" above
   - Verify everything works locally

2. **Explore Code**
   - Read project structure
   - Check comments in files
   - Understand data flow

3. **Deploy**
   - Follow "Deploy to Production" steps
   - Share live link with friends
   - Get feedback

4. **Extend**
   - Add payment (Razorpay)
   - Add notifications (email)
   - Add more features

5. **Scale**
   - Grow user base
   - Expand to other universities
   - Consider mobile app

---

## 🎉 You're Ready!

Your complete bike rental platform is ready to use.

**Next Action**: 
1. Run backend: `cd backend && npm run dev`
2. Run frontend: `cd frontend && npm run dev` (new terminal)
3. Open http://localhost:5173
4. Create test account and explore!

Happy Coding! 🚴‍♂️

---

**Questions? Check the detailed documentation files:**
- INSTALLATION.md - Local setup
- DEPLOYMENT.md - Deploy to production
- API_DOCUMENTATION.md - API reference
- SOCKET_IO_GUIDE.md - Real-time features
- PROJECT_SUMMARY.md - Complete overview
