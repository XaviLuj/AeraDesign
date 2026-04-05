import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useMedia } from '../context/MediaContext';

const TYPE_BADGE = {
  image: null,
  gif: { label: 'GIF', color: '#6366f1' },
  video: { label: 'MP4', color: '#0ea5e9' },
  svg: { label: 'SVG', color: '#10b981' },
  link: { label: 'URL', color: '#f59e0b' },
};

function Lightbox({ item, onClose }) {
  const videoRef = useRef(null);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.play();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.92)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: 'fixed', top: 20, right: 20,
          width: 40, height: 40, borderRadius: '50%',
          background: 'rgba(255,255,255,0.12)', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1001, backdropFilter: 'blur(8px)',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="2">
          <line x1="1" y1="1" x2="13" y2="13"/>
          <line x1="13" y1="1" x2="1" y2="13"/>
        </svg>
      </button>

      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 20, overflow: 'hidden' }}
      >
        {item.type === 'video' ? (
          <video
            ref={videoRef}
            src={item.url}
            style={{ maxWidth: '90vw', maxHeight: '90vh', display: 'block', borderRadius: 20 }}
            controls loop playsInline
          />
        ) : (
          <img
            src={item.url || item.thumbnail}
            alt={item.title}
            style={{ maxWidth: '90vw', maxHeight: '90vh', display: 'block', borderRadius: 20, objectFit: 'contain' }}
          />
        )}
      </motion.div>

      <div style={{
        position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)',
        borderRadius: 32, padding: '8px 16px 8px 10px',
      }}>
        <img src={item.uploadedBy?.avatar} alt={item.uploadedBy?.name}
          style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }} />
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{item.title || 'Untitled'}</span>
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>by {item.uploadedBy?.name}</span>
      </div>
    </motion.div>
  );
}

function EditModal({ item, onClose }) {
  const { updateItem } = useMedia();
  const [title, setTitle] = useState(item.title || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await updateItem(item.id, { title });
    setSaving(false);
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        style={{ background: '#fff', borderRadius: 28, padding: 32, width: '100%', maxWidth: 380 }}
      >
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Edit media</div>
        <form onSubmit={handleSave}>
          <label style={{ fontSize: 12, fontWeight: 500, color: '#666', marginBottom: 6, display: 'block' }}>Title</label>
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={{
              width: '100%', padding: '11px 14px', borderRadius: 14,
              border: '1.5px solid #e2e2e2', fontSize: 14, outline: 'none',
              background: '#fafafa', marginBottom: 20,
            }}
          />
          <button type="submit" disabled={saving} style={{
            width: '100%', padding: '12px', borderRadius: 32, fontSize: 14, fontWeight: 600,
            background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer',
            opacity: saving ? 0.6 : 1, marginBottom: 8,
          }}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button type="button" onClick={onClose} style={{
            width: '100%', padding: '11px', borderRadius: 32, fontSize: 13.5,
            background: '#f0f0f0', color: '#555', border: 'none', cursor: 'pointer',
          }}>Cancel</button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function ProjectPickerModal({ item, onClose }) {
  const { projects, updateItem } = useMedia();
  const [selected, setSelected] = useState(item.projectId || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await updateItem(item.id, { projectId: selected || null });
    setSaving(false);
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        style={{ background: '#fff', borderRadius: 28, padding: 32, width: '100%', maxWidth: 380 }}
      >
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Add to project</div>
        <div style={{ fontSize: 13, color: '#aaa', marginBottom: 20 }}>
          {item.title || 'Untitled'}
        </div>
        <form onSubmit={handleSave}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            {/* No project option */}
            <label style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 14px', borderRadius: 14,
              border: `1.5px solid ${selected === '' ? '#0a0a0a' : '#e2e2e2'}`,
              cursor: 'pointer', transition: 'all 0.15s',
              background: selected === '' ? '#f5f5f5' : '#fafafa',
            }}>
              <input
                type="radio" name="project" value=""
                checked={selected === ''}
                onChange={() => setSelected('')}
                style={{ display: 'none' }}
              />
              <div style={{
                width: 16, height: 16, borderRadius: '50%',
                border: `2px solid ${selected === '' ? '#0a0a0a' : '#ccc'}`,
                background: selected === '' ? '#0a0a0a' : 'transparent',
                flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {selected === '' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
              </div>
              <span style={{ fontSize: 14, color: '#555' }}>No project</span>
            </label>

            {projects.map(p => (
              <label key={p.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 14px', borderRadius: 14,
                border: `1.5px solid ${selected === p.id ? '#0a0a0a' : '#e2e2e2'}`,
                cursor: 'pointer', transition: 'all 0.15s',
                background: selected === p.id ? '#f5f5f5' : '#fafafa',
              }}>
                <input
                  type="radio" name="project" value={p.id}
                  checked={selected === p.id}
                  onChange={() => setSelected(p.id)}
                  style={{ display: 'none' }}
                />
                <div style={{
                  width: 16, height: 16, borderRadius: '50%',
                  border: `2px solid ${selected === p.id ? '#0a0a0a' : '#ccc'}`,
                  background: selected === p.id ? '#0a0a0a' : 'transparent',
                  flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {selected === p.id && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#0a0a0a' }}>{p.name}</div>
                  {p.pages.length > 0 && (
                    <div style={{ fontSize: 11, color: '#aaa' }}>{p.pages.length} {p.pages.length === 1 ? 'page' : 'pages'}</div>
                  )}
                </div>
              </label>
            ))}

            {projects.length === 0 && (
              <div style={{ fontSize: 13, color: '#bbb', textAlign: 'center', padding: '20px 0' }}>
                No projects yet. Create one in the Projects tab.
              </div>
            )}
          </div>

          <button type="submit" disabled={saving} style={{
            width: '100%', padding: '12px', borderRadius: 32, fontSize: 14, fontWeight: 600,
            background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer',
            opacity: saving ? 0.6 : 1, marginBottom: 8,
          }}>
            {saving ? 'Saving…' : 'Confirm'}
          </button>
          <button type="button" onClick={onClose} style={{
            width: '100%', padding: '11px', borderRadius: 32, fontSize: 13.5,
            background: '#f0f0f0', color: '#555', border: 'none', cursor: 'pointer',
          }}>Cancel</button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function MediaCard({ item }) {
  const { user } = useAuth();
  const { deleteItem } = useMedia();
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [editing, setEditing] = useState(false);
  const [addingToProject, setAddingToProject] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const videoRef = useRef(null);

  const badge = TYPE_BADGE[item.type];
  const isLink = item.type === 'link';
  const isVideo = item.type === 'video';
  const isOwner = user?.id === item.uploadedBy?.id || user?.id === item.user_id;

  useEffect(() => {
    if (!videoRef.current) return;
    if (hovered) videoRef.current.play().catch(() => {});
    else { videoRef.current.pause(); videoRef.current.currentTime = 0; }
  }, [hovered]);

  function handleClick(e) {
    if (e.target.closest('[data-menu]')) return;
    if (isLink) { window.open(item.url, '_blank'); return; }
    setLightbox(true);
  }

  async function handleDelete() {
    await deleteItem(item.id);
    setConfirmDelete(false);
  }

  return (
    <>
      <motion.div
        style={{
          borderRadius: 24, overflow: 'hidden', background: '#e5e5ea',
          position: 'relative', cursor: isLink ? 'pointer' : 'zoom-in',
          display: 'block', width: '100%',
        }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setConfirmDelete(false); }}
        onClick={handleClick}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        {/* Media */}
        {isVideo ? (
          <video ref={videoRef} src={item.url}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            muted loop playsInline />
        ) : (
          <img
            src={imgError ? 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e8e8e8" width="400" height="300"/%3E%3C/svg%3E' : item.thumbnail}
            alt={item.title}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            onError={() => setImgError(true)}
          />
        )}

        {/* Badge */}
        {badge && (
          <div style={{
            position: 'absolute', top: 10, left: 10,
            background: badge.color, color: '#fff',
            fontSize: 10, fontWeight: 700, letterSpacing: '0.04em',
            padding: '3px 8px', borderRadius: 99,
          }}>{badge.label}</div>
        )}

        {/* Link icon */}
        {isLink && (
          <div style={{
            position: 'absolute', top: 10, right: 10,
            background: 'rgba(242,242,247,0.95)', borderRadius: 8,
            width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="#666" strokeWidth="1.8">
              <path d="M6 2H2a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1V8"/>
              <path d="M9 1h4v4"/><line x1="13" y1="1" x2="7" y2="7"/>
            </svg>
          </div>
        )}

        {/* Hover overlay */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 55%)',
                display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                padding: '14px',
              }}
            >
              {/* Top-right actions */}
              <div
                data-menu="true"
                style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 6 }}
                onClick={e => e.stopPropagation()}
              >
                {/* Add to project */}
                <button
                  onClick={() => setAddingToProject(true)}
                  title="Add to project"
                  style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: 'rgba(242,242,247,0.95)', border: 'none',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="#333" strokeWidth="1.8">
                    <rect x="1" y="3" width="12" height="10" rx="2"/>
                    <path d="M1 6h12"/>
                    <path d="M5 1h4"/>
                    <line x1="7" y1="8.5" x2="7" y2="11.5"/>
                    <line x1="5.5" y1="10" x2="8.5" y2="10"/>
                  </svg>
                </button>

                {/* Owner-only: Edit + Delete */}
                {isOwner && (
                  <>
                    <button
                      onClick={() => setEditing(true)}
                      title="Edit"
                      style={{
                        width: 30, height: 30, borderRadius: '50%',
                        background: 'rgba(242,242,247,0.95)', border: 'none',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="#333" strokeWidth="1.8">
                        <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z"/>
                      </svg>
                    </button>

                    {confirmDelete ? (
                      <button
                        onClick={handleDelete}
                        style={{
                          padding: '0 12px', height: 30, borderRadius: 32,
                          background: '#e53e3e', border: 'none',
                          cursor: 'pointer', fontSize: 11, fontWeight: 600, color: '#fff',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDelete(true)}
                        title="Delete"
                        style={{
                          width: 30, height: 30, borderRadius: '50%',
                          background: 'rgba(242,242,247,0.95)', border: 'none',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="#333" strokeWidth="1.8">
                          <polyline points="2 4 12 4"/>
                          <path d="M5 4V2h4v2"/>
                          <path d="M3 4l1 8h6l1-8"/>
                        </svg>
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Title + uploader */}
              <div style={{ color: '#fff', fontSize: 13, fontWeight: 500, marginBottom: 8, lineHeight: 1.3 }}>
                {item.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <img src={item.uploadedBy?.avatar} alt={item.uploadedBy?.name}
                  style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid rgba(255,255,255,0.7)' }} />
                <span style={{ fontSize: 12, color: 'rgba(242,242,247,0.95)', fontWeight: 400 }}>
                  {item.uploadedBy?.name}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {lightbox && <Lightbox item={item} onClose={() => setLightbox(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {editing && <EditModal item={item} onClose={() => setEditing(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {addingToProject && <ProjectPickerModal item={item} onClose={() => setAddingToProject(false)} />}
      </AnimatePresence>
    </>
  );
}
