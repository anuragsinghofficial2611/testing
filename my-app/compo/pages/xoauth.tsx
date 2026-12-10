'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertCircle, ShieldCheck, Lock, KeyRound, ArrowRight } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const CONNECT_URL = `${API_URL}/api/x/connect`;

// Lucide has no brand icons, so the X logo is an inline SVG.
const XLogo = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FEATURES = [
  { icon: ShieldCheck, text: 'Secure OAuth 2.0 with PKCE' },
  { icon: Lock, text: 'We never see your password' },
  { icon: KeyRound, text: 'Revoke access anytime from X settings' },
];

const containerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut', staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export default function XConnect() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    setLoading(true);
    setError('');

    try {
      // credentials: 'include' is required so the browser stores and sends
      // the session cookie that holds the OAuth state and code verifier.
      const res = await fetch(CONNECT_URL, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || `Request failed (${res.status})`);
      }
      if (!data.authUrl) {
        throw new Error('The server did not return an authorization URL.');
      }

      // Leave loading = true: the page is navigating away to X.
      window.location.href = data.authUrl;
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Could not reach the server. Check that the backend is running.'
          : err.message
      );
      setLoading(false);
    }
  };

  return (
    <div className="box-border flex min-h-screen items-center justify-center bg-[#0b0d12] bg-[image:radial-gradient(circle_at_20%_15%,rgba(29,155,240,0.18),transparent_45%),radial-gradient(circle_at_80%_85%,rgba(120,86,255,0.15),transparent_45%)] p-6 font-sans">
      <motion.div
        className="box-border w-full max-w-[440px] rounded-2xl border border-white/10 bg-[#161a23]/85 px-5 pb-6 pt-8 text-center text-[#e7e9ee] shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:rounded-[20px] sm:px-8 sm:pb-7 sm:pt-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-black text-white"
          variants={itemVariants}
        >
          <XLogo size={30} />
        </motion.div>

        <motion.h1
          className="mb-2 text-[1.35rem] font-bold tracking-tight text-white sm:text-[1.6rem]"
          variants={itemVariants}
        >
          Connect your X account
        </motion.h1>

        <motion.p
          className="mb-6 text-[0.95rem] leading-relaxed text-[#9aa3b2]"
          variants={itemVariants}
        >
          Link your account to let the app work with X on your behalf. You&apos;ll be
          redirected to X to approve access.
        </motion.p>

        <motion.ul
          className="mb-6 flex flex-col gap-3 rounded-xl border border-white/5 bg-white/[0.04] p-4 text-left"
          variants={itemVariants}
        >
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5 text-sm text-[#c3c9d4]">
              <Icon size={16} className="shrink-0 text-[#1d9bf0]" />
              <span>{text}</span>
            </li>
          ))}
        </motion.ul>

        <AnimatePresence>
          {error && (
            <motion.div
              className="flex items-start gap-2.5 overflow-hidden rounded-[10px] border border-red-500/35 bg-red-500/10 px-3.5 py-3 text-left text-sm leading-snug text-[#ffb4b4]"
              role="alert"
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            >
              <AlertCircle size={18} className="mt-px shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-white px-5 py-3.5 text-base font-semibold text-black transition-colors hover:bg-neutral-200 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#1d9bf0]/60 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-white"
          variants={itemVariants}
          onClick={handleConnect}
          disabled={loading}
          whileHover={loading ? undefined : { scale: 1.02 }}
          whileTap={loading ? undefined : { scale: 0.98 }}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin motion-reduce:animate-none" />
              Redirecting to X...
            </>
          ) : (
            <>
              <XLogo size={16} />
              {error ? 'Try again' : 'Connect with X'}
              <ArrowRight size={16} />
            </>
          )}
        </motion.button>

        <motion.p
          className="mt-[18px] text-xs leading-normal text-gray-500"
          variants={itemVariants}
        >
          By connecting, you agree to authorize this app with the permissions
          shown on the next screen.
        </motion.p>
      </motion.div>
    </div>
  );
}