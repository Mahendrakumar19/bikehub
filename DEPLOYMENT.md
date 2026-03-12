# Deployment Guide - BikeHub

This guide covers step-by-step deployment to free services: Vercel, Render, and Supabase.

## 📋 Prerequisites

- GitHub account (for version control)
- Supabase account (free tier)
- Render account (free tier)
- Vercel account (free tier)
- All code pushed to GitHub

---

## 🗄️ STEP 1: Set up Database (Supabase)

### 1.1 Create Supabase Project

1. Go to https://supabase.com and sign up
2. Click "New Project"
3. Fill in:
   - **Project Name**: bike-rental-db
   - **Database Password**: Generate strong password, save it!
   - **Region**: Select closest to India (Singapore or India if available)
4. Click "Create new project" (wait 2-3 minutes)

### 1.2 Initialize Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy entire content from `database/schema.sql`
4. Paste into the SQL editor
5. Click "Run" to execute
6. Verify all tables created in the "Tables" section

### 1.3 Get Connection String

1. Go to **Project Settings** → **Database**
2. Find **Connection String** section
3. Select **PostgreSQL**
4. Copy the connection string (looks like):
   ```
   postgresql://postgres:[password]@db.supabase.co:5432/postgres
   ```
5. Replace `[password]` with your database password from step 1
6. Save this for backend deployment

---

## 🚀 STEP 2: Deploy Backend (Render)

### 2.1 Prepare Backend for Deployment

1. Push code to GitHub:
   ```bash
   cd backend
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

### 2.2 Create Render Web Service

1. Go to https://render.com and sign up
2. Click "New +" button
3. Select "Web Service"
4. Connect your GitHub account
5. Select your bike-rental-platform repository
6. Configure:
   - **Name**: bike-rental-api
   - **Environment**: Node
   - **Region**: Singapore or India
   - **Branch**: main
   - **Root Directory**: backend
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`

### 2.3 Add Environment Variables

In Render dashboard:

1. Go to **Environment** section
2. Add these variables:

```
DATABASE_URL=[your-supabase-connection-string]
JWT_SECRET=your_super_secret_jwt_key_change_this_2024_random_string_123456789
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://your-app-name.vercel.app
CLOUDINARY_NAME=your_cloudinary_name (optional)
CLOUDINARY_API_KEY=your_key (optional)
CLOUDINARY_API_SECRET=your_secret (optional)
```

**Example JWT_SECRET**: Use `openssl rand -hex 32` or generate at https://1password.com/password-generator/

3. Click "Deploy"
4. Wait for deployment to complete
5. Copy your backend URL (something like `https://bike-rental-api.onrender.com`)

### 2.4 Test Backend

Open in browser:
```
https://bike-rental-api.onrender.com/api/health
```

You should see:
```json
{
  "status": "Server is running",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## 🎨 STEP 3: Deploy Frontend (Vercel)

### 3.1 Prepare Frontend for Deployment

1. Update frontend/.env.example to .env:

   ```bash
   cd frontend
   cp .env.example .env
   ```

2. Edit `.env` with your backend URL:

   ```env
   VITE_API_URL=https://bike-rental-api.onrender.com/api
   VITE_SOCKET_URL=https://bike-rental-api.onrender.com
   ```

3. Push to GitHub:

   ```bash
   git add .
   git commit -m "Add deployment config"
   git push origin main
   ```

### 3.2 Deploy to Vercel

1. Go to https://vercel.com and sign in with GitHub
2. Click "Import Project"
3. Select your bike-rental-platform repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: frontend
   - **Build Command**: `npm run build`
   - **Output Directory**: dist
   - **Install Command**: `npm install`

### 3.3 Add Environment Variables

In Vercel dashboard:

1. Go to **Environment Variables**
2. Add:

```
VITE_API_URL=https://bike-rental-api.onrender.com/api
VITE_SOCKET_URL=https://bike-rental-api.onrender.com
```

3. Click "Deploy"
4. Wait for build to complete
5. Your app URL will be something like `https://bike-rental-platform.vercel.app`

### 3.4 Test Frontend

1. Open https://bike-rental-platform.vercel.app
2. Register with a @uohyd.ac.in email
3. Test bike browsing and booking

---

## 🔄 STEP 4: Update Backend with Frontend URL

Now that you have your Vercel frontend URL, update Render:

1. Go to Render dashboard
2. Select your bike-rental-api service
3. Go to **Environment**
4. Update `FRONTEND_URL`:

```
FRONTEND_URL=https://bike-rental-platform.vercel.app
```

5. Click "Save"
6. Render will auto-redeploy with new config

---

## 🧪 Testing Deployed Application

### Test Account (Create one with @uohyd.ac.in):

1. Go to frontend URL
2. Click "Register"
3. Use email: `student@uohyd.ac.in`
4. Set password and choose role
5. Test:
   - Browse bikes (empty initially)
   - Go to Dashboard
   - Create a test account as bike_owner role
   - Add a test bike
   - Switch to renter account and book

---

## 🔗 Custom Domain (Optional)

### Add Custom Domain to Vercel

1. In Vercel project settings → **Domains**
2. Add your domain (e.g., bikehub.ac.in)
3. Update DNS records at your registrar
4. Wait for SSL certificate (auto-generated)

### Add Custom Domain to Render

1. In Render service settings → **Custom Domains**
2. Add domain
3. Note the DNS records
4. Update at your registrar

---

## 📊 Monitoring & Logs

### Render Logs

1. Go to Render dashboard
2. Select service
3. Click **Logs** tab
4. View real-time server logs

**Troubleshooting**: If app crashes, check logs for errors

### Vercel Analytics

1. Go to Vercel dashboard
2. Select project
3. View analytics, build logs, errors

---

## 🚨 Free Tier Limits & Upgrades

### Supabase Free Tier
- **Storage**: 500MB
- **Bandwidth**: 2GB/month
- **Database Connections**: Limited

**Upgrade**: Pay $25/month for Starter plan

### Render Free Tier
- **Spinning**: Services spin down after 15 min inactivity (50s cold start)
- **Compute**: Limited to small instances

**Upgrade**: $7/month for always-on

### Vercel Free Tier
- **Deployments**: 100/month
- **Bandwidth**: No limit
- **Build time**: 45 min/month

**No upgrade needed** unless you need Enterprise features

---

## 🔐 Production Security Checklist

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS (auto on Vercel/Render)
- [ ] Set CORS to exact domain only
- [ ] Use environment variables for all secrets
- [ ] Enable database backups (Supabase)
- [ ] Monitor logs regularly
- [ ] Set up uptime monitoring

---

## 🆘 Common Issues & Solutions

### "Database Connection Failed"
- Check DATABASE_URL in Render environment
- Verify Supabase password is correct
- Try connecting with psql locally first

### "CORS Error"
- Verify FRONTEND_URL matches Vercel URL exactly
- Add trailing slash if needed
- Wait 5 minutes after changing, may need restart

### "Build Failed on Vercel"
- Check Node version (should be 16+)
- Verify all dependencies installed: `npm install`
- Check root directory is set to `frontend`

### "Render Service Spinning Down"
- This is normal on free tier
- First request takes 50 seconds
- Subsequent requests are fast
- Consider upgrading to paid plan for production

### "Socket.IO Connection Failed"
- Ensure VITE_SOCKET_URL includes full backend domain
- Check Render service is running
- Verify port is correct (5000)

---

## 📈 Scaling Beyond Free Tier

When you outgrow free tier:

1. **Render** → $7/month (always-on + faster compute)
2. **Supabase** → $25/month (more storage/bandwidth)
3. **Vercel** → Usually free is enough (or $20/month Pro)

**Advanced Setup** (for large scale):
- Use AWS, Google Cloud, or Azure
- Add CDN (Cloudflare)
- Database replication
- Load balancing
- Auto-scaling

---

## 📝 Deployment Checklist

Before going live:

- [ ] All code committed and pushed to GitHub
- [ ] Environment variables configured on Render and Vercel
- [ ] Database schema initialized on Supabase
- [ ] Backend health endpoint returns 200
- [ ] Frontend loads without errors
- [ ] Can register with @uohyd.ac.in email
- [ ] Can login and access dashboard
- [ ] Can browse bikes (after adding some)
- [ ] Can book and cancel bookings
- [ ] Real-time updates work (Socket.IO)
- [ ] Images load correctly
- [ ] Map displays bikes

---

**Deployment Complete! 🎉**

Your app is now live at:
- Frontend: https://your-vercel-domain
- Backend: https://your-render-domain
- Database: Supabase Dashboard

