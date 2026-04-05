import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

export default function Header({ view, setView, onUpload, onNewProject, onNewFolder, searchQuery, setSearchQuery }) {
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
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center',
      gap: 16,
      padding: '12px 24px',
      background: 'rgba(242,242,247,0.88)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0,0,0,0.06)',
    }}>

      {/* Left: logo + segmented */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 34, height: 34, background: '#0a0a0a', borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="5" r="4" fill="white"/>
            <circle cx="5" cy="14" r="3.5" fill="white" opacity="0.7"/>
            <circle cx="15" cy="14" r="3.5" fill="white" opacity="0.5"/>
          </svg>
        </div>

        <div style={{
          display: 'flex', background: '#e0e0eb', borderRadius: 32,
          padding: 4, gap: 2, flexShrink: 0,
        }}>
          {['explore', 'projects'].map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: '7px 18px', borderRadius: 28, fontSize: 13.5, fontWeight: 500,
                background: view === v ? '#0a0a0a' : 'transparent',
                color: view === v ? '#fff' : '#6b6b80',
                transition: 'all 0.22s cubic-bezier(0.4,0,0.2,1)',
                cursor: 'pointer', border: 'none', whiteSpace: 'nowrap',
                textTransform: 'capitalize',
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Center: search bar */}
      <div style={{ position: 'relative', width: '100%', maxWidth: 520 }}>
        <span style={{
          position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
          color: '#8e8e93', pointerEvents: 'none',
        }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="6.5" cy="6.5" r="5"/>
            <line x1="10.5" y1="10.5" x2="15" y2="15"/>
          </svg>
        </span>
        <input
          style={{
            width: '100%', padding: '9px 16px 9px 38px',
            borderRadius: 32, border: '1.5px solid #d1d1d6',
            background: '#fff', fontSize: 13.5, color: '#0a0a0a', outline: 'none',
            transition: 'border-color 0.15s', boxSizing: 'border-box',
          }}
          placeholder="Search..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onFocus={e => e.target.style.borderColor = '#8e8e93'}
          onBlur={e => e.target.style.borderColor = '#d1d1d6'}
        />
      </div>

      {/* Right: upload + avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'flex-end' }}>
        {view === 'projects' ? (
          <>
            <button
              onClick={onNewProject}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 18px', borderRadius: 32, fontSize: 13.5, fontWeight: 500,
                background: '#0a0a0a', color: '#fff', cursor: 'pointer', border: 'none',
                flexShrink: 0,
              }}
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="7" y1="1" x2="7" y2="13"/>
                <line x1="1" y1="7" x2="13" y2="7"/>
              </svg>
              New project
            </button>
            <button
              onClick={onNewFolder}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 16px', borderRadius: 32, fontSize: 13.5, fontWeight: 500,
                background: '#e0e0eb', color: '#3a3a4a', cursor: 'pointer', border: 'none',
                flexShrink: 0,
              }}
            >
              New folder
            </button>
          </>
        ) : (
          <button
            onClick={onUpload}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 18px', borderRadius: 32, fontSize: 13.5, fontWeight: 500,
              background: '#0a0a0a', color: '#fff', cursor: 'pointer', border: 'none',
              flexShrink: 0,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="7" y1="1" x2="7" y2="13"/>
              <line x1="1" y1="7" x2="13" y2="7"/>
            </svg>
            Add
          </button>
        )}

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
              style={{
                width: 32, height: 32, borderRadius: '50%', background: '#e5e5ea',
                cursor: 'pointer', objectFit: 'cover', flexShrink: 0,
                border: '2px solid transparent',
              }}
              onError={e => { e.target.style.display = 'none'; }}
            />
          </div>
          <AnimatePresence>
            {dropOpen && (
              <motion.div
                style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
                  border: '1px solid #e5e5ea', minWidth: 200, overflow: 'hidden', zIndex: 200,
                }}
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
              >
                <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f5' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{user?.name}</div>
                  <div style={{ fontSize: 12, color: '#8e8e93', marginTop: 2 }}>{user?.role}</div>
                </div>
                <div
                  style={{ padding: '12px 16px', fontSize: 13.5, color: '#0a0a0a', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                  onClick={logout}
                  onMouseEnter={e => e.currentTarget.style.background = '#f0f0f5'}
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
      </div>
    </header>
  );
}
