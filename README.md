# 🛡️ SURAKSHA — Online Crime Reporting System

## Project Structure

```
AWT Project/
├── online crime reporting system (Fronted)/
│   └── online-crime-reporting-system/     ← React Frontend (Port 3000)
├── online crime reporting system(Backend)/  ← Node/Express Backend (Port 5000)
├── START_PROJECT.bat                        ← Windows me double-click karke start karo
├── start_project.sh                         ← Linux/Mac me bash se start karo
└── README.md
```

---

## ⚡ Quick Start (Windows)

### Step 1 — Prerequisites
- [Node.js](https://nodejs.org) v16+ install hona chahiye
- [MongoDB](https://www.mongodb.com/try/download/community) running hona chahiye (`mongod`)

### Step 2 — Start karo
```
START_PROJECT.bat  ← double-click karo
```
Ya manually:

**Terminal 1 — Backend:**
```bash
cd "online crime reporting system(Backend)"
npm install
node server.js
```

**Terminal 2 — Frontend:**
```bash
cd "online crime reporting system (Fronted)/online-crime-reporting-system"
npm install
npm start
```

---

## 🌐 URLs

| Page | URL |
|------|-----|
| Home | http://localhost:3000 |
| Citizen Login | http://localhost:3000/login |
| Citizen Register | http://localhost:3000/register |
| File Complaint | http://localhost:3000/report |
| Track Complaint | http://localhost:3000/track |
| **Admin Login** | **http://localhost:3000/admin** |
| **Admin Register** | **http://localhost:3000/admin/register** ← NAYA |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |

---

## 🔐 Admin Setup (Pehli Baar)

1. `http://localhost:3000/admin/register` pe jao
2. Officer details bharo (Badge ID, Name, Email, Password, Rank, Department)
3. **Pehla register hone wala officer automatically ADMIN banta hai**
4. Register ke baad automatically admin portal mein redirect hoga
5. Agle baar `http://localhost:3000/admin` se login karo

---

## ✅ Bug Fixes Applied

### Fix 1 — Complaint Submit "Unauthorized" Error
- **File:** `src/services/api.js`
- **Problem:** Anonymous complaints bhi "Not authorized" error de rahe the kyunki token check mandatory tha
- **Fix:** Token optional kiya — logged-in user ka token bheja, anonymous ke liye bina token request

### Fix 2 — Admin Login "Fetch Error"
- **File:** `src/pages/admin/AdminLogin.jsx` + `src/services/api.js`  
- **Problem:** `officerLogin(badge, pass, dept, rank)` call mein arguments galat order mein the — `api.js` function sirf 3 params leta tha
- **Fix:** Call fix kiya `officerLogin(badge, pass, dept)` — rank login mein chahiye nahi

### Fix 3 — Admin Login BadgeId Case Mismatch
- **File:** `src/controllers/authController.js`
- **Problem:** MongoDB mein `adm-001` stored ho lekin login mein `ADM-001` dalo to match nahi hota
- **Fix:** Case-insensitive regex query use ki

### Fix 4 — "General" Department Missing
- **File:** `src/pages/admin/AdminLogin.jsx`
- **Problem:** Officer model mein "General" department hai lekin login page dropdown mein nahi tha
- **Fix:** "General" add kiya

### Fix 5 — Admin Register Page (NAYA)
- **File:** `src/pages/admin/AdminRegister.jsx` *(naya)*
- Backend already `/api/auth/officer/register` endpoint support karta tha, sirf frontend missing tha

---

## 📋 Tech Stack

| Part | Technology |
|------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT (jsonwebtoken) |
| Password | bcryptjs |
| File Upload | Multer |
| Validation | express-validator |

---

## 🗄️ MongoDB

Default connection: `mongodb://localhost:27017/suraksha_db`

Collections created automatically:
- `citizens` — registered users
- `officers` — police officers / admins
- `complaints` — filed complaints
- `otps` — OTP records for password reset
