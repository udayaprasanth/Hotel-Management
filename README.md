# SKYHIGH — Hotel Management CRUD Application

A full-stack Hotel Management CRUD web application built with **React.js**, **Redux Toolkit**, **Express.js**, **Multer**, and **PostgreSQL** (`pg` with parameterized native SQL queries).

---

## Technology Stack

### Frontend (`client/`)
- **React 18** + **Vite**
- **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`) for global state & async thunks
- **React Router DOM** (`react-router-dom`) for client-side routing
- **Axios** for HTTP requests and `multipart/form-data` uploads
- **React Helmet Async** (`react-helmet-async`) for dynamic SEO `<title>` and `<meta>` tags
- **OpenStreetMap** embedded map views based on property coordinates
- **CSS3** responsive layout (desktop, laptop, tablet, mobile)

### Backend (`server/`)
- **Node.js** + **Express.js**
- **PostgreSQL** via **`pg`** (`Pool`) using parameterized native SQL queries (no ORM)
- **Multer** for validated local disk image uploads (`server/uploads/`)
- **CORS** & **dotenv** for environment configuration

---

## Project Structure

```text
.
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HotelCard.jsx
│   │   │   ├── HotelForm.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Notification.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── SearchFilter.jsx
│   │   ├── pages/
│   │   │   ├── AddHotel.jsx
│   │   │   ├── EditHotel.jsx
│   │   │   ├── HotelDetails.jsx
│   │   │   └── HotelList.jsx
│   │   ├── redux/
│   │   │   ├── hotelSlice.js
│   │   │   └── store.js
│   │   ├── services/
│   │   │   └── hotelService.js
│   │   ├── styles/
│   │   │   ├── form.css
│   │   │   ├── global.css
│   │   │   ├── hotel.css
│   │   │   └── navbar.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── hotelController.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── routes/
│   │   └── hotelRoutes.js
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## PostgreSQL Setup (macOS with Postgres.app)

1. **Install Postgres.app**:
   - Download and install **Postgres.app** from [https://postgresapp.com/](https://postgresapp.com/) and move it to `/Applications`.
   - Open **Postgres.app** and click **Initialize** to start a local PostgreSQL server on `localhost:5432`.
   - (Optional) Add Postgres.app CLI tools (`psql`, `createdb`) to your `PATH` in `~/.zshrc`:
     ```bash
     export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
     ```
     Then reload your shell:
     ```bash
     source ~/.zshrc
     ```
2. **Create the `hotel_management` database**:
   ```bash
   createdb hotel_management
   ```
   Or using `psql`:
   ```sql
   CREATE DATABASE hotel_management;
   ```
3. **Configure `server/.env`**:
   ```bash
   cp server/.env.example server/.env
   ```
   Update `server/.env` with your local PostgreSQL credentials:
   - With **Postgres.app**, the default `DB_USER` is your macOS username (check with `whoami`) and `DB_PASSWORD` is typically empty:
     ```env
     PORT=5001
     NODE_ENV=development
     CLIENT_URL=http://localhost:5173
     DB_HOST=localhost
     DB_PORT=5432
     DB_NAME=hotel_management
     DB_USER=your_local_postgres_username
     DB_PASSWORD=
     DB_SSL=false
     ```
   - With the standard PostgreSQL installer or Docker, use `DB_USER=postgres` and the password you configured.
4. **Initialize the `hotels` table**:
   ```bash
   cd server
   npm install
   npm run db:init
   ```
   *(Alternatively, with `psql` on PATH: `psql -d hotel_management -f server/database/schema.sql`.)*

---

## Installation & Running Locally

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
For production mode:
```bash
cd server
npm start
```
The API server runs at `http://localhost:5001`.

### 2. Start the Frontend Client
In a second terminal:
```bash
cd client
npm install
npm run dev
```
The React application runs at `http://localhost:5173` (proxying `/api` and `/uploads` to `http://localhost:5001`, or set `VITE_API_URL` in `client/.env` from `client/.env.example`).

### Production Build (Frontend)
```bash
cd client
npm run build
```

---

## REST API Documentation

Base URL: `http://localhost:5001`

### 1. Health Check
- **GET** `/api/health`
- Verifies API server status and PostgreSQL connectivity.

### 2. Create Hotel
- **POST** `/api/hotels`
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `title` (string, required, max 255 chars)
  - `description` (string, required)
  - `address` (string, required, max 500 chars)
  - `latitude` (number, required, `-90` to `90`)
  - `longitude` (number, required, `-180` to `180`)
  - `price` (number, required, `> 0`, stored in INR)
  - `image` (file, required — `.jpg`, `.jpeg`, `.png`, `.webp`, max 5 MB)
- **Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Hotel created successfully.",
    "data": {
      "id": 1,
      "title": "Grand Horizon Resort",
      "description": "Oceanfront luxury rooms...",
      "address": "42 MG Road, Indiranagar, Bengaluru, Karnataka 560038",
      "latitude": 12.9716,
      "longitude": 77.5946,
      "price": 5000,
      "image": "/uploads/hotel-grand-horizon-1734350000000-123456.jpg",
      "created_at": "2026-12-16T14:20:00.000Z",
      "updated_at": "2026-12-16T14:20:00.000Z"
    }
  }
  ```

### 3. List Hotels (Search, Price Filter & Pagination)
- **GET** `/api/hotels`
- **Query Parameters:**
  - `search` (optional) — Case-insensitive title search (`ILIKE`)
  - `minPrice` (optional) — Minimum nightly price (`>= 0`)
  - `maxPrice` (optional) — Maximum nightly price (`>= 0`, `>= minPrice`)
  - `limit` (optional, default `6`, range `1–50`)
  - `offset` (optional, default `0`, `>= 0`)
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": [],
    "summary": {
      "total": 0,
      "averagePrice": 0,
      "minPrice": 0,
      "maxPrice": 0
    },
    "pagination": {
      "total": 0,
      "limit": 6,
      "offset": 0,
      "page": 1,
      "totalPages": 1
    }
  }
  ```

### 4. Get Single Hotel
- **GET** `/api/hotels/:id`
- **Response:** `200 OK` with hotel object, `400` if ID is invalid, or `404` if not found.

### 5. Update Hotel
- **PUT** `/api/hotels/:id`
- **Content-Type:** `multipart/form-data`
- **Form Fields:** `title`, `description`, `address`, `latitude`, `longitude`, `price`, and optional `image` (preserves existing image if omitted; removes old file when replaced).
- **Response:** `200 OK` with updated hotel object.

### 6. Delete Hotel
- **DELETE** `/api/hotels/:id`
- Deletes the hotel record from PostgreSQL and removes its associated image file from `server/uploads/`.
- **Response:** `200 OK` with `{ "success": true, "message": "Hotel deleted successfully.", "data": { "id": 1 } }`.
