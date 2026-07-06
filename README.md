# 🗺️ SafeMap

SafeMap is an AI-powered emergency assistance and navigation platform designed to help users quickly access nearby emergency services during critical situations. The application provides real-time location tracking, intelligent route guidance, community hazard reporting, voice assistance, and AI-powered emergency support to improve personal safety.

---

## ✨ Features

- 🚨 One-Tap SOS Emergency Alerts
- 🏥 Find Nearby Hospitals, Police Stations, Fire Stations, Pharmacies, Fuel Stations, and Public Toilets
- 📍 Real-Time GPS Tracking
- 🗺️ Interactive Maps using Leaflet
- 🧭 Turn-by-Turn Navigation
- 🎤 Voice-Controlled Emergency Assistant
- 🤖 AI Emergency Chatbot powered by Google Gemini
- 🔐 JWT Authentication & Authorization
- 🩺 Medical ID with QR Code Generation
- 📱 Live Location Sharing using WebSockets
- 📩 SMS Emergency Notifications using Twilio
- ⚡ Redis Caching for Faster API Responses
- 📦 BullMQ Background Job Processing
- 🌍 Community Hazard Reporting
- 🔥 Hazard Heatmap Visualization
- 📶 Offline Support using Service Workers
- 🧪 Automated Testing with Jest
- 🚀 CI/CD using GitHub Actions

---

# 🏗️ System Architecture

```
Frontend (React + TypeScript)
            │
            ▼
     Express REST API
            │
 ┌──────────┼───────────┐
 ▼          ▼           ▼
PostgreSQL  Redis     BullMQ
(PostGIS)   Cache     Queue
 │                      │
 ▼                      ▼
Geospatial         Twilio SMS
Queries

            │
            ▼
      Socket.IO Server
            │
            ▼
 Real-Time Location Sharing

            │
            ▼
      Google Gemini AI
```

---

# 🛠️ Tech Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Leaflet
- Socket.io Client
- Axios

## Backend

- Node.js
- Express.js
- TypeScript

## Database

- PostgreSQL
- PostGIS

## Caching

- Redis

## Background Processing

- BullMQ

## Authentication

- JWT
- bcrypt

## AI

- Google Gemini API

## Maps & Navigation

- Leaflet
- OpenStreetMap
- OSRM Routing

## Communication

- Socket.IO
- Twilio SMS

## DevOps

- Docker
- GitHub Actions

---

# 📂 Project Structure

```
SafeMap
│
├── frontend
│   ├── src
│   ├── components
│   ├── hooks
│   ├── services
│   └── public
│
├── backend
│   ├── src
│   │   ├── routes
│   │   ├── services
│   │   ├── socket
│   │   ├── db
│   │   └── tests
│   │
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/yourusername/SafeMap.git
```

```bash
cd SafeMap
```

---

## Install Dependencies

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

---

# ▶️ Run with Docker

Start PostgreSQL and Redis

```bash
docker-compose up -d
```

---

# ▶️ Start Backend

```bash
cd backend
npm run dev
```

---

# ▶️ Start Frontend

```bash
cd frontend
npm run dev
```

Application runs at

```
Frontend
http://localhost:5173

Backend
http://localhost:3000
```

---

# 🔑 Environment Variables

Create a `.env` file inside the backend folder.

```env
DATABASE_URL=postgresql://admin:password@localhost:5432/safemap

REDIS_URL=redis://localhost:6379

JWT_SECRET=your_secret

TWILIO_ACCOUNT_SID=

TWILIO_AUTH_TOKEN=

TWILIO_PHONE=

TEST_PHONE=

GEMINI_API_KEY=

PORT=3000
```

---

# 📸 Screenshots

Add screenshots of:

- Login Page
- Interactive Map
- SOS Panel
- Voice Assistant
- AI Chatbot
- Medical ID QR Code
- Hazard Reporting
- Navigation Screen

---

# 📈 Future Improvements

- Mobile Application
- Push Notifications
- Emergency Contact Management
- Accident Detection using Sensors
- AI Risk Prediction
- Multi-language Voice Assistant
- Disaster Alert Integration
- Wearable Device Support

---

# 🧪 Testing

Run backend tests

```bash
npm test
```

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository

2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit changes

```bash
git commit -m "Add new feature"
```

4. Push changes

```bash
git push origin feature-name
```

5. Open a Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👩‍💻 Author

**Abhirami Nair**

GitHub: https://github.com/abhiraminair2004

LinkedIn: *(Add your LinkedIn profile here)*
