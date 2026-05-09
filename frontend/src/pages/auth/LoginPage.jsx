import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { id: 'intern', icon: 'school', label: 'Intern' },
  { id: 'hr', icon: 'business', label: 'HR' },
  { id: 'pmo', icon: 'assignment', label: 'PMO' },
  { id: 'admin', icon: 'security', label: 'Admin' },
];

const ROLE_HOME = {
  intern: '/intern/dashboard',
  hr: '/hr/dashboard',
  pmo: '/pmo/dashboard',
  admin: '/admin/dashboard',
};

const DEMO_CREDENTIALS = [
  {
    title: 'Admin Login',
    email: 'admin@movicloudlabs.com',
    password: 'Admin@123',
    borderClass: 'border-purple-200',
    bgClass: 'bg-purple-50',
    iconClass: 'text-purple-500'
  },
  {
    title: 'HR Login',
    email: 'hr@movicloudlabs.com',
    password: 'HR@123456',
    borderClass: 'border-blue-200',
    bgClass: 'bg-blue-50',
    iconClass: 'text-blue-500'
  },
  {
    title: 'PMO Login',
    email: 'pmo@movicloudlabs.com',
    password: 'PMO@12345',
    borderClass: 'border-teal-200',
    bgClass: 'bg-teal-50',
    iconClass: 'text-teal-500'
  },
  {
    title: 'Intern Login',
    email: 'intern@movicloudlabs.com',
    password: 'Intern@123',
    borderClass: 'border-indigo-200',
    bgClass: 'bg-[#f8f9fe]',
    iconClass: 'text-indigo-500'
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) {
      toast.error('Please select a role first');
      return;
    }

    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    if (!password.trim()) {
      toast.error('Please enter your password');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      const role = user?.role?.toLowerCase?.() || "";
      navigate(ROLE_HOME[role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 overflow-y-auto bg-center bg-no-repeat custom-scrollbar"
      style={{
        backgroundImage: "url('/assets/login-background.png')",
        backgroundSize: 'auto',
      }}
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="w-full max-w-md">
        {/* Gradient Header */}
        <div className="relative mb-8">
          <div
            className="rounded-t-2xl p-8 flex flex-col items-center"
            style={{
              background: 'linear-gradient(to right, #8059fa 0%, #9c3fed 48%, #32bcc8 52%, #41b8a9 100%)',
            }}
          >
            {/* Logo Container */}
            <div className="w-20 h-20 bg-white rounded-[1.25rem] flex items-center justify-center mb-4 shadow-md p-2">
              <img src="/assets/logo_ai.png" alt="AI Platform" className="w-full h-full object-contain" />
            </div>

            {/* Header Text */}
            <h1 className="text-white text-2xl font-bold text-center">Welcome Back</h1>
            <p className="text-white text-sm mt-1 opacity-90">Powered by MoviCloud Labs</p>
          </div>

          {/* Main Card */}
          <div className="bg-white rounded-b-2xl shadow-2xl p-8 relative">
            {/* Role Selector */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-700 mb-4">
                Select Your Role
              </label>

              <div className="grid grid-cols-2 gap-3">
                {ROLES.map(({ id, icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedRole(id)}
                    className={`flex flex-col items-center justify-center py-4 px-3 rounded-xl transition-all border-1.5 ${selectedRole === id
                      ? 'bg-white border-blue-500 border-2'
                      : 'bg-gray-50 border-gray-200 hover:bg-white hover:border-gray-300'
                      }`}
                  >
                    <svg
                      className={`w-6 h-6 mb-2 ${selectedRole === id ? 'text-blue-600' : 'text-gray-600'
                        }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      {icon === 'school' && (
                        <>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                        </>
                      )}
                      {icon === 'business' && (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      )}
                      {icon === 'assignment' && (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                      )}
                      {icon === 'security' && (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      )}
                    </svg>
                    <span
                      className={`text-sm font-medium ${selectedRole === id ? 'text-blue-600' : 'text-gray-700'
                        }`}
                    >
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Email Field */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm bg-white"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="mb-3">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Helper Text */}
            <p className="text-xs text-gray-600 mb-6">
              Use the credentials provided by your company to log in.
            </p>

            {/* Sign In Button */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                background: selectedRole
                  ? 'linear-gradient(135deg, #5B5FDE 0%, #4F8BE8 100%)'
                  : '#6366F1',
              }}
              className="w-full text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </>
              )}
            </button>

            {/* Demo Credentials Section */}
            <div className="mt-8 pt-8 border-t border-gray-100">
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100"></div>
                </div>
                <div className="relative flex justify-center text-xs font-medium uppercase tracking-wider">
                  <span className="bg-white px-3 text-gray-400">Demo Credentials</span>
                </div>
              </div>

              <div className="grid gap-3">
                {DEMO_CREDENTIALS.map((cred, idx) => (
                  <div key={idx} className={`border ${cred.borderClass} ${cred.bgClass} p-4 rounded-xl cursor-pointer hover:shadow-sm transition-shadow`}
                    onClick={() => {
                      setEmail(cred.email);
                      setPassword(cred.password);
                      // Derive role from title or email
                      if (cred.title.toLowerCase().includes('admin')) setSelectedRole('admin');
                      else if (cred.title.toLowerCase().includes('hr')) setSelectedRole('hr');
                      else if (cred.title.toLowerCase().includes('pmo')) setSelectedRole('pmo');
                      else if (cred.title.toLowerCase().includes('intern')) setSelectedRole('intern');
                      
                      toast.success(`${cred.title} profile selected`);
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-[15px] font-semibold text-gray-900">
                        {cred.title}
                      </h4>
                      <svg className={`w-4 h-4 ${cred.iconClass}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div>
                        <span className="text-gray-500">Email: </span>
                        <span className="text-[#3b5b8c]">{cred.email}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Password: </span>
                        <span className="text-[#3b5b8c]">{cred.password}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Text */}
            <p className="text-xs text-gray-500 text-center mt-6">
              Secure authentication powered by industry standards
            </p>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
