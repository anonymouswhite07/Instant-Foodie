import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { UtensilsCrossed, Lock, Mail, AlertTriangle } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0b0c10] px-4 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 bg-brand-primary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 bg-brand-secondary/5 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute top-1/2 right-1/3 h-64 w-64 bg-emerald-500/5 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      {/* Main card */}
      <div className="glass w-full max-w-md rounded-3xl border border-white/10 p-8 shadow-2xl z-10 flex flex-col text-center">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-secondary shadow-xl shadow-brand-primary/30 glow-orange">
            <UtensilsCrossed size={32} className="text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-white tracking-tight">Restaurant Portal</h2>
        <p className="text-sm text-white/50 mt-1 mb-6">Manage your orders, menu & earnings</p>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold text-left flex items-start gap-3">
            <AlertTriangle className="shrink-0 h-4 w-4 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 h-5 w-5" />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Restaurant Email"
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all duration-200"
            />
          </div>

          {/* Password field */}
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 h-5 w-5" />
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all duration-200"
            />
          </div>

          {/* Submit button */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="w-full py-4.5 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 active:scale-[0.98] text-white font-extrabold text-sm rounded-2xl tracking-wider uppercase transition-all duration-150 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 glow-orange disabled:opacity-50"
          >
            {loading ? (
              <div className="flex justify-center items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                <span>Signing In...</span>
              </div>
            ) : (
              'Open Dashboard'
            )}
          </button>
        </form>

        {/* Footnote */}
        <div className="mt-8 text-[11px] font-semibold text-white/20 uppercase tracking-widest leading-none">
          Instant Foodie Partner Portal
        </div>
      </div>
    </div>
  );
};
