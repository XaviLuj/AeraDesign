import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useMedia } from '../context/MediaContext';
import { supabase } from '../lib/supabase';

const MEDIA_TYPES = ['image', 'video', 'gif', 'svg', 'link'];

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 500, backdropFilter: 'blur(10px)',
  },
  card: {
    background: '#fff', borderRadius: 32, padding: '36px',
    width: '100%', maxWidth: 480, boxShadow: '0 24px 80px rgba(0,0,0,0.12)',
    position: 'relative', maxHeight: '90vh', overflowY: 'auto',
  },
  close: {
    position: 'absolute', top: 18, right: 18,
    width: 30, height: 30, borderRadius: 99, background: '#f0f0f0',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', border: 'none',
  },
  title: { fontSize: 18, fontWeight: 600, marginBottom: 24 },
  label: { fontSize: 12, fontWeight: 500, color: '#666', marginBottom: 6, display: 'block' },
  input: {
    width: '100%', padding: '11px 14px', borderRadius: 14,
    border: '1.5px solid #e2e2e2', fontSize: 14, outline: 'none',
    background: '#fafafa', color: '#0a0a0a', marginBottom: 14,
  },
  typeRow: { display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' },
  typeBtn: (active) => ({
    padding: '6px 14px', borderRadius: 32, fontSize: 12.5, fontWeight: 500,
    background: active ? '#0a0a0a' : '#f0f0f0',
    color: active ? '#fff' : '#555',
    border: 'none', cursor: 'pointer', transition: 'all 0.15s',
  }),
  dropzone: (drag) => ({
    border: `2px dashed ${drag ? '#0a0a0a' : '#d8d8d8'}`,
    borderRadius: 20, padding: '32px 24px', textAlign: 'center',
    marginBottom: 14, cursor: 'pointer', transition: 'all 0.2s',
    background: drag ? '#f5f5f5' : 'transparent',
  }),
  btn: {
    width: '100%', padding: '13px', borderRadius: 32, fontSize: 14, fontWeight: 600,
    background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer', marginTop: 4,
  },
  btnSecondary: {
    width: '100%', padding: '11px', borderRadius: 32, fontSize: 13.5, fontWeight: 500,
    background: '#f0f0f0', color: '#0a0a0a', border: 'none', cursor: 'pointer', marginTop: 8,
  },
  select: {
    width: '100%', padding: '11px 14px', borderRadius: 14,
    border: '1.5px solid #e2e2e2', fontSize: 14, outline: 'none',
    background: '#fafafa', color: '#0a0a0a', marginBottom: 14, appearance: 'none',
  },
};

function captureVideoThumbnail(file) {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    const objUrl = URL.createObjectURL(file);
    video.src = objUrl;
    video.onloadeddata = () => {
      video.currentTime = 1;
    };
    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      URL.revokeObjectURL(objUrl);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    video.onerror = () => { URL.revokeObjectURL(objUrl); resolve(null); };
  });
}

async function fetchOgData(url) {
  try {
    const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
    const json = await res.json();
    if (json.status === 'success') {
      return {
        thumbnail: json.data?.image?.url || json.data?.screenshot?.url || null,
        title: json.data?.title || '',
      };
    }
  } catch (_) {}
  return { thumbnail: null, title: '' };
}

export default function UploadModal({ onClose, defaultProjectId }) {
  const { user } = useAuth();
  const { addItem, projects } = useMedia();
  const [mediaType, setMediaType] = useState('image');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [selectedProject, setSelectedProject] = useState(defaultProjectId || '');
  const [selectedPage, setSelectedPage] = useState('');
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState(null);
  const [localFile, setLocalFile] = useState(null);
  const [ogThumbnail, setOgThumbnail] = useState(null);
  const [ogFetching, setOgFetching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef(null);
  const debounceRef = useRef(null);

  const currentProject = projects.find(p => p.id === selectedProject);

  // Auto-fetch OG data when a link URL is entered
  const handleLinkUrlChange = useCallback((val) => {
    setUrl(val);
    setOgThumbnail(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val || !val.startsWith('http')) return;
    debounceRef.current = setTimeout(async () => {
      setOgFetching(true);
      const { thumbnail, title: ogTitle } = await fetchOgData(val);
      setOgThumbnail(thumbnail);
      if (ogTitle && !title) setTitle(ogTitle);
      setOgFetching(false);
    }, 700);
  }, [title]);

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  async function handleFile(file) {
    if (!file) return;
    setLocalFile(file);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));

    if (file.type.startsWith('video/')) {
      const thumb = await captureVideoThumbnail(file);
      setPreview(thumb); // show the captured frame as preview
    } else {
      const reader = new FileReader();
      reader.onload = e => setPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setUploadError('');
    setUploading(true);

    let finalUrl = url;
    let thumbnail = mediaType === 'link' ? ogThumbnail || null : url;

    // Upload local file to Supabase Storage
    if (localFile) {
      const ext = localFile.name.split('.').pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: storageError } = await supabase.storage
        .from('media')
        .upload(path, localFile, { upsert: true });

      if (storageError) {
        setUploadError('Upload failed: ' + storageError.message);
        setUploading(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(path);
      finalUrl = publicUrl;

      // For videos, upload the captured thumbnail frame separately
      if (localFile.type.startsWith('video/') && preview) {
        const thumbPath = `${user.id}/thumb_${Date.now()}.jpg`;
        const base64 = preview.split(',')[1];
        const byteArr = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        const { error: thumbError } = await supabase.storage
          .from('media')
          .upload(thumbPath, byteArr, { contentType: 'image/jpeg', upsert: true });
        if (!thumbError) {
          const { data: { publicUrl: thumbUrl } } = supabase.storage.from('media').getPublicUrl(thumbPath);
          thumbnail = thumbUrl;
        } else {
          thumbnail = publicUrl; // fallback to video URL
        }
      } else {
        thumbnail = publicUrl;
      }
    }

    await addItem({
      type: mediaType,
      url: finalUrl,
      thumbnail,
      title: title || 'Untitled',
      tags: [],
      projectId: selectedProject || null,
      pageId: selectedPage || null,
    });

    setUploading(false);
    onClose();
  }

  return (
    <motion.div
      style={s.overlay}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        style={s.card}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      >
        <button style={s.close} onClick={onClose}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#666" strokeWidth="2">
            <line x1="1" y1="1" x2="11" y2="11"/>
            <line x1="11" y1="1" x2="1" y2="11"/>
          </svg>
        </button>

        <div style={s.title}>Add media</div>

        <form onSubmit={handleSubmit}>
          <label style={s.label}>Type</label>
          <div style={s.typeRow}>
            {MEDIA_TYPES.map(t => (
              <button key={t} type="button" style={s.typeBtn(mediaType === t)}
                onClick={() => { setMediaType(t); setOgThumbnail(null); setUrl(''); }}>
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {/* File drop zone (not for links) */}
          {mediaType !== 'link' && (
            <>
              <div
                style={s.dropzone(drag)}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                {preview ? (
                  <img src={preview} alt="preview" style={{ maxHeight: 120, borderRadius: 12, objectFit: 'contain' }}/>
                ) : (
                  <>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="1.5" style={{ marginBottom: 8 }}>
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                      <polyline points="17 8 12 3 7 8"/>
                      <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    <div style={{ fontSize: 13, color: '#888' }}>Drop a file or click to browse</div>
                    <div style={{ fontSize: 11, color: '#bbb', marginTop: 4 }}>PNG, JPG, GIF, SVG, MP4</div>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" style={{ display: 'none' }} accept="image/*,video/*,.svg,.gif"
                onChange={e => handleFile(e.target.files[0])} />
              <label style={s.label}>Or paste URL</label>
            </>
          )}

          {/* Link URL input */}
          {mediaType === 'link' && (
            <>
              <label style={s.label}>URL</label>
              <input
                style={s.input}
                placeholder="https://..."
                value={url}
                onChange={e => handleLinkUrlChange(e.target.value)}
                required
                autoFocus
              />
              {/* OG preview */}
              <AnimatePresence>
                {ogFetching && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ fontSize: 12, color: '#aaa', marginBottom: 12, marginTop: -8 }}
                  >
                    Fetching preview…
                  </motion.div>
                )}
                {ogThumbnail && !ogFetching && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ marginBottom: 14, borderRadius: 16, overflow: 'hidden' }}
                  >
                    <img
                      src={ogThumbnail}
                      alt="Link preview"
                      style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 16 }}
                    />
                  </motion.div>
                )}
                {!ogFetching && url.startsWith('http') && !ogThumbnail && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ fontSize: 12, color: '#bbb', marginBottom: 12, marginTop: -8 }}
                  >
                    No preview found for this URL
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* URL for non-link types without a local file */}
          {mediaType !== 'link' && !localFile && (
            <input
              style={s.input}
              placeholder="https://example.com/image.png"
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
          )}

          <label style={s.label}>Title</label>
          <input
            style={s.input}
            placeholder="Give it a name..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <label style={s.label}>Project (optional)</label>
          <select style={s.select} value={selectedProject}
            onChange={e => { setSelectedProject(e.target.value); setSelectedPage(''); }}>
            <option value="">No project</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          {currentProject && currentProject.pages.length > 0 && (
            <>
              <label style={s.label}>Page (optional)</label>
              <select style={s.select} value={selectedPage} onChange={e => setSelectedPage(e.target.value)}>
                <option value="">No page</option>
                {currentProject.pages.map(pg => <option key={pg.id} value={pg.id}>{pg.name}</option>)}
              </select>
            </>
          )}

          {uploadError && (
            <div style={{ fontSize: 13, color: '#c0392b', background: '#fdf0ef', borderRadius: 10, padding: '10px 14px', marginBottom: 10 }}>
              {uploadError}
            </div>
          )}
          <button type="submit" style={{ ...s.btn, opacity: uploading ? 0.6 : 1 }} disabled={uploading}>
            {uploading ? 'Uploading…' : 'Add to collection'}
          </button>
          <button type="button" style={s.btnSecondary} onClick={onClose} disabled={uploading}>Cancel</button>
        </form>
      </motion.div>
    </motion.div>
  );
}
