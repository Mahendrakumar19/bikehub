# API Documentation

Complete API reference for BikeHub backend.

## Base URL

- **Development**: `http://localhost:5000/api`
- **Production**: `https://bike-rental-api.onrender.com/api`

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <jwt_token>
```

Get token by logging in or registering.

---

## Endpoints

### 🔐 Authentication Endpoints

#### Register User

```
POST /auth/register
Content-Type: application/json

{
  "email": "student@uohyd.ac.in",
  "password": "securepassword123",
  "fullName": "John Doe",
  "phone": "9876543210",
  "role": "renter"  // or "bike_owner"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "student@uohyd.ac.in",
    "fullName": "John Doe",
    "role": "renter"
  }
}
```

**Errors:**
- `400`: Invalid email domain (not @uohyd.ac.in)
- `400`: Email already registered
- `400`: Missing required fields

---

#### Login User

```
POST /auth/login
Content-Type: application/json

{
  "email": "student@uohyd.ac.in",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "student@uohyd.ac.in",
    "fullName": "John Doe",
    "role": "renter"
  }
}
```

**Errors:**
- `401`: Invalid credentials
- `400`: Missing email or password

---

#### Get Current User

```
GET /auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "email": "student@uohyd.ac.in",
  "full_name": "John Doe",
  "phone": "9876543210",
  "role": "renter",
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

### 🚲 Bikes Endpoints

#### Get All Bikes

```
GET /bikes?location=campus&minPrice=20&maxPrice=100&page=1&limit=10
```

**Query Parameters:**
- `location` (optional): Filter by location (case-insensitive)
- `minPrice` (optional): Minimum price per hour
- `maxPrice` (optional): Maximum price per hour
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response (200):**
```json
{
  "bikes": [
    {
      "id": 1,
      "owner_id": 5,
      "bike_name": "Mountain Bike",
      "bike_model": "Trek X-Caliber",
      "price_per_hour": 50,
      "location": "UoH Campus",
      "latitude": "17.4602",
      "longitude": "78.4740",
      "image_url": "https://example.com/bike.jpg",
      "status": "available",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

#### Get Single Bike

```
GET /bikes/:id
```

**Response (200):**
```json
{
  "id": 1,
  "owner_id": 5,
  "bike_name": "Mountain Bike",
  "bike_model": "Trek X-Caliber",
  "price_per_hour": 50,
  "location": "UoH Campus",
  "latitude": "17.4602",
  "longitude": "78.4740",
  "image_url": "https://example.com/bike.jpg",
  "status": "available",
  "owner_name": "John Owner",
  "owner_phone": "9876543210",
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

#### Add New Bike (Owner Only)

```
POST /bikes
Authorization: Bearer <token>
Content-Type: application/json

{
  "bikeName": "Mountain Bike",
  "bikeModel": "Trek X-Caliber",
  "pricePerHour": 50,
  "location": "UoH Campus, Hostel A",
  "latitude": 17.4602,
  "longitude": 78.4740,
  "imageUrl": "https://example.com/bike.jpg"
}
```

**Response (201):**
```json
{
  "message": "Bike added successfully",
  "bike": {
    "id": 1,
    "owner_id": 5,
    "bike_name": "Mountain Bike",
    ...
  }
}
```

**Errors:**
- `403`: User is not a bike owner
- `400`: Missing required fields
- `401`: No token provided

---

#### Update Bike (Owner Only)

```
PUT /bikes/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "bikeName": "Updated Name",
  "pricePerHour": 60,
  "status": "maintenance"
}
```

**Response (200):**
```json
{
  "message": "Bike updated successfully",
  "bike": {...}
}
```

---

#### Delete Bike (Owner Only)

```
DELETE /bikes/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{"message": "Bike deleted successfully"}
```

---

#### Get Bikes by Owner

```
GET /bikes/owner/:ownerId
```

**Response (200):**
```json
[{...bike objects...}]
```

---

### 📅 Bookings Endpoints

#### Create Booking

```
POST /bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "bikeId": 1,
  "startTime": "2024-01-20T10:00:00Z",
  "endTime": "2024-01-20T14:00:00Z"
}
```

**Response (201):**
```json
{
  "message": "Booking created successfully",
  "booking": {
    "id": 1,
    "user_id": 2,
    "bike_id": 1,
    "start_time": "2024-01-20T10:00:00Z",
    "end_time": "2024-01-20T14:00:00Z",
    "total_price": 200,
    "status": "confirmed",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- `400`: Bike not available
- `400`: Booking conflict with existing booking
- `400`: End time before start time
- `404`: Bike not found

---

#### Get User's Bookings

```
GET /bookings/user/bookings
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "user_id": 2,
    "bike_id": 1,
    "start_time": "2024-01-20T10:00:00Z",
    "end_time": "2024-01-20T14:00:00Z",
    "total_price": 200,
    "status": "confirmed",
    "bike_name": "Mountain Bike",
    "image_url": "...",
    "owner_name": "John Owner"
  }
]
```

---

#### Get Owner's Bookings

```
GET /bookings/owner/bookings
Authorization: Bearer <token>
```

Used by bike owners to see bookings for their bikes.

**Response (200):**
```json
[
  {
    "id": 1,
    "bike_id": 1,
    "user_id": 2,
    "start_time": "2024-01-20T10:00:00Z",
    "end_time": "2024-01-20T14:00:00Z",
    "total_price": 200,
    "status": "confirmed",
    "bike_name": "Mountain Bike",
    "renter_name": "John Renter",
    "renter_phone": "9876543210"
  }
]
```

---

#### Get Single Booking

```
GET /bookings/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "user_id": 2,
  "bike_id": 1,
  "start_time": "2024-01-20T10:00:00Z",
  "end_time": "2024-01-20T14:00:00Z",
  "total_price": 200,
  "status": "confirmed",
  "bike_name": "Mountain Bike",
  "owner_name": "John Owner"
}
```

**Errors:**
- `404`: Booking not found or not authorized
- `401`: No token

---

#### Cancel Booking

```
PUT /bookings/:id/cancel
Authorization: Bearer <token>
```

Only the renter can cancel their booking.

**Response (200):**
```json
{
  "message": "Booking cancelled successfully",
  "booking": {
    "id": 1,
    "status": "cancelled",
    ...
  }
}
```

---

#### Complete Booking (Owner)

```
PUT /bookings/:id/complete
Authorization: Bearer <token>
```

Only the bike owner can mark a booking as completed.

**Response (200):**
```json
{
  "message": "Booking completed successfully",
  "booking": {
    "id": 1,
    "status": "completed",
    ...
  }
}
```

---

### 👤 Users Endpoints

#### Get User Profile

```
GET /users/profile
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "email": "student@uohyd.ac.in",
  "full_name": "John Doe",
  "phone": "9876543210",
  "role": "renter",
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

#### Get Earnings (Owner Only)

```
GET /users/earnings
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "totalEarnings": 5000,
  "totalBookings": 25
}
```

---

#### Get Dashboard Stats

```
GET /users/dashboard
Authorization: Bearer <token>
```

**Response (200) for Renter:**
```json
{
  "activeBookings": 3
}
```

**Response (200) for Owner:**
```json
{
  "activeBookings": 0,
  "totalBikes": 5,
  "totalEarnings": 15000
}
```

---

### ⭐ Reviews Endpoints

#### Add Review

```
POST /reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "bikeId": 1,
  "rating": 5,
  "review": "Great bike! Smooth ride."
}
```

Requirements:
- User must have completed a booking for this bike
- Rating must be 1-5

**Response (201):**
```json
{
  "message": "Review added successfully",
  "review": {
    "id": 1,
    "bike_id": 1,
    "user_id": 2,
    "rating": 5,
    "review_text": "Great bike! Smooth ride.",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- `400`: User hasn't rented this bike
- `400`: Invalid rating (not 1-5)

---

#### Get Bike Reviews

```
GET /reviews/bike/:bikeId
```

**Response (200):**
```json
{
  "reviews": [
    {
      "id": 1,
      "bike_id": 1,
      "user_id": 2,
      "rating": 5,
      "review_text": "Great bike!",
      "full_name": "John Renter"
    }
  ],
  "averageRating": "4.8",
  "totalReviews": 10
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message describing what went wrong"
}
```

### Common Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (not authorized for this action) |
| 404 | Not Found |
| 500 | Server Error |

---

## Rate Limiting

Currently no rate limiting. Production should add:

```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## Testing with cURL

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@uohyd.ac.in",
    "password": "test123456",
    "fullName": "Test User",
    "phone": "9876543210",
    "role": "renter"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@uohyd.ac.in",
    "password": "test123456"
  }'
```

Copy the `token` from response.

### Get All Bikes

```bash
curl -X GET "http://localhost:5000/api/bikes?minPrice=30&maxPrice=100" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Socket.IO Events

Real-time events emitted by server:

### `bikeBooked`
Emitted when a bike is booked

```javascript
{
  bikeId: 1,
  bookingId: 101,
  bikeName: "Mountain Bike"
}
```

### `bikeAvailabilityChanged`
Emitted when bike status changes

```javascript
{
  bikeId: 1,
  status: "maintenance"
}
```

### `newBikeListed`
Emitted when new bike is added

```javascript
{
  bike: { ...bike object... }
}
```

---

## Pagination

Endpoints that return lists support pagination:

```
GET /bikes?page=2&limit=20
```

- `page`: Current page (default: 1)
- `limit`: Results per page (default: 10)

Response includes pagination info:

```json
{
  "bikes": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

---

## Sorting

Most list endpoints return results ordered by `created_at DESC` (newest first).

---

## Data Types

| Type | Format | Example |
|------|--------|---------|
| String | Text | "Mountain Bike" |
| Number | Integer/Decimal | 50, 17.4602 |
| DateTime | ISO 8601 | "2024-01-15T10:30:00Z" |
| Boolean | true/false | true |
| Email | user@domain | "student@uohyd.ac.in" |

---

**API Documentation Complete!**

For more info, check comments in route files.
