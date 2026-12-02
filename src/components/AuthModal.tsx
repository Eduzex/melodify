import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, Disc3 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail,
    error,
    isConfigured,
  } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok =
      mode === 'login'
        ? await loginWithEmail(email, password)
        : await signupWithEmail(name, email, password);
    setBusy(false);
    if (ok) onClose();
  };

  const handleGoogle = async () => {
    setBusy(true);
    const ok = await loginWithGoogle();
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#11191D]/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-[#A5B0B7] hover:text-[#F5F7F8]"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2 pt-2">
          <div className="w-12 h-12 rounded-2xl bg-[#83D5F2]/15 flex items-center justify-center text-[#83D5F2]">
            <Disc3 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#F5F7F8]">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-xs text-[#A5B0B7]">
            Sign in to sync your Melodify sessions & Listen Together rooms
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#1B2429] border border-white/5">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-full text-xs font-semibold transition-all ${
              mode === 'login'
                ? 'bg-[#83D5F2] text-[#0B1013]'
                : 'text-[#A5B0B7] hover:text-[#F5F7F8]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 rounded-full text-xs font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-[#83D5F2] text-[#0B1013]'
                : 'text-[#A5B0B7] hover:text-[#F5F7F8]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {!isConfigured && (
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs text-center">
            Firebase config pending. Complete Firebase setup in the browser to
            activate authentication.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs text-center">
            {error}
          </div>
        )}

        {/* Google / Gmail Button */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy || !isConfigured}
          className="w-full py-3 rounded-full bg-white text-[#0B1013] text-sm font-semibold flex items-center justify-center gap-2.5 hover:brightness-95 transition-all disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          Continue with Gmail
        </button>

        <div className="flex items-center gap-3 text-[11px] text-[#A5B0B7]">
          <div className="h-px flex-1 bg-white/10" />
          <span>or with email</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#A5B0B7] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-[#1B2429] border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-[#F5F7F8] placeholder-[#A5B0B7] focus:outline-none focus:border-[#83D5F2]"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-[#A5B0B7] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full bg-[#1B2429] border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-[#F5F7F8] placeholder-[#A5B0B7] focus:outline-none focus:border-[#83D5F2]"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-[#A5B0B7] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full bg-[#1B2429] border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-[#F5F7F8] placeholder-[#A5B0B7] focus:outline-none focus:border-[#83D5F2]"
            />
          </div>

          <button
            type="submit"
            disabled={busy || !isConfigured}
            className="w-full py-3 rounded-full bg-[#83D5F2] text-[#0B1013] text-sm font-semibold hover:brightness-110 transition-all disabled:opacity-50"
          >
            {busy
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
