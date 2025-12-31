import { useState, useEffect } from "react";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Dashboard from "./pages/Dashboard";
import ChatInterface from "./components/ChatInterface";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import RoadmapGenerator from "./components/RoadmapGenerator";
import JobBoard from "./components/JobBoard";
import RecruiterDashboard from "./components/RecruiterDashboard";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import { Menu, X } from "lucide-react";

function App() {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [activeSession, setActiveSession] = useState("new");
  const [sessions, setSessions] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  // ✅ Load user from localStorage on refresh
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedAdmin = localStorage.getItem("admin");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else if (savedAdmin) {
      setAdmin(JSON.parse(savedAdmin));
    }
    setLoading(false);
  }, []);

  // ✅ Login handler
  const handleLogin = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setCurrentPage("dashboard");
  };

  // ✅ Admin login handler
  const handleAdminLogin = (adminData) => {
    setAdmin(adminData);
    setShowAdminLogin(false);
  };

  // ✅ Show admin login
  const showAdminLoginPage = () => {
    setShowAdminLogin(true);
  };

  // ✅ Back to user login
  const backToUserLogin = () => {
    setShowAdminLogin(false);
  };

  // ✅ LOGOUT (THIS IS THE KEY)
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);           // 🔥 triggers Login page
    setCurrentPage("dashboard");
  };

  // ✅ Admin logout
  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    setAdmin(null);
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
    setIsSidebarOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  // ✅ SINGLE SOURCE OF TRUTH FOR LOGIN
  if (admin) {
    return <AdminDashboard admin={admin} onLogout={handleAdminLogout} />;
  }

  if (showAdminLogin) {
    return <AdminLogin onAdminLogin={handleAdminLogin} onBackToUser={backToUserLogin} />;
  }

  if (!user) {
    return <Login onLogin={handleLogin} onAdminLogin={showAdminLoginPage} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900">

      {/* Mobile menu */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white/10 rounded-lg text-white"
      >
        {isSidebarOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed lg:relative inset-y-0 left-0 z-40 transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 transition-transform`}
      >
        <Sidebar
          active={currentPage}
          user={user}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">

        {/* Chat - Full height, no footer, internal scroll */}
        {currentPage === "chat" ? (
          <main className="flex-1 flex flex-col overflow-hidden">
            <ChatInterface sessionId={activeSession} />
          </main>
        ) : (
          /* Other Pages - Scrollable container with Sticky Footer */
          <main className="flex-1 overflow-y-auto flex flex-col">
            <div className="flex-1">
              {currentPage === "dashboard" && (
                <Dashboard user={user} onNavigate={navigateTo} onLogout={handleLogout} />
              )}
              {currentPage === "resume" && <ResumeAnalyzer />}
              {currentPage === "roadmap" && <RoadmapGenerator />}
              {currentPage === "job-board" && <JobBoard user={user} />}
              {currentPage === "recruiter-dashboard" && <RecruiterDashboard />}
            </div>
            <Footer user={user} />
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
