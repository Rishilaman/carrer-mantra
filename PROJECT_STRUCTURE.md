# 📁 Career Mantra AI - Project Structure

## 🏗️ Clean & Organized Structure

```
Career Mantra AI/
├── 📁 backend/                    # Node.js Backend
│   ├── 📁 models/                 # MongoDB Models
│   │   ├── Admin.js              # Admin user model
│   │   ├── User.js               # Regular user model
│   │   └── Suggestion.js         # User suggestions model
│   ├── 📁 data/                  # MongoDB data storage (auto-created)
│   ├── .env                      # Environment variables (MongoDB, API keys)
│   ├── .env.example              # Environment template
│   ├── package.json              # Backend dependencies
│   └── server.js                 # Main server file (Express + MongoDB)
│
├── 📁 frontend/                   # React Frontend
│   ├── 📁 src/
│   │   ├── 📁 components/        # Reusable components
│   │   │   ├── ChatInterface.jsx # AI chat component
│   │   │   ├── Footer.jsx        # Footer with suggestions form
│   │   │   ├── ResumeAnalyzer.jsx # Resume analysis tool
│   │   │   ├── RoadmapGenerator.jsx # Career roadmap tool
│   │   │   └── Sidebar.jsx       # Navigation sidebar
│   │   ├── 📁 pages/             # Main pages
│   │   │   ├── AdminDashboard.jsx # Admin panel with CRUD
│   │   │   ├── AdminLogin.jsx    # Admin login page
│   │   │   ├── Dashboard.jsx     # User dashboard
│   │   │   └── Login.jsx         # User login/signup
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Global styles (Tailwind)
│   ├── 📁 public/                # Static assets
│   ├── package.json              # Frontend dependencies
│   ├── tailwind.config.js        # Tailwind CSS config
│   └── vite.config.js            # Vite build config
│
├── README.md                      # Main project documentation
└── QUICK_START.md                # Quick setup guide
```

## 🎯 Key Features

### ✅ **Backend (Node.js + MongoDB)**
- **Authentication**: JWT-based user & admin login
- **AI Integration**: Gemini API for chat, resume analysis, roadmaps
- **File Upload**: OCR for PDF/DOCX resume parsing
- **Admin Panel**: Full CRUD operations for users & suggestions
- **Database**: MongoDB with Mongoose models

### ✅ **Frontend (React + Tailwind)**
- **User Interface**: Modern glassmorphism design
- **Responsive**: Works on mobile, tablet, desktop
- **AI Tools**: Chat, Resume Analyzer, Career Roadmap
- **Admin Dashboard**: User management, suggestion handling
- **Authentication**: Login/signup with form validation

## 🔧 **Configuration Files**

### **Backend Environment (.env)**
```env
# API Keys
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret

# Database
MONGO_URI=mongodb://localhost:27017/career_mantra_ai

# Admin Credentials
ADMIN_USERNAME=superadmin
ADMIN_PASSWORD=SecurePass123!
ADMIN_EMAIL=admin@careermantra.ai

# Server
PORT=3001
```

### **Frontend Build (Vite + Tailwind)**
- **Vite**: Fast development server & build tool
- **Tailwind CSS**: Utility-first styling
- **ESLint**: Code linting and formatting

## 🚀 **Quick Start**

1. **Install Dependencies**:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Setup Environment**:
   - Copy `backend/.env.example` to `backend/.env`
   - Add your Gemini API key and MongoDB URI

3. **Start Development**:
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev

   # Terminal 2 - Frontend  
   cd frontend && npm run dev
   ```

4. **Access Application**:
   - **User App**: http://localhost:5174
   - **Admin Panel**: Click "Admin Login" button
   - **API**: http://localhost:3001

## 📊 **Database Collections**

- **users**: User accounts (name, email, password)
- **admins**: Admin accounts (username, email, password)
- **suggestions**: User feedback (suggestion, email, status)

## 🔐 **Default Admin**

- **Username**: `superadmin`
- **Password**: `SecurePass123!`
- **Access**: Click "Admin Login" on main page

---

**🎉 Clean, organized, and production-ready!**