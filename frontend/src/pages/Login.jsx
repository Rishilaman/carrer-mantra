import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
import { Shield, Loader2, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';

function Login({ onLogin, onAdminLogin }) {
  // const navigate = useNavigate(); // REMOVED: Caused crash because no Router context exists
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'student',
    phoneNumber: ''
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (isLogin) {
        // LOGIN
        const response = await axios.post('/api/auth/login', {
          email: formData.email,
          password: formData.password
        });

        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLogin(response.data.user);
        // navigate('/dashboard'); // REMOVED

      } else {
        // SIGNUP
        const response = await axios.post('/api/auth/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          phoneNumber: formData.phoneNumber
        });

        // Direct Login after Signup (OTP Disabled)
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLogin(response.data.user);
        // navigate('/dashboard'); // REMOVED
        alert("Account created successfully!");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Authentication failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 p-4">
      <div className="w-full max-w-md">
        {/* LOGO */}
        <div className="text-center mb-6">
          <img src="/logo.svg" alt="Career Mantra AI" className="w-24 h-24 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white">Career Mantra AI</h1>
          <p className="text-blue-200 text-sm">
            Your Intelligent Career Companion
          </p>
        </div>

        {/* CARD */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">

          {/* TOGGLE */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => { setIsLogin(true); setError(""); }}
              className={`flex-1 py-2 rounded-lg ${isLogin
                ? "bg-purple-600 text-white"
                : "text-white/70"
                }`}
            >
              Login
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(""); }}
              className={`flex-1 py-2 rounded-lg ${!isLogin
                ? "bg-purple-600 text-white"
                : "text-white/70"
                }`}
            >
              Sign Up
            </button>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-3">

            {!isLogin && (
              <>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 rounded-lg bg-white/10 text-white placeholder-white/50 border border-white/10 focus:border-purple-500 outline-none"
                />

                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 rounded-lg bg-white/10 text-white placeholder-white/50 border border-white/10 focus:border-purple-500 outline-none"
                />

                <div className="relative">
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/10 text-white border border-white/10 focus:border-purple-500 outline-none appearance-none"
                  >
                    <option value="student" className="text-gray-900">Sign up as Student</option>
                    <option value="recruiter" className="text-gray-900">Sign up as Recruiter</option>
                  </select>
                </div>
              </>
            )}

            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              className="w-full px-4 py-2 rounded-lg bg-white/10 text-white"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  })
                }
                required
                className="w-full px-4 py-2 rounded-lg bg-white/10 text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-white/60"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            {error && (
              <div className="text-red-300 text-sm">{error}</div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white flex justify-center"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : isLogin ? "Login" : "Create Account"}
            </button>
          </form>

          {/* Admin Login Button */}
          <div className="mt-6 pt-4 border-t border-white/20">
            <button
              onClick={onAdminLogin}
              className="w-full flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 rounded-lg text-white transition-colors"
            >
              <Shield className="w-4 h-4" />
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
