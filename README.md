# 🚀 Attendance Live Suite (Full Stack)

Attendance Live Suite is a modern full-stack attendance management system with real-time dashboard updates.

It consists of:

- 🖥 **Backend:** Node.js + Express + Socket.IO (REST API)
- 🌐 **Web Frontend:** React.js (Vite)
- 📱 **Mobile Frontend:** React Native (Expo)

All clients require login authentication.  
After login, users can access a **live dashboard** displaying:

- Total Working Days
- Present Days
- Attendance Percentage

Whenever a new attendance record is created using `POST /api/attendance`, all connected clients instantly refresh via a Socket.IO event.

---

## 📁 Project Structure

```
attendance-live-suite/
  backend/
  web/
  mobile/
```

---

## 🔐 Demo Credentials

Use the following credentials for testing:

- **Username:** asha  
  **Password:** 123456  

- **Username:** ravi  
  **Password:** 123456  

---

# ⚙️ Setup & Installation

---

## 1️⃣ Run Backend

```bash
cd attendance-live-suite/backend
cp .env.example .env
npm install
npm run dev
```

Default Backend URL:

```
http://localhost:8081
```

---

## 2️⃣ Run Web Application

```bash
cd attendance-live-suite/web
cp .env.example .env
npm install
npm run dev
```

Default Web URL:

```
http://localhost:5173
```

---

## 3️⃣ Run Mobile App (Expo)

```bash
cd attendance-live-suite/mobile
cp .env.example .env
npm install
npm start
```

### ⚠ Important for Mobile

On emulator or physical device, update:

```
EXPO_PUBLIC_API_URL
```

Set it to your backend's reachable IP address.

Example:

```
http://192.168.1.20:8081
```

---

# 🔌 Backend API Endpoints

### 🔑 Authentication

**POST** `/api/auth/login`

Request Body:

```json
{
  "username": "asha",
  "password": "123456"
}
```

---

### 📋 Attendance APIs

**GET** `/api/attendance`  
➡ Requires Bearer Token

**GET** `/api/attendance/summary`  
➡ Requires Bearer Token

**POST** `/api/attendance`  
➡ Requires Bearer Token  

Request Body:

```json
{
  "date": "2026-02-21",
  "status": "PRESENT"
}
```

---

# ⚡ Realtime Updates

Backend emits the following Socket.IO event:

```
attendance:update
```

All connected clients listen for this event and automatically update:

- Dashboard summary cards
- Attendance records

This ensures a fully real-time experience across web and mobile platforms.

---

# 🛠 Tech Stack

- Node.js
- Express.js
- Socket.IO
- React.js (Vite)
- React Native (Expo)
- JWT Authentication

---

# ✨ Features

- Secure Login Authentication
- Real-time Dashboard Updates
- REST API Architecture
- Cross-platform (Web + Mobile)
- Clean Modular Project Structure

---

# 📌 Notes

- Make sure backend is running before starting web or mobile.
- Ensure correct API URL configuration in `.env` files.
- Use proper Bearer token for protected endpoints.

---

# 👨‍💻 Author

Akash Yadav  
Full Stack Developer | AI Trainer | DSA Enthusiast

---

⭐ If you like this project, consider giving it a star!