import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch } from '../../app/hooks';
import { setCredentials } from '../../features/identity/authSlice';
import { useLoginMutation } from '../../features/identity/identityApi';
import { getRoleDashboard } from '../../components/auth/ProtectedRoute';
import { useToast } from '../../components/common/Toast';
import { BrandLogo } from '../../components/common/BrandLogo';
import { setActiveCampusRole } from '../../components/campus/CampusTypes';
import {
  GraduationCap,
  Briefcase,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  PhoneCall,
  X,
  Mail,
  User,
  Sparkles,
} from 'lucide-react';

interface LoginPageProps {
  onSuccess?: () => void;
}

type LoginTab = 'STUDENT' | 'FACULTY' | 'ADMIN';

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const [loginApi, { isLoading: isLoggingIn }] = useLoginMutation();

  // Active login tab: 'STUDENT' or 'FACULTY' (and optional 'ADMIN')
  const location = useLocation();
  const fromPath = (location.state as any)?.from?.pathname;

  // Active login tab: 'STUDENT', 'FACULTY', or 'ADMIN' based on source
  const [activeTab, setActiveTab] = useState<LoginTab>(() => {
    if (fromPath?.startsWith('/admin')) return 'ADMIN';
    if (fromPath?.startsWith('/teacher') || fromPath?.startsWith('/deptment')) return 'FACULTY';
    return 'STUDENT';
  });

  // Input states
  const [studentId, setStudentId] = useState('');
  const [facultyEmail, setFacultyEmail] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Help & recovery modal
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Tab change handler
  const handleTabSwitch = (tab: LoginTab) => {
    setActiveTab(tab);
    setPassword('');
  };

  // Perform login submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const identifier =
      activeTab === 'STUDENT'
        ? studentId.trim()
        : activeTab === 'FACULTY'
          ? facultyEmail.trim()
          : adminEmail.trim();

    if (!identifier) {
      showToast(
        activeTab === 'STUDENT' ? 'Please enter your Student ID' : 'Please enter your Email',
        'error'
      );
      return;
    }

    if (!password) {
      showToast('Please enter your password', 'error');
      return;
    }

    try {
      // 1. Direct MongoDB database login authentication
      const res = await loginApi({
        emailOrStudentId: identifier,
        emailOrId: identifier,
        password,
      }).unwrap();

      const user = res.user;
      const tokens = res.tokens || {
        accessToken: res.accessToken || 'jwt_token',
        refreshToken: res.refreshToken || '',
      };

      // Determine mapped role and target dashboard based on database values
      let mappedRole: 'CENTRAL_ADMIN' | 'DEPT_ADMIN' | 'TEACHER' | 'STUDENT' = 'STUDENT';
      const rawRole = user.role;
      const deptRole = user.departmentRole;

      if (rawRole === 'CENTRAL_ADMIN') {
        mappedRole = 'CENTRAL_ADMIN';
      } else if (rawRole === 'DEPT_ADMIN' || deptRole === 'HEAD' || deptRole === 'COORDINATOR') {
        mappedRole = 'DEPT_ADMIN';
      } else if (rawRole === 'TEACHER') {
        mappedRole = 'TEACHER';
      } else {
        mappedRole = 'STUDENT';
      }

      // Department short code (e.g. CSE, BBA, ARCH)
      const deptCode = (
        user.departmentCode ||
        res.profile?.departmentId?.shortCode ||
        res.profile?.department?.shortCode ||
        'CSE'
      ).toUpperCase();

      dispatch(
        setCredentials({
          user: {
            _id: user.id || user._id,
            name: user.name,
            email: user.email,
            role: mappedRole,
            departmentRole: user.departmentRole || 'NONE',
            departmentId: user.departmentId,
            departmentCode: deptCode,
            isFirstLogin: user.isFirstLogin,
          },
          tokens: {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
          },
          profile: res.profile,
        })
      );

      // Sync active campus role for portal theme
      if (mappedRole === 'STUDENT') {
        setActiveCampusRole('student');
      } else if (mappedRole === 'TEACHER') {
        setActiveCampusRole('teacher');
      } else if (mappedRole === 'DEPT_ADMIN') {
        setActiveCampusRole('coordinator');
      } else {
        setActiveCampusRole('admin');
      }

      showToast(`Welcome back, ${user.name}!`, 'success');

      if (onSuccess) {
        onSuccess();
      } else {
        if (
          fromPath &&
          (
            (mappedRole === 'CENTRAL_ADMIN' && fromPath.startsWith('/admin')) ||
            (mappedRole === 'DEPT_ADMIN' && fromPath.startsWith('/deptment')) ||
            (mappedRole === 'STUDENT' && fromPath.startsWith('/student')) ||
            (mappedRole === 'TEACHER' && fromPath.startsWith('/teacher'))
          )
        ) {
          navigate(fromPath);
          return;
        }
        const targetDashboard = getRoleDashboard(mappedRole, deptCode);
        navigate(targetDashboard);
      }
    } catch (err: any) {
      console.error('Authentication Error:', err);
      const errMsg =
        err?.data?.message ||
        err?.message ||
        (activeTab === 'STUDENT'
          ? 'Invalid Student ID or password. Please verify credentials.'
          : 'Invalid email or password. Please verify credentials.');
      showToast(errMsg, 'error');
    }
  };

  // 1-Click Fast Fill for quick testing with live accounts
  const handleQuickDemoFill = (type: 'student' | 'faculty' | 'coordinator' | 'admin') => {
    if (type === 'student') {
      setActiveTab('STUDENT');
      setStudentId('0421-2101');
      setPassword('student123');
    } else if (type === 'faculty') {
      setActiveTab('FACULTY');
      setFacultyEmail('riaz.uddin@bu.edu.bd');
      setPassword('teacher123');
    } else if (type === 'coordinator') {
      setActiveTab('FACULTY');
      setFacultyEmail('sadiq.iqbal@bu.edu.bd');
      setPassword('teacher123');
    } else {
      setActiveTab('ADMIN');
      setAdminEmail('admin@dailycampus.edu');
      setPassword('password123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row selection:bg-red-100 selection:text-red-900 font-sans overflow-x-hidden">
      {/* ── LEFT SHOWCASE: Campus Hero Image (Shown on PC/Laptop) ── */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-7/12 relative overflow-hidden bg-slate-950 flex-col justify-between p-8 xl:p-12 min-h-screen select-none">
        {/* Campus Background Image (2nd image provided by user) */}
        <img
          src="/campus_login_hero.jpg"
          alt="Bangladesh University Campus Walkway"
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.05]"
        />

        {/* Cinematic Gradient Overlays for readable text */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-black/30 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-950/35 pointer-events-none" />

        {/* Top Floating Badge */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-white shadow-lg">
            <div className="w-8 h-8 rounded-full bg-white p-1 flex items-center justify-center">
              <BrandLogo className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="text-xs font-bold tracking-tight text-white block leading-tight">
                Bangladesh University
              </span>
              <span className="text-[10px] text-red-200 font-mono tracking-wider font-semibold">
                ESTABLISHED 2001 • DHAKA
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/90 backdrop-blur-sm text-white text-[11px] font-bold tracking-wide shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>Academic Operating System</span>
          </div>
        </div>

        {/* Bottom Hero Narrative */}
        <div className="relative z-10 space-y-4 max-w-xl text-white">
          <div className="inline-block px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300">
            Smart University Portal 2026
          </div>
          <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-white drop-shadow-md">
            Empowering Minds, Shaping Tomorrow's Leaders
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed drop-shadow">
            Unified digital ecosystem for Bangladesh University students, distinguished faculty members, and academic administration.
          </p>

          {/* Highlights Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded p-3 text-center">
              <div className="text-xl font-black text-white">5,000+</div>
              <div className="text-[10px] text-slate-300 uppercase font-bold tracking-wider mt-0.5">Students</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded p-3 text-center">
              <div className="text-xl font-black text-white">250+</div>
              <div className="text-[10px] text-slate-300 uppercase font-bold tracking-wider mt-0.5">Faculty</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded p-3 text-center">
              <div className="text-xl font-black text-emerald-400">100%</div>
              <div className="text-[10px] text-slate-300 uppercase font-bold tracking-wider mt-0.5">Automated OS</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT DETAILS & FORM: Slides smoothly from right to left ── */}
      <div className="w-full lg:w-1/2 xl:w-5/12 flex flex-col justify-between min-h-screen bg-slate-50 animate-slide-right-to-left">
        {/* Top Header Bar */}
        <header className="w-full bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#990000] transition-colors py-1.5 px-2.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Return to Campus Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Campus Home</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-slate-500">Live Portal</span>
            </div>
          </div>
        </header>

        {/* Main Form Center Box */}
        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8">
          <div className="w-full max-w-md space-y-4">
            {/* University Branding Logo & Welcome */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded bg-white border border-slate-200 p-2 flex items-center justify-center">
                <BrandLogo className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  DailyCampus Login
                </h1>
              </div>
            </div>

            {/* Segmented Role Switcher: Student vs Faculty vs Admin */}
            <div className="bg-slate-100 p-1 rounded border border-slate-200 flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleTabSwitch('STUDENT')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'STUDENT'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student </span>
              </button>

              <button
                type="button"
                onClick={() => handleTabSwitch('FACULTY')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'FACULTY'
                  ? 'bg-[#990000] text-white'
                  : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Faculty</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabSwitch('ADMIN')}
                className={`py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'ADMIN'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-500 hover:text-slate-800'
                  }`}
                title="Central Administration & System Control"
              >
                <ShieldCheck className="w-4 h-4" />
              </button>
            </div>

            {/* Login Card */}
            <div className="bg-white rounded p-5 border border-slate-200 border-t-4 border-t-[#990000] space-y-4">
              {/* Context Badge */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 text-xs">
                <span className="font-bold text-slate-800">
                  {activeTab === 'STUDENT'
                    ? 'Student Portal Sign In'
                    : activeTab === 'FACULTY'
                      ? 'Faculty & Teacher Sign In'
                      : 'Administration Sign In'}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${activeTab === 'STUDENT'
                    ? 'bg-red-50 text-[#990000] border-red-200'
                    : activeTab === 'FACULTY'
                      ? 'bg-red-50 text-[#990000] border-red-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                >
                  {activeTab === 'STUDENT'
                    ? 'Student ID Required'
                    : activeTab === 'FACULTY'
                      ? 'Institutional Email Required'
                      : 'Admin Privileges'}
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* Conditional Identifier Field */}
                {activeTab === 'STUDENT' ? (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Student ID
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <GraduationCap className="w-4 h-4 text-[#990000]" />
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={studentId}
                        onChange={e => setStudentId(e.target.value)}
                        required
                        placeholder="e.g. 20230104056"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] transition-colors"
                      />
                    </div>
                  </div>
                ) : activeTab === 'FACULTY' ? (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Faculty Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4 text-[#990000]" />
                      </div>
                      <input
                        type="email"
                        value={facultyEmail}
                        onChange={e => setFacultyEmail(e.target.value)}
                        required
                        placeholder="e.g. sadia.cse@dailycampus.edu"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] transition-colors"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Administrative Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <ShieldCheck className="w-4 h-4 text-slate-800" />
                      </div>
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={e => setAdminEmail(e.target.value)}
                        required
                        placeholder="e.g. admin@dailycampus.edu"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-800 transition-colors"
                      />
                    </div>
                  </div>
                )}

                {/* Password Field with Show/Hide toggle */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsHelpModalOpen(true)}
                      className="text-[11px] font-semibold text-[#990000] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4 text-slate-500" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full pl-9 pr-10 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#990000] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center justify-between text-xs text-slate-600 pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-[#990000] focus:ring-[#990000] border-slate-300"
                    />
                    <span className="font-medium text-slate-700">Remember credentials</span>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className={`w-full py-2.5 px-4 text-white font-semibold rounded text-xs sm:text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'ADMIN'
                    ? 'bg-slate-800 hover:bg-black'
                    : 'bg-[#990000] hover:bg-[#7a0000]'
                    }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isLoggingIn ? 'Verifying Credentials...' : 'Sign In to Campus'}</span>
                </button>
              </form>

              {/* Quick Fill Test Accounts */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-400">
                    Quick Demo Credentials
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoFill('student')}
                    className="p-1.5 bg-slate-50 hover:bg-red-50 hover:border-red-200 border border-slate-200 rounded text-center transition-colors cursor-pointer group"
                    title="Student: 0421-2101 / student123"
                  >
                    <span className="block text-[11px] font-bold text-slate-700 group-hover:text-[#990000]">
                      Student
                    </span>
                    <span className="block text-[9px] text-slate-400 font-mono">0421-2101</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoFill('faculty')}
                    className="p-1.5 bg-slate-50 hover:bg-red-50 hover:border-red-200 border border-slate-200 rounded text-center transition-colors cursor-pointer group"
                    title="Faculty: riaz.uddin@bu.edu.bd / teacher123"
                  >
                    <span className="block text-[11px] font-bold text-slate-700 group-hover:text-[#990000]">
                      Faculty
                    </span>
                    <span className="block text-[9px] text-slate-400 font-mono truncate">riaz.uddin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoFill('coordinator')}
                    className="p-1.5 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-slate-200 rounded text-center transition-colors cursor-pointer group"
                    title="Dept Head: sadiq.iqbal@bu.edu.bd / teacher123"
                  >
                    <span className="block text-[11px] font-bold text-slate-700 group-hover:text-purple-700">
                      Dept Head
                    </span>
                    <span className="block text-[9px] text-slate-400 font-mono truncate">sadiq.iqbal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoFill('admin')}
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 border border-slate-200 rounded text-center transition-colors cursor-pointer group"
                    title="Admin: admin@dailycampus.edu / password123"
                  >
                    <span className="block text-[11px] font-bold text-slate-700 group-hover:text-slate-900">
                      Admin
                    </span>
                    <span className="block text-[9px] text-slate-400 font-mono truncate">admin</span>
                  </button>
                </div>
              </div>


            </div>


          </div>
        </main>

        {/* Footer */}
        <footer className="w-full border-t border-slate-200/80 py-3.5 px-4 sm:px-6 text-center text-xs text-slate-500 bg-white">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <span>&copy; 2026 DailyCampus BU</span>
            <button
              onClick={() => setIsHelpModalOpen(true)}
              className="text-slate-600 hover:text-slate-900 font-bold transition-colors cursor-pointer"
            >
              Need Help?
            </button>
          </div>
        </footer>
      </div>

      {/* Forgot Password / IT Help Modal */}
      {isHelpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded bg-red-50 flex items-center justify-center text-[#990000]">
                  <HelpCircle className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Account Recovery Assistance</h3>
                  <p className="text-[11px] text-slate-500">IT & Registrar Help Desk</p>
                </div>
              </div>
              <button
                onClick={() => setIsHelpModalOpen(false)}
                className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                If you have forgotten your password or Student ID credentials, please contact the
                Registrar Office or the Department Controller Counter with your physical Student ID
                card.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold">
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Admission & IT Hotline:</span>
                </div>
                <div className="font-mono text-slate-900 text-xs pl-5">
                  <p>+88 0175555 9301</p>
                  <p>+88 0175555 9320</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1">
                <span className="font-semibold text-slate-800">Permanent Campus Desk:</span>
                <p className="text-[11px] text-slate-500">
                  Room 102, Ground Floor, Admin Block, 5/B Beribandh Main Road, Mohammadpur, Dhaka.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsHelpModalOpen(false)}
              className="w-full py-2 rounded bg-slate-800 hover:bg-black text-white text-xs font-semibold"
            >
              Close Help
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
