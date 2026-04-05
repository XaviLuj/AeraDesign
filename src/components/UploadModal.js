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
    width: 30, height: 30, borderRadius: 99, background: '#f0f0f5',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', border: 'none',
  },
  title: { fontSize: 18, fontWeight: 600, marginBottom: 24 },
  label: { fontSize: 12, fontWeight: 500, color: '#6b6b80', marginBottom: 6, display: 'block' },
  input: {
    width: '100%', padding: '11px 14px', borderRadius: 14,
    border: '1.5px solid #d1d1d6', fontSize: 14, outline: 'none',
    background: '#fafafa', color: '#0a0a0a', marginBottom: 14,
  },
  typeRow: { display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' },
  typeBtn: (active) => ({
    padding: '6px 14px', borderRadius: 32, fontSize: 12.5, fontWeight: 500,
    background: active ? '#0a0a0a' : '#f0f0f5',
    color: active ? '#fff' : '#6b6b80',
    border: 'none', cursor: 'pointer', transition: 'all 0.15s',
  }),
  dropzone: (drag) => ({
    border: `2px dashed ${drag ? '#0a0a0a' : '#c7c7cc'}`,
    borderRadius: 20, padding: '32px 24px', textAlign: 'center',
    marginBottom: 14, cursor: 'pointer', transition: 'all 0.2s',
    background: drag ? '#f0f0f5' : 'transparent',
  }),
  btn: {
    width: '100%', padding: '13px', borderRadius: 32, fontSize: 14, fontWeight: 600,
    background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer', marginTop: 4,
  },
  btnSecondary: {
    width: '100%', padding: '11px', borderRadius: 32, fontSize: 13.5, fontWeight: 500,
    background: '#f0f0f5', color: '#0a0a0a', border: 'none', cursor: 'pointer', marginTop: 8,
  },
  select: {
    width: '100%', padding: '11px 14px', borderRadius: 14,
    border: '1.5px solid #d1d1d6', fontSize: 14, outline: 'none',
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
    video.onloadeddata = () => { video.currentTime = 1; };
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

async function uploadFileToSupabase(file, userId) {
  const ext = file.name.split('.').pop();
  const path = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(path);
  return publicUrl;
}

async function uploadThumbnailToSupabase(dataUrl, userId) {
  const thumbPath = `${userId}/thumb_${Date.now()}.jpg`;
  const base64 = dataUrl.split(',')[1];
  const byteArr = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  const { error } = await supabase.storage.from('media').upload(thumbPath, byteArr, { contentType: 'image/jpeg', upsert: true });
  if (error) return null;
  const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(thumbPath);
  return publicUrl;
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
  const [previews, setPreviews] = useState([]); // [{dataUrl, file}]
  const [localFiles, setLocalFiles] = useState([]);
  const [ogThumbnail, setOgThumbnail] = useState(null);
  const [ogFetching, setOgFetching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef(null);
  const debounceRef = useRef(null);

  const currentProject = projects.find(p => p.id === selectedProject);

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

  async function processFiles(files) {
    const fileArray = Array.from(files);
    setLocalFiles(fileArray);

    // Generate previews for all files
    const newPreviews = await Promise.all(fileArray.map(async (file) => {
      if (file.type.startsWith('video/')) {
        const thumb = await captureVideoThumbnail(file);
        return { dataUrl: thumb, file };
      } else {
        return new Promise(resolve => {
          const reader = new FileReader();
          reader.onload = e => resolve({ dataUrl: e.target.result, file });
          reader.readAsDataURL(file);
        });
      }
    }));

    setPreviews(newPreviews);
    // Set title from first file if not set
    if (!title && fileArray.length === 1) {
      setTitle(fileArray[0].name.replace(/\.[^.]+$/, ''));
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDrag(false);
    const files = e.dataTransfer.files;
    if (files.length) processFiles(files);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setUploadError('');
    setUploading(true);

    try {
      // Link type: single item
      if (mediaType === 'link') {
        await addItem({
          type: 'link',
          url,
          thumbnail: ogThumbnail || null,
          title: title || 'Untitled',
          tags: [],
          projectId: selectedProject || null,
          pageId: selectedPage || null,
        });
      } else if (localFiles.length > 0) {
        // Upload multiple files
        setUploadProgress({ current: 0, total: localFiles.length });

        for (let i = 0; i < localFiles.length; i++) {
          const file = localFiles[i];
          const preview = previews[i];
          setUploadProgress({ current: i + 1, total: localFiles.length });

          const fileUrl = await uploadFileToSupabase(file, user.id);
          let thumbnail = fileUrl;

          // For videos, upload the captured thumbnail separately
          if (file.type.startsWith('video/') && preview?.dataUrl) {
            const thumbUrl = await uploadThumbnailToSupabase(preview.dataUrl, user.id);
            if (thumbUrl) thumbnail = thumbUrl;
          }

          const itemTitle = localFiles.length === 1
            ? (title || file.name.replace(/\.[^.]+$/, ''))
            : file.name.replace(/\.[^.]+$/, '');

          await addItem({
            type: mediaType,
            url: fileUrl,
            thumbnail,
            title: itemTitle || 'Untitled',
            tags: [],
            projectId: selectedProject || null,
            pageId: selectedPage || null,
          });
        }
      } else if (url) {
        // URL-only (no local file)
        await addItem({
          type: mediaType,
          url,
          thumbnail: url,
          title: title || 'Untitled',
          tags: [],
          projectId: selectedProject || null,
          pageId: selectedPage || null,
        });
      }
    } catch (err) {
      setUploadError('Upload failed: ' + err.message);
      setUploading(false);
      return;
    }

    setUploading(false);
    onClose();
  }

  const fileCount = localFiles.length;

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
                onClick={() => { setMediaType(t); setOgThumbnail(null); setUrl(''); setLocalFiles([]); setPreviews([]); }}>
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
                {previews.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    {/* Show first preview image */}
                    <img
                      src={previews[0].dataUrl}
                      alt="preview"
                      style={{ maxHeight: 100, borderRadius: 10, objectFit: 'contain' }}
                    />
                    {previews.length > 1 && (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        background: '#0a0a0a', color: '#fff',
                        fontSize: 12, fontWeight: 600,
                        padding: '4px 12px', borderRadius: 32,
                      }}>
                        +{previews.length - 1} more file{previews.length > 2 ? 's' : ''}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth="1.5" style={{ marginBottom: 8 }}>
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                      <polyline points="17 8 12 3 7 8"/>
                      <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    <div style={{ fontSize: 13, color: '#6b6b80' }}>Drop files or click to browse</div>
                    <div style={{ fontSize: 11, color: '#8e8e93', marginTop: 4 }}>
                      PNG, JPG, GIF, SVG, MP4 · Multiple files supported
                    </div>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                multiple
                style={{ display: 'none' }}
                accept="image/*,video/*,.svg,.gif"
                onChange={e => processFiles(e.target.files)}
              />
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
              <AnimatePresence>
                {ogFetching && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ fontSize: 12, color: '#8e8e93', marginBottom: 12, marginTop: -8 }}
                  >
                    Fetching preview…
                  </motion.div>
                )}
                {ogThumbnail && !ogFetching && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ marginBottom: 14, borderRadius: 16, overflow: 'hidden' }}
                  >
                    <img src={ogThumbnail} alt="Link preview"
                      style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 16 }} />
                  </motion.div>
                )}
                {!ogFetching && url.startsWith('http') && !ogThumbnail && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ fontSize: 12, color: '#c7c7cc', marginBottom: 12, marginTop: -8 }}
                  >
                    No preview found for this URL
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* URL for non-link types without a local file */}
          {mediaType !== 'link' && fileCount === 0 && (
            <input
              style={s.input}
              placeholder="https://example.com/image.png"
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
          )}

          {/* Title (only for single file or URL) */}
          {(fileCount <= 1 || mediaType === 'link') && (
            <>
              <label style={s.label}>Title</label>
              <input
                style={s.input}
                placeholder="Give it a name..."
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </>
          )}
          {fileCount > 1 && (
            <div style={{ fontSize: 12, color: '#8e8e93', marginBottom: 14 }}>
              {fileCount} files — each will be saved with its filename as title
            </div>
          )}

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
            {uploading
              ? uploadProgress.total > 1
                ? `Uploading ${uploadProgress.current} of ${uploadProgress.total}…`
                : 'Uploading…'
              : fileCount > 1
                ? `Add ${fileCount} files`
                : 'Add to collection'
            }
          </button>
          <button type="button" style={s.btnSecondary} onClick={onClose} disabled={uploading}>Cancel</button>
        </form>
      </motion.div>
    </motion.div>
  );
}
