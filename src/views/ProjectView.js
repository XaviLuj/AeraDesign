import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMedia } from '../context/MediaContext';
import Grid from '../components/Grid';
import ColumnSlider from '../components/ColumnSlider';
import UploadModal from '../components/UploadModal';

export default function ProjectView({ project, onBack }) {
  const { getProjectItems, addPage, refresh } = useMedia();
  const [activePage, setActivePage] = useState(null);
  const [columns, setColumns] = useState(4);
  const [showUpload, setShowUpload] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [addingPage, setAddingPage] = useState(false);

  const items = getProjectItems(project.id, activePage);

  function handleAddPage(e) {
    e.preventDefault();
    if (!newPageName.trim()) return;
    addPage(project.id, { name: newPageName.trim() });
    setNewPageName('');
    setAddingPage(false);
  }

  async function handleUploadClose() {
    setShowUpload(false);
    // Refresh to ensure items saved to Supabase are reflected
    await refresh();
  }

  return (
    <motion.div
      style={{ padding: '24px' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 32, fontSize: 13, fontWeight: 500,
            background: '#e8e8e8', color: '#555', border: 'none', cursor: 'pointer',
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8 1L3 6l5 5"/>
          </svg>
          Back
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 600 }}>{project.name}</h1>
        {project.description && (
          <span style={{ fontSize: 13, color: '#888' }}>{project.description}</span>
        )}
        <div style={{ flex: 1 }}/>
        <ColumnSlider columns={columns} setColumns={setColumns} min={1} max={8} />
        <button
          onClick={() => setShowUpload(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 32, fontSize: 13, fontWeight: 500,
            background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer',
          }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="6" y1="1" x2="6" y2="11"/>
            <line x1="1" y1="6" x2="11" y2="6"/>
          </svg>
          Add
        </button>
      </div>

      {/* Pages tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        <button
          onClick={() => setActivePage(null)}
          style={{
            padding: '6px 14px', borderRadius: 32, fontSize: 13, fontWeight: 500,
            background: activePage === null ? '#0a0a0a' : '#e8e8e8',
            color: activePage === null ? '#fff' : '#555',
            border: 'none', cursor: 'pointer', transition: 'all 0.15s',
          }}
        >
          All
        </button>
        {project.pages.map(pg => (
          <button
            key={pg.id}
            onClick={() => setActivePage(pg.id)}
            style={{
              padding: '6px 14px', borderRadius: 32, fontSize: 13, fontWeight: 500,
              background: activePage === pg.id ? '#0a0a0a' : '#e8e8e8',
              color: activePage === pg.id ? '#fff' : '#555',
              border: 'none', cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {pg.name}
          </button>
        ))}
        {addingPage ? (
          <form onSubmit={handleAddPage} style={{ display: 'flex', gap: 6 }}>
            <input
              autoFocus
              value={newPageName}
              onChange={e => setNewPageName(e.target.value)}
              placeholder="Page name"
              style={{
                padding: '6px 12px', borderRadius: 32, fontSize: 13,
                border: '1.5px solid #ccc', outline: 'none', background: '#fff',
              }}
            />
            <button type="submit" style={{
              padding: '6px 12px', borderRadius: 32, fontSize: 13, fontWeight: 500,
              background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer',
            }}>Add</button>
            <button type="button" onClick={() => setAddingPage(false)} style={{
              padding: '6px 12px', borderRadius: 32, fontSize: 13,
              background: '#e8e8e8', color: '#555', border: 'none', cursor: 'pointer',
            }}>Cancel</button>
          </form>
        ) : (
          <button
            onClick={() => setAddingPage(true)}
            style={{
              padding: '6px 14px', borderRadius: 32, fontSize: 13, fontWeight: 500,
              background: 'transparent', color: '#888',
              border: '1.5px dashed #ccc', cursor: 'pointer',
            }}
          >
            + Page
          </button>
        )}
      </div>

      <div style={{ fontSize: 12, color: '#aaa', marginBottom: 16 }}>
        {items.length} {items.length === 1 ? 'item' : 'items'}
        {activePage && ` · ${project.pages.find(p => p.id === activePage)?.name}`}
      </div>

      <Grid items={items} columns={columns} />

      <AnimatePresence>
        {showUpload && (
          <UploadModal
            onClose={handleUploadClose}
            defaultProjectId={project.id}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
