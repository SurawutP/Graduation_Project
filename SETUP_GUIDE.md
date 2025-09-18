# Air Quality Management System - Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- MySQL Database
- npm or yarn package manager

## Database Setup

### 1. Create Database
```sql
CREATE DATABASE air_quality_db;
USE air_quality_db;
```

### 2. Required Tables
The system expects the following tables to exist:

```sql
-- Officers table
CREATE TABLE officers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fullname VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Area table
CREATE TABLE area (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lat DECIMAL(10, 6) NOT NULL,
  lng DECIMAL(10, 6) NOT NULL,
  location_name VARCHAR(255) NOT NULL,
  area_rail VARCHAR(100),
  measure_time DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Open Meteo table
CREATE TABLE open_meteo (
  id INT PRIMARY KEY AUTO_INCREMENT,
  officer_id INT NOT NULL,
  record_datetime DATETIME NOT NULL,
  avg_wind_speed DECIMAL(5, 2),
  wind_direction DECIMAL(5, 2),
  mixing_height DECIMAL(8, 2),
  cloud_cover DECIMAL(3, 2),
  diffuse_radiation DECIMAL(8, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (officer_id) REFERENCES officers(id)
);

-- Box Model table
CREATE TABLE box_model (
  id INT PRIMARY KEY AUTO_INCREMENT,
  officer_id INT NOT NULL,
  area_id INT NOT NULL,
  pm25_min DECIMAL(8, 2),
  pm25_max DECIMAL(8, 2),
  stability_class VARCHAR(10),
  open_meteo_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (officer_id) REFERENCES officers(id),
  FOREIGN KEY (area_id) REFERENCES area(id),
  FOREIGN KEY (open_meteo_id) REFERENCES open_meteo(id)
);

-- Dispersion Area table
CREATE TABLE dispersion_area (
  id INT PRIMARY KEY AUTO_INCREMENT,
  box_model_id INT NOT NULL,
  max_distance DECIMAL(10, 2),
  red_zone TEXT,
  green_zone TEXT,
  orange_zone TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (box_model_id) REFERENCES box_model(id)
);
```

## Server Setup

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Environment Configuration
Create `.env` file in the server directory:
```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_database_password
DB_NAME=air_quality_db

JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
```

### 3. Start Server
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3001`

## Client Setup

### 1. Install Dependencies
```bash
cd client
npm install
```

### 2. Start Client
```bash
npm run dev
```

The client will start on `http://localhost:5173`

## Testing the API

### Using Postman
1. Import the provided Postman collection: `Air_Quality_API.postman_collection.json`
2. Set the `base_url` variable to `http://localhost:3001/api`
3. Test the authentication flow first:
   - Register a user
   - Login to get JWT token (automatically saved)
   - Use protected endpoints

### Using curl

#### Authentication Test
```bash
# Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": "Test User",
    "username": "testuser",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

#### Data Management Test
```bash
# Get PM2.5 data
curl -X GET http://localhost:3001/api/pm25

# Save data
curl -X POST http://localhost:3001/api/save-data \
  -H "Content-Type: application/json" \
  -d '{
    "area": {
      "lat": 13.7563,
      "lng": 100.5018,
      "location_name": "Test Location",
      "area_rail": "5.0",
      "measure_time": "2024-01-01T12:00:00.000Z",
      "created_at": "2024-01-01T12:00:00.000Z"
    },
    "box_model": {
      "officer_id": 1,
      "pm25_min": 25.5,
      "pm25_max": 45.8,
      "stability_class": "A",
      "created_at": "2024-01-01T12:00:00.000Z"
    },
    "dispersion_area": {
      "max_distance": 1000,
      "red_zone": "red zone data",
      "green_zone": "green zone data",
      "orange_zone": "orange zone data",
      "created_at": "2024-01-01T12:00:00.000Z"
    },
    "open_meteo": {
      "officer_id": 1,
      "record_datetime": "2024-01-01T12:00:00.000Z",
      "avg_wind_speed": 5.5,
      "wind_direction": 180,
      "mixing_height": 1500,
      "cloud_cover": 0.3,
      "diffuse_radiation": 120.5,
      "created_at": "2024-01-01T12:00:00.000Z"
    }
  }'
```

## Common Issues

### Database Connection Issues
- Ensure MySQL server is running
- Check database credentials in `.env` file
- Verify database and tables exist

### CORS Issues
- Server is configured to allow requests from `http://localhost:5173`
- If using different client port, update CORS configuration in `server.js`

### Authentication Issues
- Ensure JWT_SECRET is set in `.env` file
- Check token expiration time
- Verify token is included in Authorization header: `Bearer <token>`

## File Structure
```
project/
├── server/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── officerController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── db.js
│   │   └── officerModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── officerRoutes.js
│   │   └── routerData.js
│   ├── utils/
│   │   ├── jwtHelper.js
│   │   └── responseHelper.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── page/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
├── API_DOCUMENTATION.md
├── Air_Quality_API.postman_collection.json
└── SETUP_GUIDE.md
```

## Next Steps
1. Set up the database with required tables
2. Configure environment variables
3. Start both server and client
4. Test API endpoints using Postman or curl
5. Access the web application at `http://localhost:5173`

For detailed API documentation, refer to `API_DOCUMENTATION.md`.