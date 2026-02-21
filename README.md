# Attendance Live Suite (Full Stack)

यह एक अलग, नया full-stack project है जिसमें:
- **Backend:** Node.js + Express + Socket.IO REST API
- **Web Frontend:** React.js (Vite)
- **Mobile Frontend:** React Native (Expo)

सभी clients में login है, और login के बाद यह live dashboard दिखता है:
- Total Working Days
- Present Days
- Attendance Percentage

`POST /api/attendance` होते ही dashboard live refresh होता है (Socket.IO event के through).

## Project Structure

```text
attendance-live-suite/
  backend/
  web/
  mobile/
```

## Demo Credentials

- `asha / 123456`
- `ravi / 123456`

## 1) Backend Run

```bash
cd /Users/akashyadav/Documents/Java_Project/Attendence_Management_System_OOPS/attendance-live-suite/backend
cp .env.example .env
npm install
npm run dev
```

Backend default URL: `http://localhost:8081`

## 2) Web Run

```bash
cd /Users/akashyadav/Documents/Java_Project/Attendence_Management_System_OOPS/attendance-live-suite/web
cp .env.example .env
npm install
npm run dev
```

Web default URL: `http://localhost:5173`

## 3) Mobile Run (Expo)

```bash
cd /Users/akashyadav/Documents/Java_Project/Attendence_Management_System_OOPS/attendance-live-suite/mobile
cp .env.example .env
npm install
npm start
```

Important:
- Emulator/device पर `EXPO_PUBLIC_API_URL` में backend की reachable IP डालें.
- Example: `http://192.168.1.20:8081`

## Backend API Endpoints

- `POST /api/auth/login`
  - body: `{ "username": "asha", "password": "123456" }`
- `GET /api/attendance` (Bearer token required)
- `GET /api/attendance/summary` (Bearer token required)
- `POST /api/attendance` (Bearer token required)
  - body: `{ "date": "2026-02-21", "status": "PRESENT" }`

## Realtime Event

Socket event sent by backend:
- `attendance:update`

Clients इस event को सुनकर dashboard cards और records instantly update करते हैं.
