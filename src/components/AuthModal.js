import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  'Designer',
  'Senior Designer',
  'Art Director',
  'UX Researcher',
  'Project Manager',
  'Creative Director',
  'Developer',
  'Strategist',
  'Other',
];

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    backdropFilter: 'blur(8px)',
  },
  card: {
    background: '#fff', borderRadius: 32, padding: '40px',
    width: '100%', maxWidth: 420, boxShadow: '0 32px 80px rgba(0,0,0,0.12)',
    position: 'relative',
  },
  logo: {
    width: 36, height: 36, background: '#0a0a0a', borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  title: { fontSize: 22, fontWeight: 600, color: '#0a0a0a', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 28 },
  tabRow: {
    display: 'flex', background: '#f0f0f0', borderRadius: 32,
    padding: 4, marginBottom: 28, gap: 4,
  },
  tab: (active) => ({
    flex: 1, padding: '9px 0', borderRadius: 28, fontSize: 14, fontWeight: 500,
    background: active ? '#0a0a0a' : 'transparent',
    color: active ? '#fff' : '#666',
    transition: 'all 0.2s', cursor: 'pointer', border: 'none',
  }),
  label: { fontSize: 12, fontWeight: 500, color: '#666', marginBottom: 6, display: 'block' },
  input: {
    width: '100%', padding: '12px 16px', borderRadius: 14,
    border: '1.5px solid #e2e2e2', fontSize: 14, outline: 'none',
    background: '#fafafa', color: '#0a0a0a', marginBottom: 14,
  },
  btn: {
    width: '100%', padding: '13px', borderRadius: 32, fontSize: 14, fontWeight: 600,
    background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer', marginTop: 6,
  },
  error: {
    fontSize: 13, color: '#c0392b', background: '#fdf0ef',
    borderRadius: 10, padding: '10px 14px', marginBottom: 14,
  },
  divider: { textAlign: 'center', fontSize: 12, color: '#bbb', margin: '18px 0' },
};

export default function AuthModal() {
  const { login, signup, resetPassword } = useAuth();
  const [mode, setMode] = useState('login');
  const [step, setStep] = useState(1);
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Step 1 fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2 fields
  const [role, setRole] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarData, setAvatarData] = useState(null);

  const [error, setError] = useState('');
  const fileRef = useRef(null);

  function handleAvatarFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      setAvatarPreview(e.target.result);
      setAvatarData(e.target.result);
    };
    reader.readAsDataURL(file);
  }

  function handleStep1(e) {
    e.preventDefault();
    setError('');
    setStep(2);
  }

  async function handleStep2(e) {
    e.preventDefault();
    setError('');
    try {
      await signup(name, email, password, role, avatarData);
    } catch (err) {
      setError(err.message);
      setStep(1);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    setError('');
    try {
      await resetPassword(resetEmail);
      setResetSent(true);
    } catch (err) {
      setError(err.message);
    }
  }

  function openForgot() {
    setResetEmail(email); // pre-fill if they already typed their email
    setResetSent(false);
    setError('');
    setShowForgot(true);
  }

  function closeForgot() {
    setShowForgot(false);
    setResetSent(false);
    setError('');
  }

  function switchMode(m) {
    setMode(m);
    setStep(1);
    setError('');
    setShowForgot(false);
    setResetSent(false);
    setName(''); setEmail(''); setPassword('');
    setRole(''); setAvatarPreview(null); setAvatarData(null);
  }

  const isSignup = mode === 'signup';

  return (
    <motion.div style={s.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div
        style={s.card}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <div style={s.logo}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="5" r="4" fill="white"/>
            <circle cx="5" cy="14" r="3.5" fill="white" opacity="0.7"/>
            <circle cx="15" cy="14" r="3.5" fill="white" opacity="0.5"/>
          </svg>
        </div>

        <div style={s.title}>Design Showcase</div>
        <div style={s.subtitle}>Save and discover design inspiration</div>

        <div style={s.tabRow}>
          <button style={s.tab(mode === 'login')} onClick={() => switchMode('login')}>Sign in</button>
          <button style={s.tab(mode === 'signup')} onClick={() => switchMode('signup')}>Create account</button>
        </div>

        {/* Step dots for signup */}
        {isSignup && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 24 }}>
            {[1, 2].map(n => (
              <div key={n} style={{
                width: n === step ? 18 : 6, height: 6, borderRadius: 99,
                background: n === step ? '#0a0a0a' : '#d8d8d8',
                transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
              }} />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">

          {/* Forgot password */}
          {!isSignup && showForgot && (
            <motion.div
              key="forgot"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
            >
              {resetSent ? (
                <div style={{ textAlign: 'center', padding: '8px 0 4px' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', background: '#f0f0f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Check your email</div>
                  <div style={{ fontSize: 13, color: '#888', marginBottom: 24, lineHeight: 1.5 }}>
                    We sent a password reset link to <strong>{resetEmail}</strong>
                  </div>
                  <button onClick={closeForgot} style={s.btn}>Back to sign in</button>
                </div>
              ) : (
                <form onSubmit={handleReset}>
                  {error && <div style={s.error}>{error}</div>}
                  <button type="button" onClick={closeForgot} style={{
                    display: 'flex', alignItems: 'center', gap: 6, fontSize: 13,
                    color: '#888', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, padding: 0,
                  }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M8 1L3 6l5 5"/>
                    </svg>
                    Back
                  </button>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Reset password</div>
                  <div style={{ fontSize: 13, color: '#888', marginBottom: 20 }}>
                    Enter your email and we'll send you a reset link.
                  </div>
                  <label style={s.label}>Email</label>
                  <input style={s.input} type="email" placeholder="you@email.com"
                    value={resetEmail} onChange={e => setResetEmail(e.target.value)} required autoFocus />
                  <button type="submit" style={s.btn}>Send reset link</button>
                </form>
              )}
            </motion.div>
          )}

          {/* Login */}
          {!isSignup && !showForgot && (
            <motion.form
              key="login"
              onSubmit={handleLogin}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
            >
              {error && (
                <div>
                  <div style={s.error}>{error}</div>
                  <button type="button" onClick={openForgot} style={{
                    fontSize: 13, color: '#555', background: 'none', border: 'none',
                    cursor: 'pointer', marginBottom: 14, padding: 0, textDecoration: 'underline',
                    textUnderlineOffset: 2,
                  }}>
                    Forgot your password?
                  </button>
                </div>
              )}
              <label style={s.label}>Email</label>
              <input style={s.input} type="email" placeholder="you@email.com"
                value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
              <label style={s.label}>Password</label>
              <input style={s.input} type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="submit" style={s.btn}>Sign in</button>
            </motion.form>
          )}

          {/* Signup step 1 */}
          {isSignup && step === 1 && (
            <motion.form
              key="signup-1"
              onSubmit={handleStep1}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.22 }}
            >
              {error && <div style={s.error}>{error}</div>}
              <label style={s.label}>Full name</label>
              <input style={s.input} placeholder="Your name"
                value={name} onChange={e => setName(e.target.value)} required autoFocus />
              <label style={s.label}>Email</label>
              <input style={s.input} type="email" placeholder="you@email.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
              <label style={s.label}>Password</label>
              <input style={s.input} type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="submit" style={s.btn}>Continue</button>
            </motion.form>
          )}

          {/* Signup step 2 */}
          {isSignup && step === 2 && (
            <motion.form
              key="signup-2"
              onSubmit={handleStep2}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.22 }}
            >
              {/* Avatar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    width: 80, height: 80, borderRadius: '50%',
                    background: '#f0f0f0', cursor: 'pointer', overflow: 'hidden',
                    border: '2px dashed #d0d0d0', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', marginBottom: 10,
                  }}
                >
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="1.5">
                      <circle cx="12" cy="8" r="4"/>
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                    </svg>
                  )}
                </div>
                <button type="button" onClick={() => fileRef.current?.click()} style={{
                  fontSize: 12.5, color: '#555', background: '#f0f0f0',
                  border: 'none', borderRadius: 32, padding: '6px 14px', cursor: 'pointer',
                }}>
                  {avatarPreview ? 'Change photo' : 'Upload photo'}
                </button>
                <div style={{ fontSize: 11, color: '#bbb', marginTop: 5 }}>PNG or JPG · optional</div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
                  onChange={e => handleAvatarFile(e.target.files[0])} />
              </div>

              {/* Role */}
              <label style={s.label}>What's your role?</label>
              <input
                style={{ ...s.input, marginBottom: 8 }}
                placeholder="e.g. Designer, Project Manager..."
                value={role}
                onChange={e => setRole(e.target.value)}
                list="role-suggestions"
              />
              <datalist id="role-suggestions">
                {ROLES.map(r => <option key={r} value={r} />)}
              </datalist>

              <button type="submit" style={s.btn}>Create account</button>
              <button type="button" onClick={() => setStep(1)} style={{
                ...s.btn, background: '#f0f0f0', color: '#555', marginTop: 8, fontSize: 13,
              }}>
                Back
              </button>
            </motion.form>
          )}

        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
