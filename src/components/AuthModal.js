import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    backdropFilter: 'blur(8px)',
  },
  card: {
    background: '#fff', borderRadius: 32, padding: '40px',
    width: '100%', maxWidth: 400, boxShadow: '0 32px 80px rgba(0,0,0,0.12)',
    position: 'relative',
  },
  logo: {
    width: 36, height: 36, background: '#0a0a0a', borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  title: {
    fontSize: 22, fontWeight: 600, color: '#0a0a0a', marginBottom: 4,
  },
  subtitle: {
    fontSize: 14, color: '#888', marginBottom: 28,
  },
  tabRow: {
    display: 'flex', background: '#f0f0f0', borderRadius: 32,
    padding: 4, marginBottom: 28, gap: 4,
  },
  tab: (active) => ({
    flex: 1, padding: '9px 0', borderRadius: 28, fontSize: 14, fontWeight: 500,
    background: active ? '#0a0a0a' : 'transparent',
    color: active ? '#fff' : '#666',
    transition: 'all 0.2s',
    cursor: 'pointer', border: 'none',
  }),
  label: {
    fontSize: 12, fontWeight: 500, color: '#666', marginBottom: 6, display: 'block',
  },
  input: {
    width: '100%', padding: '12px 16px', borderRadius: 14,
    border: '1.5px solid #e2e2e2', fontSize: 14, outline: 'none',
    background: '#fafafa', color: '#0a0a0a', marginBottom: 14,
    transition: 'border-color 0.15s',
  },
  btn: {
    width: '100%', padding: '13px', borderRadius: 32, fontSize: 14, fontWeight: 600,
    background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer',
    marginTop: 6,
  },
  error: {
    fontSize: 13, color: '#c0392b', background: '#fdf0ef',
    borderRadius: 10, padding: '10px 14px', marginBottom: 14,
  },
  divider: {
    textAlign: 'center', fontSize: 12, color: '#bbb', margin: '18px 0',
    position: 'relative',
  },
};

export default function AuthModal() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await signup(name, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDemoLogin() {
    login('marvin@design.co', 'password');
  }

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
          <button style={s.tab(mode === 'login')} onClick={() => { setMode('login'); setError(''); }}>
            Sign in
          </button>
          <button style={s.tab(mode === 'signup')} onClick={() => { setMode('signup'); setError(''); }}>
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div style={s.error}>{error}</div>}

          <AnimatePresence mode="wait">
            {mode === 'signup' && (
              <motion.div
                key="name"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <label style={s.label}>Full name</label>
                <input
                  style={s.input}
                  placeholder="Your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  autoFocus
                />
              </motion.div>
            )}
          </AnimatePresence>

          <label style={s.label}>Email</label>
          <input
            style={s.input}
            type="email"
            placeholder="you@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label style={s.label}>Password</label>
          <input
            style={s.input}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit" style={s.btn}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={s.divider}>or</div>

        <button
          onClick={handleDemoLogin}
          style={{
            ...s.btn,
            background: '#f0f0f0',
            color: '#0a0a0a',
            marginTop: 0,
            fontSize: 13,
          }}
        >
          Continue with demo account
        </button>
      </motion.div>
    </motion.div>
  );
}
