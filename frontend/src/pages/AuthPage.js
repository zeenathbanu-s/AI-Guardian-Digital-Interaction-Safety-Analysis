import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const [mode, setMode]           = useState('login');
  const [form, setForm]           = useState({ username: '', email: '', password: '', password2: '', role: 'user' });
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [showPass, setShowPass]   = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const { login, register }       = useAuth();
  const navigate                  = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.username, form.password);
        if (rememberMe) localStorage.setItem('remembered_user', form.username);
      } else {
        if (form.password !== form.password2) { setError('Passwords do not match.'); setLoading(false); return; }
        if (form.password.length < 6) { setError('Password must be at least 6 characters.'); setLoading(false); return; }
        await register(form.username, form.email, form.password, form.password2, form.role);
      }
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msg = typeof data === 'string' ? data
          : data.error || data.detail
          || Object.values(data).flat().join(' ');
        setError(msg);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Eye icon for show/hide password
  const EyeIcon = ({ show }) => show ? (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #1e40af 70%, #1d4ed8 100%)' }}>

      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
        </div>
      </div>

      <div className="w-full max-w-md relative z-10">

        {/* ── LOGO & TITLE ── */}
        <div className="text-center mb-8">
          {/* Shield logo with glow */}
          <div className="relative inline-block mb-5">
            <div className="absolute inset-0 bg-blue-500/40 rounded-2xl blur-xl scale-110"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-blue-400 via-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-2xl border border-blue-400/30">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>

          <h1 className="text-4xl font-black text-white tracking-tight mb-1"
            style={{ textShadow: '0 0 30px rgba(96,165,250,0.5)' }}>
            AI Guardian
          </h1>
          <p className="text-blue-200 text-sm font-medium tracking-wide">
            Digital Interaction Safety Analysis System
          </p>

          {/* Feature badges */}
          <div className="flex items-center justify-center space-x-3 mt-4">
            {['🤖 AI Powered', '🌍 Multilingual', '🛡️ Safe'].map(badge => (
              <span key={badge} className="px-2 py-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white text-xs font-medium">
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* ── CARD ── */}
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 shadow-2xl"
          style={{ boxShadow: '0 25px 50px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)' }}>

          {/* Tabs */}
          <div className="flex rounded-2xl bg-black/20 p-1 mb-6 border border-white/10">
            {[
              { key: 'login',    label: '🔑 Sign In' },
              { key: 'register', label: '✨ Register' },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => { setMode(key); setError(''); }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                  mode === key
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                    : 'text-blue-200 hover:text-white'
                }`}>
                {label}
              </button>
            ))}
          </div>

          {/* Forgot Password Modal */}
          {showForgot && (
            <div className="mb-5 p-4 bg-blue-500/20 border border-blue-400/40 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <p className="text-blue-300 font-bold text-sm">🔑 Reset Password</p>
                <button onClick={() => setShowForgot(false)} className="text-blue-300 hover:text-white text-xs">✕ Close</button>
              </div>
              <p className="text-blue-200 text-xs leading-relaxed">
                To reset your password, please contact your system administrator or use the Django admin panel at{' '}
                <span className="text-white font-bold">http://localhost:8000/admin/</span>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Username */}
            <div>
              <label className="block text-blue-100 text-sm font-semibold mb-1.5">
                Username
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input name="username" value={form.username} onChange={handleChange} required
                  placeholder="Enter your username"
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/60 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 transition-all text-sm outline-none"
                />
              </div>
            </div>

            {/* Email (register only) */}
            {mode === 'register' && (
              <div>
                <label className="block text-blue-100 text-sm font-semibold mb-1.5">
                  Email <span className="text-blue-300 font-normal text-xs">(optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input name="email" type="email" value={form.email} onChange={handleChange}
                    placeholder="Enter your email"
                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/60 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 transition-all text-sm outline-none"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-blue-100 text-sm font-semibold mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange} required
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/60 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 transition-all text-sm outline-none"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white transition-colors">
                  <EyeIcon show={showPass} />
                </button>
              </div>
            </div>

            {/* Confirm Password + Role (register only) */}
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-blue-100 text-sm font-semibold mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <input name="password2" type={showPass2 ? 'text' : 'password'} value={form.password2} onChange={handleChange} required
                      placeholder="Confirm your password"
                      className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300/60 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 transition-all text-sm outline-none"
                    />
                    <button type="button" onClick={() => setShowPass2(!showPass2)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white transition-colors">
                      <EyeIcon show={showPass2} />
                    </button>
                  </div>
                </div>

                {/* Role selector */}
                <div>
                  <label className="block text-blue-100 text-sm font-semibold mb-2">Select Role</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'user',  icon: '👤', title: 'User',  desc: 'Post & comment' },
                      { value: 'admin', icon: '🔧', title: 'Admin', desc: 'Full access' },
                    ].map(r => (
                      <button key={r.value} type="button"
                        onClick={() => setForm({ ...form, role: r.value })}
                        className={`p-3 rounded-xl border-2 text-left transition-all ${
                          form.role === r.value
                            ? 'border-blue-400 bg-blue-500/30 shadow-lg shadow-blue-500/20'
                            : 'border-white/20 bg-white/5 hover:border-white/40'
                        }`}>
                        <div className="text-xl mb-1">{r.icon}</div>
                        <div className="text-white font-bold text-sm">{r.title}</div>
                        <div className="text-blue-200 text-xs">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Remember Me + Forgot Password (login only) */}
            {mode === 'login' && (
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                    rememberMe ? 'bg-blue-500 border-blue-500' : 'border-white/40 group-hover:border-blue-400'
                  }`} onClick={() => setRememberMe(!rememberMe)}>
                    {rememberMe && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-blue-200 text-sm select-none">Remember me</span>
                </label>
                <button type="button" onClick={() => setShowForgot(!showForgot)}
                  className="text-blue-300 hover:text-white text-sm font-medium transition-colors hover:underline">
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-400/40 rounded-xl flex items-start space-x-2">
                <span className="text-red-400 text-base mt-0.5">⚠️</span>
                <p className="text-red-300 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-black text-base text-white transition-all duration-200 disabled:opacity-60 relative overflow-hidden group"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', boxShadow: '0 8px 25px rgba(59,130,246,0.4)' }}>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Please wait...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d={mode === 'login'
                        ? "M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                        : "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"} />
                  </svg>
                  <span>{mode === 'login' ? 'Sign In to Dashboard' : 'Create Account'}</span>
                </div>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center space-x-3 my-5">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-blue-300 text-xs">SYSTEM INFO</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>

          {/* Role info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-purple-500/10 border border-purple-400/20 rounded-xl text-center">
              <p className="text-purple-300 font-bold text-xs mb-1">🔧 Admin</p>
              <p className="text-blue-200 text-xs">Analytics · Users · Full Access</p>
            </div>
            <div className="p-3 bg-blue-500/10 border border-blue-400/20 rounded-xl text-center">
              <p className="text-blue-300 font-bold text-xs mb-1">👤 User</p>
              <p className="text-blue-200 text-xs">Post · Comment · View Feed</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-blue-300/60 text-xs mt-6">
          AI Guardian © 2026 · Digital Interaction Safety Analysis System
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
