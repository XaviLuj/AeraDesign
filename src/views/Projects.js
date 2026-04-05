import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMedia } from '../context/MediaContext';
import ProjectView from './ProjectView';

const s = {
  section: { marginBottom: 36 },
  sectionTitle: { fontSize: 13, fontWeight: 600, color: '#888', marginBottom: 12, letterSpacing: '0.04em', textTransform: 'uppercase' },
  projectGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 12,
  },
  projectCard: {
    background: '#fff', borderRadius: 20, overflow: 'hidden',
    cursor: 'pointer', border: '1px solid #e5e5ea', transition: 'box-shadow 0.15s',
  },
  projectCover: {
    display: 'flex', flexDirection: 'row', gap: 8,
    padding: '0 10px 10px', height: 190, background: '#fff',
    overflow: 'hidden',
  },
  projectInfo: { padding: '14px 18px' },
  projectName: { fontSize: 18, fontWeight: 700, color: '#0a0a0a', marginBottom: 4 },
  projectMeta: { fontSize: 13, color: '#8e8e93' },
  iconBtn: {
    width: 26, height: 26, borderRadius: '50%',
    background: 'rgba(0,0,0,0.06)', border: 'none',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  confirmBtn: {
    padding: '2px 10px', height: 26, borderRadius: 32,
    background: '#e53e3e', border: 'none',
    cursor: 'pointer', fontSize: 11, fontWeight: 600, color: '#fff',
    whiteSpace: 'nowrap',
  },
};

function ProjectCard({ project, items, onClick, onEdit, onDelete }) {
  const projectItems = items.filter(i => i.projectId === project.id);
  const coverItems = projectItems.slice(0, 5);
  const [hovered, setHovered] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <motion.div
      style={{
        ...s.projectCard,
        boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.08)' : 'none',
        position: 'relative',
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => { setHovered(false); setConfirmDelete(false); }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      <div onClick={onClick}>
        {/* Title + count at top */}
        <div style={{ padding: '20px 20px 14px' }}>
          <div style={s.projectName}>{project.name}</div>
          <div style={s.projectMeta}>
            {projectItems.length} {projectItems.length === 1 ? 'item' : 'items'}
          </div>
        </div>

        {/* Horizontal image strip */}
        <div style={s.projectCover}>
          {coverItems.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 12, color: '#c7c7cc' }}>No media yet</span>
            </div>
          ) : (
            coverItems.map((item, i) => (
              <img
                key={i}
                src={item.thumbnail}
                alt=""
                style={{
                  height: '100%',
                  width: 'auto',
                  minWidth: 100,
                  maxWidth: 200,
                  borderRadius: 12,
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
            ))
          )}
        </div>
      </div>

      {/* Edit/Delete actions */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 5 }}
            onClick={e => e.stopPropagation()}
          >
            <button style={s.iconBtn} onClick={onEdit} title="Rename">
              <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="#555" strokeWidth="1.8">
                <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z"/>
              </svg>
            </button>
            {confirmDelete ? (
              <button style={s.confirmBtn} onClick={onDelete}>Confirm</button>
            ) : (
              <button style={s.iconBtn} onClick={() => setConfirmDelete(true)} title="Delete">
                <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="#555" strokeWidth="1.8">
                  <polyline points="2 4 12 4"/>
                  <path d="M5 4V2h4v2"/>
                  <path d="M3 4l1 8h6l1-8"/>
                </svg>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function RenameModal({ label, current, onSave, onClose }) {
  const [value, setValue] = useState(current);

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    onSave(value.trim());
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{ background: '#fff', borderRadius: 28, padding: 32, width: '100%', maxWidth: 360 }}
      >
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Rename {label}</div>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            value={value}
            onChange={e => setValue(e.target.value)}
            style={{
              width: '100%', padding: '11px 14px', borderRadius: 14,
              border: '1.5px solid #e2e2e2', fontSize: 14, outline: 'none',
              background: '#fafafa', marginBottom: 16,
            }}
          />
          <button type="submit" style={{
            width: '100%', padding: '12px', borderRadius: 32, fontSize: 14, fontWeight: 600,
            background: '#0a0a0a', color: '#fff', border: 'none', cursor: 'pointer', marginBottom: 8,
          }}>Save</button>
          <button type="button" onClick={onClose} style={{
            width: '100%', padding: '11px', borderRadius: 32, fontSize: 13.5,
            background: '#f0f0f5', color: '#555', border: 'none', cursor: 'pointer',
          }}>Cancel</button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function Projects({ searchQuery, showNewProject, setShowNewProject }) {
  const { projects, items, addProject, updateProject, deleteProject } = useMedia();
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [newProjectName, setNewProjectName] = useState('');

  const [renaming, setRenaming] = useState(null);

  const activeProject = activeProjectId ? projects.find(p => p.id === activeProjectId) : null;

  if (activeProject) {
    return <ProjectView project={activeProject} onBack={() => setActiveProjectId(null)} />;
  }

  const filtered = searchQuery
    ? projects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : projects;

  async function handleAddProject(e) {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    await addProject({ name: newProjectName.trim(), description: '' });
    setNewProjectName('');
    setShowNewProject(false);
  }

  return (
    <motion.div
      style={{ padding: '24px' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Projects section */}
      <div style={s.section}>
        <div style={{ marginBottom: 12 }}>
          <div style={s.sectionTitle}>Projects</div>
        </div>

        {/* New project form */}
        {showNewProject && (
          <form onSubmit={handleAddProject} style={{ marginBottom: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              autoFocus
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
              placeholder="Project name"
              style={{
                flex: 1, minWidth: 180, padding: '10px 14px', borderRadius: 14, border: '1.5px solid #ccc',
                fontSize: 14, outline: 'none', background: '#fff',
              }}
            />
            <select
              value={newProjectFolder}
              onChange={e => setNewProjectFolder(e.target.value)}
              style={{
                padding: '10px 14px', borderRadius: 14, border: '1.5px solid #ccc',
                fontSize: 13, outline: 'none', background: '#fff',
              }}
            >
              <option value="">No folder</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <button type="submit" style={{
              padding: '10px 16px', borderRadius: 32, background: '#0a0a0a', color: '#fff',
              fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer',
            }}>Create</button>
            <button type="button" onClick={() => setShowNewProject(false)} style={{
              padding: '10px 16px', borderRadius: 32, background: '#e5e5ea', color: '#555',
              fontSize: 13, border: 'none', cursor: 'pointer',
            }}>Cancel</button>
          </form>
        )}

        <div style={s.projectGrid}>
          {filtered.map(p => (
            <ProjectCard
              key={p.id}
              project={p}
              items={items}
              onClick={() => setActiveProjectId(p.id)}
              onEdit={() => setRenaming({ type: 'project', id: p.id, name: p.name })}
              onDelete={() => deleteProject(p.id)}
            />
          ))}
        </div>
      </div>

      {/* Rename modal */}
      <AnimatePresence>
        {renaming && (
          <RenameModal
            label={renaming.type}
            current={renaming.name}
            onSave={name => {
              if (renaming.type === 'project') updateProject(renaming.id, { name });
              else updateFolder(renaming.id, { name });
            }}
            onClose={() => setRenaming(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
