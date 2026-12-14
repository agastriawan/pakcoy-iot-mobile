import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, Sparkles, Sprout } from 'lucide-react';
import { isFirebaseConfigured, loginWithEmail } from '../services/firebase';

interface LoginScreenProps {
  onEnterDemo: () => void;
}

export function LoginScreen({ onEnterDemo }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isFirebaseConfigured();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError('Firebase .env is not configured yet. Use Demo Mode below.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await loginWithEmail(email.trim(), password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col justify-between bg-[#ECF2EA] px-5 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4"
      >
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8CE652] text-[#151B15] shadow-pill">
          <Sprout className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#151B15]">
          Pakcoy Smart
          <br />
          Irrigation
        </h1>
        <p className="mt-2 text-sm text-[#6F7B6F]">
          Real-time ESP32 Random Forest monitoring, pump control, and water savings tracker.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="my-6 rounded-[28px] bg-white p-6 shadow-card"
      >
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#6F7B6F]">
              Team Email
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-[#DCE5D8] bg-[#F7FAF5] px-3.5 py-2.5 focus-within:border-[#8CE652]">
              <Mail className="h-4 w-4 text-[#6F7B6F]" />
              <input
                type="email"
                required
                placeholder="member@pakcoy.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-sm font-medium outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#6F7B6F]">
              Password
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-[#DCE5D8] bg-[#F7FAF5] px-3.5 py-2.5 focus-within:border-[#8CE652]">
              <Lock className="h-4 w-4 text-[#6F7B6F]" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-sm font-medium outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#151B15] py-3.5 text-sm font-bold text-white transition active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In with Firebase'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E5ECE3]" />
          <span className="text-[11px] font-medium text-[#8B988B]">or preview locally</span>
          <div className="h-px flex-1 bg-[#E5ECE3]" />
        </div>

        <button
          type="button"
          onClick={onEnterDemo}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#8CE652] py-3.5 text-sm font-bold text-[#151B15] shadow-pill transition active:scale-[0.99]"
        >
          <Sparkles className="h-4 w-4" />
          Launch Interactive 3D Demo
        </button>
      </motion.div>

      <p className="text-center text-[11px] text-[#6F7B6F]">
        {configured
          ? 'Firebase project connected · Ready for team sign-in'
          : 'Firebase .env not set · Demo Mode ready'}
      </p>
    </div>
  );
}
