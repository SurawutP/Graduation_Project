# Air Quality Management System - API Documentation

## Base URL
```
http://localhost:3001/api
```

## Authentication
Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Response Format
All responses follow this format:
```json
{
  "success": true/false,
  "message": "Response message in Thai",
  "data": {} // Response data (optional)
}
```

---

# Authentication Endpoints

## 1. Register User
**POST** `/auth/register`

### Description
ลงทะเบียนผู้ใช้ใหม่ในระบบ

### Request Body
```json
{
  "fullname": "string (required) - ชื่อเต็มของผู้ใช้",
  "username": "string (required) - ชื่อผู้ใช้ (unique)",
  "password": "string (required) - รหัสผ่าน (ขั้นต่ำ 6 ตัวอักษร)"
}
```

### Response
**Success (201)**
```json
{
  "success": true,
  "message": "ลงทะเบียนสำเร็จ",
  "data": {
    "id": 1,
    "fullname": "John Doe",
    "username": "john_doe"
  }
}
```

**Error (400)**
```json
{
  "success": false,
  "message": "กรุณากรอกข้อมูลให้ครบถ้วน"
}
```

---

## 2. User Login
**POST** `/auth/login`

### Description
เข้าสู่ระบบและรับ JWT token

### Request Body
```json
{
  "username": "string (required) - ชื่อผู้ใช้",
  "password": "string (required) - รหัสผ่าน"
}
```

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "เข้าสู่ระบบสำเร็จ",
  "data": {
    "token": "jwt_token_here",
    "officer": {
      "id": 1,
      "fullname": "John Doe",
      "username": "john_doe"
    }
  }
}
```

**Error (401)**
```json
{
  "success": false,
  "message": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"
}
```

---

## 3. Get User Profile
**GET** `/auth/profile`

### Description
ดึงข้อมูลโปรไฟล์ของผู้ใช้ที่ล็อกอินอยู่

### Headers
```
Authorization: Bearer <jwt_token>
```

### Response
**Success (200)**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "fullname": "John Doe",
    "username": "john_doe",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 4. Change Password
**PUT** `/auth/change-password`

### Description
เปลี่ยนรหัสผ่านของผู้ใช้

### Headers
```
Authorization: Bearer <jwt_token>
```

### Request Body
```json
{
  "oldPassword": "string (required) - รหัสผ่านเก่า",
  "newPassword": "string (required) - รหัสผ่านใหม่ (ขั้นต่ำ 6 ตัวอักษร)"
}
```

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "เปลี่ยนรหัสผ่านสำเร็จ"
}
```

---

# Data Management Endpoints

## 1. Get PM2.5 Data
**GET** `/pm25`

### Description
ดึงข้อมูล PM2.5 จากทุกพื้นที่

### Response
**Success (200)**
```json
[
  {
    "id": 1,
    "lat": "13.7563",
    "lng": "100.5018",
    "location_name": "Bangkok",
    "area_rail": "5.0",
    "measure_time": "2024-01-01T12:00:00.000Z",
    "pm25_min": 25.5,
    "pm25_max": 45.8
  }
]
```

---

## 2. Save Data
**POST** `/save-data`

### Description
บันทึกข้อมูลพื้นที่, แบบจำลอง, และข้อมูลการแพร่กระจาย

### Request Body
```json
{
  "area": {
    "lat": "number (required) - ละติจูด",
    "lng": "number (required) - ลองจิจูด", 
    "location_name": "string (required) - ชื่อสถานที่",
    "area_rail": "string (required) - ขอบเขตพื้นที่",
    "measure_time": "datetime (required) - เวลาการวัด",
    "created_at": "datetime (required) - เวลาที่สร้างข้อมูล"
  },
  "box_model": {
    "officer_id": "number (required) - ID ของเจ้าหน้าที่",
    "pm25_min": "number (required) - ค่า PM2.5 ต่ำสุด",
    "pm25_max": "number (required) - ค่า PM2.5 สูงสุด",
    "stability_class": "string (required) - คลาสเสถียรภาพ",
    "created_at": "datetime (required)"
  },
  "dispersion_area": {
    "max_distance": "number (required) - ระยะทางสูงสุด",
    "red_zone": "string (required) - ขอบเขตเขตสีแดง",
    "green_zone": "string (required) - ขอบเขตเขตสีเขียว",
    "orange_zone": "string (required) - ขอบเขตเขตสีส้ม",
    "created_at": "datetime (required)"
  },
  "open_meteo": {
    "officer_id": "number (required) - ID ของเจ้าหน้าที่",
    "record_datetime": "datetime (required) - เวลาการบันทึก",
    "avg_wind_speed": "number (required) - ความเร็วลมเฉลี่ย",
    "wind_direction": "number (required) - ทิศทางลม",
    "mixing_height": "number (required) - ความสูงการผสม",
    "cloud_cover": "number (required) - ปริมาณเมฆ",
    "diffuse_radiation": "number (required) - รังสีกระจาย",
    "created_at": "datetime (required)"
  }
}
```

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "Data saved successfully",
  "data": {
    "area_id": 5
  }
}
```

---

## 3. Update Area
**PUT** `/update-area/:id`

### Description
แก้ไขข้อมูลพื้นที่

### URL Parameters
- `id` (number, required) - ID ของพื้นที่

### Request Body
```json
{
  "lat": "number (required) - ละติจูดใหม่",
  "lng": "number (required) - ลองจิจูดใหม่",
  "location_name": "string (required) - ชื่อสถานที่ใหม่",
  "area_rail": "string (required) - ขอบเขตพื้นที่ใหม่",
  "measure_time": "datetime (required) - เวลาการวัดใหม่"
}
```

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "Area updated",
  "data": {
    "affectedRows": 1
  }
}
```

---

## 4. Delete Area
**DELETE** `/delete-area/:id`

### Description
ลบข้อมูลพื้นที่และข้อมูลที่เกี่ยวข้องทั้งหมด

### URL Parameters
- `id` (number, required) - ID ของพื้นที่

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "Area deleted",
  "data": {
    "affectedRows": 1
  }
}
```

---

# Officer Management Endpoints
*🔒 All endpoints require authentication*

## 1. Get All Officers
**GET** `/officers`

### Headers
```
Authorization: Bearer <jwt_token>
```

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "ดึงข้อมูลเจ้าหน้าที่ทั้งหมดสำเร็จ",
  "data": [
    {
      "id": 1,
      "fullname": "John Doe",
      "username": "john_doe",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

## 2. Get Officer by ID
**GET** `/officers/:id`

### Headers
```
Authorization: Bearer <jwt_token>
```

### URL Parameters
- `id` (number, required) - ID ของเจ้าหน้าที่

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "ดึงข้อมูลเจ้าหน้าที่สำเร็จ",
  "data": {
    "id": 1,
    "fullname": "John Doe", 
    "username": "john_doe",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 3. Create Officer
**POST** `/officers`

### Headers
```
Authorization: Bearer <jwt_token>
```

### Request Body
```json
{
  "fullname": "string (required) - ชื่อเต็มของเจ้าหน้าที่",
  "username": "string (required) - ชื่อผู้ใช้ (unique)",
  "password": "string (required) - รหัสผ่าน (ขั้นต่ำ 6 ตัวอักษร)"
}
```

### Response
**Success (201)**
```json
{
  "success": true,
  "message": "สร้างเจ้าหน้าที่สำเร็จ",
  "data": {
    "id": 2,
    "fullname": "Jane Smith",
    "username": "jane_smith"
  }
}
```

---

## 4. Update Officer
**PUT** `/officers/:id`

### Headers
```
Authorization: Bearer <jwt_token>
```

### URL Parameters
- `id` (number, required) - ID ของเจ้าหน้าที่

### Request Body
```json
{
  "fullname": "string (required) - ชื่อเต็มใหม่",
  "username": "string (required) - ชื่อผู้ใช้ใหม่",
  "password": "string (optional) - รหัสผ่านใหม่ (ถ้าต้องการเปลี่ยน)"
}
```

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "แก้ไขข้อมูลเจ้าหน้าที่สำเร็จ"
}
```

---

## 5. Delete Officer
**DELETE** `/officers/:id`

### Headers
```
Authorization: Bearer <jwt_token>
```

### URL Parameters
- `id` (number, required) - ID ของเจ้าหน้าที่

### Response
**Success (200)**
```json
{
  "success": true,
  "message": "ลบเจ้าหน้าที่สำเร็จ"
}
```

**Error (400) - Cannot delete self**
```json
{
  "success": false,
  "message": "ไม่สามารถลบบัญชีของตัวเองได้"
}
```

---

# Common Error Responses

## 400 Bad Request
```json
{
  "success": false,
  "message": "กรุณากรอกข้อมูลให้ครบถ้วน"
}
```

## 401 Unauthorized
```json
{
  "success": false,
  "message": "ไม่มีสิทธิ์เข้าถึง"
}
```

## 404 Not Found
```json
{
  "success": false,
  "message": "ไม่พบข้อมูลที่ต้องการ"
}
```

## 500 Internal Server Error
```json
{
  "success": false,
  "message": "เกิดข้อผิดพลาดในเซิร์ฟเวอร์"
}
```

---

# Example Usage

## Authentication Flow
```bash
# 1. Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": "John Doe",
    "username": "john_doe", 
    "password": "password123"
  }'

# 2. Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "password123"
  }'

# 3. Access protected endpoint
curl -X GET http://localhost:3001/api/auth/profile \
  -H "Authorization: Bearer <your_jwt_token>"
```

## Data Management
```bash
# Get PM2.5 data
curl -X GET http://localhost:3001/api/pm25

# Save new data
curl -X POST http://localhost:3001/api/save-data \
  -H "Content-Type: application/json" \
  -d '{
    "area": {
      "lat": 13.7563,
      "lng": 100.5018,
      "location_name": "Bangkok",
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
      "red_zone": "high pollution zone",
      "green_zone": "safe zone", 
      "orange_zone": "moderate zone",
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