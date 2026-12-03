import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Phone, Lock, User as UserIcon, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LangCode } from '../i18n/translations';
import { ErrorAlert } from '../components/Common';

export function LoginPage() {
  const { loginWithPayload } = useAuth();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitLogin = async (mob: string, pwd: string) => {
    setError('');
    setLoading(true);
    try {
      const resp = await api.post('/auth/login', { mobile: mob, password: pwd });
      const { token, user } = resp.data.data;
      loginWithPayload(token, user);
      navigate(user.onboardingCompleted ? '/dashboard' : '/onboarding');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLogin(mobile, password);
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-forest-100 shadow-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-forest-800 font-display font-bold text-xl">
            <div className="w-9 h-9 rounded-xl bg-forest-700 text-white flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            KrishiMitra
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Farmer Login</h1>
          <p className="text-sm text-gray-500">Sign in with your 10-digit mobile number</p>
        </div>

        {error && <ErrorAlert message={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                placeholder="10-digit mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-forest-500 focus:ring-2 focus:ring-forest-100 outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-forest-700 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-forest-500 focus:ring-2 focus:ring-forest-100 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-gray-100 space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => submitLogin('9876543210', 'Farmer@123')}
            className="w-full py-2.5 rounded-xl bg-harvest-100 text-amber-900 font-semibold text-sm hover:bg-harvest-400/30 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Quick Demo Farmer Login (Ramesh Patil · Pune)
          </button>
          <p className="text-center text-sm text-gray-600">
            New to KrishiMitra?{' '}
            <Link to="/register" className="font-semibold text-forest-700 hover:underline">
              Create Farmer Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { loginWithPayload } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    password: '',
    preferredLanguage: 'en' as LangCode,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await api.post('/auth/register', form);
      const { token, user } = resp.data.data;
      loginWithPayload(token, user);
      navigate('/onboarding');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-forest-100 shadow-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-forest-800 font-display font-bold text-xl">
            <div className="w-9 h-9 rounded-xl bg-forest-700 text-white flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            KrishiMitra
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Create Farmer Account</h1>
          <p className="text-sm text-gray-500">Quick registration — takes less than 1 minute</p>
        </div>

        {error && <ErrorAlert message={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                placeholder="e.g., Suresh Kulkarni"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-forest-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                placeholder="10-digit mobile number"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-forest-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Language</label>
            <select
              value={form.preferredLanguage}
              onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as LangCode })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-forest-500 outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} ({l.label})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-forest-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Continue to Farm Setup'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-gray-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-forest-700 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [infoMsg, setInfoMsg] = useState('');
  const [error, setError] = useState('');

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const resp = await api.post('/auth/forgot-password', { mobile });
      const data = resp.data.data;
      setInfoMsg(
        data.demoResetCode
          ? `${data.message} Demo Reset Code: ${data.demoResetCode}`
          : data.message
      );
      setStep(2);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/reset-password', { mobile, resetCode, newPassword });
      navigate('/login');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-forest-100 shadow-card p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-gray-900">Reset Password</h1>
        {error && <ErrorAlert message={error} />}
        {infoMsg && (
          <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-200 text-sm text-forest-900">
            {infoMsg}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <input
              type="tel"
              required
              pattern="[0-9]{10}"
              placeholder="Registered 10-digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
            />
            <button className="w-full py-3 rounded-xl bg-forest-700 text-white font-semibold">
              Send Reset Code
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              type="text"
              required
              placeholder="6-digit reset code"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200"
            />
            <button className="w-full py-3 rounded-xl bg-forest-700 text-white font-semibold">
              Update Password
            </button>
          </form>
        )}

        <Link to="/login" className="block text-center text-sm font-semibold text-forest-700">
          Back to Login
        </Link>
      </div>
    </div>
  );
}
