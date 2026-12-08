# MediSlot Clinic Appointment Booking System

## Project Overview

MediSlot is a multi-speciality clinic appointment booking system developed for the ITUE301 Set B practical examination. It allows patients to book, view, filter and cancel appointments while doctors can manage availability and appointment status.

## Technologies Used

- Frontend: React, Vite, React Router, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs
- Caching: node-cache
- Background Processing: Node.js EventEmitter
- Testing: Postman, Chrome DevTools, MongoDB Compass

## Backend Setup

```cmd
cd backend
copy .env.example .env
npm install
npm run seed
npm start
```

Configure the following environment variables in `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
```

Ensure MongoDB is running before starting the backend. Run the seed script for the initial database setup only.

## Frontend Setup

```cmd
cd frontend
copy .env.example .env
npm install
npm run dev
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

To generate and preview the production build:

```cmd
npm run build
npm run preview
```

## REST API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/v1/auth/register | Public |
| POST | /api/v1/auth/login | Public |
| GET | /api/v1/doctors | Public |
| PATCH | /api/v1/doctors/:id | Doctor |
| POST | /api/v1/appointments | Patient |
| GET | /api/v1/appointments/my | Patient |
| PATCH | /api/v1/appointments/:id/cancel | Appointment owner |
| PATCH | /api/v1/appointments/:id/status | Doctor |

## Database Collections

The application uses three MongoDB collections:

- User
- Doctor
- Appointment

All three schemas include timestamps and appropriate schema-level validations. The Appointment schema uses compound indexes and a partial unique index to prevent duplicate active bookings while permitting cancelled slots to be booked again.

## Authentication and Authorization

Passwords are securely hashed using bcryptjs. JWT tokens contain the user ID and role and expire after one hour. Protected API endpoints use custom authentication and authorization middleware.

Doctor accounts are created by registering a user and updating the user's role to `doctor` directly in MongoDB. Public registration always assigns the patient role.

## Richardson Maturity Model

The API follows Richardson Maturity Model Level 2 because it uses resource-oriented URLs, appropriate HTTP methods and meaningful HTTP status codes.

It does not implement hypermedia-driven navigation, which is required for Level 3.

## Lazy Loading Performance Evidence

The DoctorPanel component is loaded using React.lazy and Suspense.

| Build | Main JS Bundle | Gzip Size | DoctorPanel Chunk |
|---|---:|---:|---:|
| Before lazy loading | 265.75 kB | 84.19 kB | None |
| After lazy loading | 267.40 kB | 84.85 kB | 0.23 kB |

The main bundle increased slightly by 1.65 kB, likely because of dynamic import and bundler runtime overhead. However, a separate DoctorPanel chunk was successfully generated.

Chrome DevTools testing under 3G throttling confirmed that the DoctorPanel chunk was downloaded only after accessing the doctor route.

### Network Performance Results

| Resource | HTTP Status | Transferred Size | Loading Time |
|---|---:|---:|---:|
| Main JavaScript bundle | 200 | 84.4 kB | 3.76 seconds |
| DoctorPanel chunk | 200 | 0.6 kB | 2.03 seconds |

## Cache Response-Time Evidence

The GET doctors endpoint uses node-cache with a TTL of 60 seconds. The X-Cache response header indicates whether data is retrieved from MongoDB or the in-memory cache.

| Trial | Cache MISS (ms) | Cache HIT (ms) |
|---|---:|---:|
| 1 | 5 | 3 |
| 2 | 5 | 4 |
| 3 | 4 | 3 |
| Average | 4.67 | 3.33 |

The average cache HIT response time was approximately 28.57% lower than the average cache MISS response time across the three measured trials.

Cache invalidation is implemented by deleting the cached doctor list whenever doctor availability is updated.

## Event-Driven Asynchronous Processing

A custom Node.js EventEmitter emits an appointment-booked event after an appointment is successfully saved.

The reminder listener simulates an SMS notification using a two-second asynchronous delay.

### Actual Performance Results

| Measurement | Result |
|---|---|
| Appointment API HTTP status | 201 Created |
| API response time | 6.73 ms |
| Reminder start time | 09:48:41.474 UTC |
| Reminder completion time | 09:48:43.488 UTC |
| Reminder duration | 2.014 seconds |

The API returned its successful response before the reminder completed, demonstrating non-blocking asynchronous processing.

## Scaling Analysis

- Process-local node-cache can become inconsistent across three backend instances. A shared Redis cache can provide consistent caching and invalidation.
- In-process EventEmitter events are limited to individual instances and can be lost during restarts. A durable message queue such as RabbitMQ or BullMQ can support reliable background processing.
- Concurrent booking requests can pass an application-level clash check simultaneously. The implemented MongoDB partial unique compound index prevents duplicate active bookings, with conflicts handled using HTTP 409.
- External shared services allow backend instances to remain stateless and support horizontal scaling behind a load balancer.

## Database Error Handling

The global error handler provides structured JSON responses:

| Error | HTTP Status |
|---|---:|
| Mongoose ValidationError | 400 |
| Duplicate key error (11000) | 409 |
| Invalid ObjectId (CastError) | 400 |
| Missing or invalid JWT | 401 |
| Forbidden access | 403 |
| Unknown route | 404 |
| Internal server error | 500 |

## Business Rules

- A doctor must be available before an appointment can be booked.
- Duplicate bookings for an active doctor, date and time slot are rejected.
- In-person appointments use the full consultation fee.
- Video appointments use 80% of the consultation fee, rounded to the nearest rupee.
- Only booked appointments can be cancelled by their owner.
- Cancelled appointment slots can be booked again.
- Appointment status progresses from booked to checked-in, in-consultation and completed.

