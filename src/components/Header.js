import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const s = {
  header: {
    position: 'sticky', top: 0, zIndex: 100,
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '12px 24px',
    background: 'rgba(240,240,240,0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(0,0,0,0.05)',
  },
  logo: {
    width: 34, height: 34, background: '#0a0a0a', borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  segmented: {
    display: 'flex', background: '#e2e2e2', borderRadius: 32,
    padding: 4, gap: 2, flexShrink: 0,
  },
  seg: (active) => ({
    padding: '7px 18px', borderRadius: 28, fontSize: 13.5, fontWeight: 500,
    background: active ? '#0a0a0a' : 'transparent',
    color: active ? '#fff' : '#666',
    transition: 'all 0.22s cubic-bezier(0.4,0,0.2,1)',
    cursor: 'pointer', border: 'none', whiteSpace: 'nowrap',
  }),
  searchWrap: {
    flex: 1, position: 'relative', maxWidth: 360,
  },
  searchIcon: {
    position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
    color: '#aaa', pointerEvents: 'none',
  },
  searchInput: {
    width: '100%', padding: '9px 16px 9px 38px',
    borderRadius: 32, border: '1.5px solid #e2e2e2',
    background: '#fff', fontSize: 13.5, color: '#0a0a0a', outline: 'none',
    transition: 'border-color 0.15s',
  },
  spacer: { flex: 1 },
  uploadBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '8px 18px', borderRadius: 32, fontSize: 13.5, fontWeight: 500,
    background: '#0a0a0a', color: '#fff', cursor: 'pointer', border: 'none',
    flexShrink: 0,
  },
  avatar: {
    width: 32, height: 32, borderRadius: '50%', background: '#e2e2e2',
    cursor: 'pointer', objectFit: 'cover', flexShrink: 0,
    border: '2px solid transparent',
  },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
    background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
    border: '1px solid #ebebeb', minWidth: 200, overflow: 'hidden', zIndex: 200,
  },
  dropItem: {
    padding: '12px 16px', fontSize: 13.5, color: '#0a0a0a', cursor: 'pointer',
    transition: 'background 0.1s', display: 'flex', alignItems: 'center', gap: 10,
  },
};

export default function Header({ view, setView, onUpload, searchQuery, setSearchQuery }) {
  const { user, logout } = useAuth();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    function handle(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  return (
    <header style={s.header}>
      <div style={s.logo}>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="5" r="4" fill="white"/>
          <circle cx="5" cy="14" r="3.5" fill="white" opacity="0.7"/>
          <circle cx="15" cy="14" r="3.5" fill="white" opacity="0.5"/>
        </svg>
      </div>

      <div style={s.segmented}>
        <button style={s.seg(view === 'explore')} onClick={() => setView('explore')}>
          Explore
        </button>
        <button style={s.seg(view === 'projects')} onClick={() => setView('projects')}>
          Projects
        </button>
      </div>

      <div style={s.searchWrap}>
        <span style={s.searchIcon}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="6.5" cy="6.5" r="5"/>
            <line x1="10.5" y1="10.5" x2="15" y2="15"/>
          </svg>
        </span>
        <input
          style={s.searchInput}
          placeholder="Search..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onFocus={e => e.target.style.borderColor = '#aaa'}
          onBlur={e => e.target.style.borderColor = '#e2e2e2'}
        />
      </div>

      <div style={s.spacer} />

      <button style={s.uploadBtn} onClick={onUpload}>
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="7" y1="1" x2="7" y2="13"/>
          <line x1="1" y1="7" x2="13" y2="7"/>
        </svg>
        Add
      </button>

      <div style={{ position: 'relative' }} ref={dropRef}>
        <div
          onClick={() => setDropOpen(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flexShrink: 0 }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 500, color: '#0a0a0a', whiteSpace: 'nowrap' }}>
            {user?.name}
          </span>
          <img
            src={user?.avatar}
            alt={user?.name}
            style={s.avatar}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>
        <AnimatePresence>
          {dropOpen && (
            <motion.div
              style={s.dropdown}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
            >
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{user?.name}</div>
                <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{user?.role}</div>
              </div>
              <div
                style={s.dropItem}
                onClick={logout}
                onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 14H2a1 1 0 01-1-1V3a1 1 0 011-1h4"/>
                  <polyline points="11 11 15 8 11 5"/>
                  <line x1="15" y1="8" x2="6" y2="8"/>
                </svg>
                Sign out
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
