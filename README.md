# 🏛️ MCD Complaint Management System

Full-stack complaint portal with **React frontend**, **Express + Mongoose backend**, and **VAPI voice agent** integration.

---

## 📁 Project Structure

```
mcd-app/
├── backend/
│   ├── models/
│   │   └── Complaint.js        ← Mongoose schema
│   ├── controllers/
│   │   └── complaintController.js
│   ├── routes/
│   │   └── complaints.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Header.js
    │   ├── pages/
    │   │   ├── FileComplaint.js
    │   │   ├── CheckStatus.js
    │   │   └── Dashboard.js
    │   ├── services/
    │   │   └── api.js          ← axios API calls
    │   ├── App.js
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## 🚀 Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (local or MongoDB Atlas)

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env and add your MongoDB URI

npm start       # production
# or
npm run dev     # with nodemon (auto-restart)
```

**.env file:**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/mcd_complaints
# For Atlas: mongodb+srv://username:password@cluster.mongodb.net/mcd_complaints
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The React app will run on `http://localhost:3000` and proxy API calls to `http://localhost:5000`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/complaints` | Create new complaint |
| GET | `/api/complaints` | Get all complaints (with filters) |
| GET | `/api/complaints/:id` | Get complaint by ID |
| PATCH | `/api/complaints/:id/status` | Update complaint status |
| GET | `/api/health` | Health check |

### POST /api/complaints
**Request body:**
```json
{
  "issue_type": "garbage",
  "location": "Near Lal Kuan Metro, Shahdara",
  "description": "Garbage not collected for 3 days",
  "contact_number": "9876543210"
}
```
**Response:**
```json
{
  "success": true,
  "complaint_id": "MCD-2024-AB12CD",
  "department": "Sanitation Department",
  "status": "registered",
  "created_at": "2024-06-15T10:30:00.000Z"
}
```

### PATCH /api/complaints/:id/status
```json
{ "status": "resolved" }
```
Valid statuses: `registered` | `under_review` | `in_progress` | `resolved` | `rejected`

---

## 🎤 VAPI Agent Integration

Connect your VAPI agent to this backend using these tool URLs:

**Tool 1 — create_complaint:**
```
POST https://your-domain.com/api/complaints
```

**Tool 2 — get_complaint_status:**
```
GET https://your-domain.com/api/complaints/{complaint_id}
```

See the VAPI setup guide for full system prompt and function definitions.

---

## 🌐 Deploying to Production

### Backend (Railway / Render)
1. Push to GitHub
2. Connect repo to Railway or Render
3. Set environment variables: `MONGO_URI`, `PORT`
4. Deploy!

### Frontend (Vercel / Netlify)
1. Build: `npm run build`
2. Deploy `build/` folder
3. Update `proxy` in `package.json` to your deployed backend URL
   OR set `REACT_APP_API_URL` env variable and update `src/services/api.js`

### Expose locally with ngrok (for VAPI testing)
```bash
ngrok http 5000
# Copy the https URL → use as your VAPI tool server_url
```
