import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMedia } from '../context/MediaContext';
import ProjectView from './ProjectView';

const s = {
  section: { marginBottom: 36 },
  sectionTitle: { fontSize: 13, fontWeight: 600, color: '#888', marginBottom: 12, letterSpacing: '0.04em', textTransform: 'uppercase' },
  folderCard: {
    background: '#fff', borderRadius: 24, padding: '20px 24px',
    cursor: 'pointer', transition: 'box-shadow 0.15s',
    border: '1px solid #ebebeb',
  },
  folderName: { fontSize: 16, fontWeight: 600, color: '#0a0a0a', marginBottom: 3 },
  folderMeta: { fontSize: 13, color: '#aaa' },
  projectGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 12,
  },
  projectCard: {
    background: '#fff', borderRadius: 24, overflow: 'hidden',
    cursor: 'pointer', border: '1px solid #ebebeb', transition: 'box-shadow 0.15s',
  },
  projectCover: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4,
    padding: 4, height: 160, background: '#f0f0f0',
  },
  projectInfo: { padding: '14px 18px' },
  projectName: { fontSize: 15, fontWeight: 600 },
  projectMeta: { fontSize: 12, color: '#aaa', marginTop: 3 },
  addBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 6, padding: '10px 0', borderRadius: 24,
    border: '1.5px dashed #d0d0d0', cursor: 'pointer',
    fontSize: 13, fontWeight: 500, color: '#888', background: 'transparent',
    transition: 'all 0.15s', width: '100%',
  },
};

function ProjectCard({ project, items, onClick }) {
  const coverItems = items.filter(i => i.projectId === project.id).slice(0, 4);
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      style={{ ...s.projectCard, boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.08)' : 'none' }}
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      <div style={s.projectCover}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ borderRadius: 10, overflow: 'hidden', background: '#e2e2e2' }}>
            {coverItems[i] ? (
              <img
                src={coverItems[i].thumbnail}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : null}
          </div>
        ))}
      </div>
      <div style={s.projectInfo}>
        <div style={s.projectName}>{project.name}</div>
        <div style={s.projectMeta}>
          {items.filter(i => i.projectId === project.id).length} artifacts
          · {project.pages.length} {project.pages.length === 1 ? 'page' : 'pages'}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects({ searchQuery }) {
  const { folders, projects, items, addProject, addFolder } = useMedia();
  const [activeProject, setActiveProject] = useState(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectFolder, setNewProjectFolder] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState(folders.map(f => f.id));

  if (activeProject) {
    return <ProjectView project={activeProject} onBack={() => setActiveProject(null)} />;
  }

  const filtered = searchQuery
    ? projects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : projects;

  function toggleFolder(fId) {
    setExpandedFolders(prev =>
      prev.includes(fId) ? prev.filter(id => id !== fId) : [...prev, fId]
    );
  }

  function handleAddProject(e) {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    const project = {
      id: 'p' + Date.now(),
      name: newProjectName.trim(),
      folderId: newProjectFolder || null,
      description: '',
      pages: [],
    };
    addProject(project);
    setNewProjectName('');
    setNewProjectFolder('');
    setShowNewProject(false);
  }

  function handleAddFolder(e) {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    addFolder({ id: 'f' + Date.now(), name: newFolderName.trim(), projectCount: 0 });
    setNewFolderName('');
    setShowNewFolder(false);
  }

  const ungrouped = filtered.filter(p => !p.folderId);

  return (
    <motion.div
      style={{ padding: '24px' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Folders section */}
      {!searchQuery && (
        <div style={s.section}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
            <div style={s.sectionTitle}>Folders</div>
            <div style={{ flex: 1 }} />
            {!showNewFolder && (
              <button
                onClick={() => setShowNewFolder(true)}
                style={{ fontSize: 12, color: '#aaa', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                + New folder
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {folders.map(folder => {
              const folderProjects = projects.filter(p => p.folderId === folder.id);
              const expanded = expandedFolders.includes(folder.id);
              return (
                <div key={folder.id}>
                  <div
                    style={{ ...s.folderCard, display: 'flex', alignItems: 'center' }}
                    onClick={() => toggleFolder(folder.id)}
                  >
                    <svg
                      width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#aaa" strokeWidth="1.8"
                      style={{ marginRight: 10, transition: 'transform 0.2s', transform: expanded ? 'rotate(90deg)' : 'none' }}
                    >
                      <polyline points="5 2 11 7 5 12"/>
                    </svg>
                    <div>
                      <div style={s.folderName}>{folder.name}</div>
                      <div style={s.folderMeta}>{folderProjects.length} {folderProjects.length === 1 ? 'project' : 'projects'}</div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {expanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{ ...s.projectGrid, padding: '10px 0 4px 0' }}>
                          {folderProjects.map(p => (
                            <ProjectCard
                              key={p.id}
                              project={p}
                              items={items}
                              onClick={() => setActiveProject(p)}
                            />
                          ))}
                          <button style={s.addBtn} onClick={() => { setNewProjectFolder(folder.id); setShowNewProject(true); }}>
                            + New project
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* New folder form */}
            {showNewFolder && (
              <form onSubmit={handleAddFolder} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  autoFocus
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  placeholder="Folder name"
                  style={{
                    flex: 1, padding: '10px 14px', borderRadius: 14, border: '1.5px solid #ccc',
                    fontSize: 14, outline: 'none', background: '#fff',
                  }}
                />
                <button type="submit" style={{
                  padding: '10px 16px', borderRadius: 32, background: '#0a0a0a', color: '#fff',
                  fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer',
                }}>Create</button>
                <button type="button" onClick={() => setShowNewFolder(false)} style={{
                  padding: '10px 16px', borderRadius: 32, background: '#e8e8e8', color: '#555',
                  fontSize: 13, border: 'none', cursor: 'pointer',
                }}>Cancel</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Projects section */}
      <div style={s.section}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
          <div style={s.sectionTitle}>Projects</div>
          <div style={{ flex: 1 }}/>
          {!showNewProject && (
            <button
              onClick={() => setShowNewProject(true)}
              style={{ fontSize: 12, color: '#aaa', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              + New project
            </button>
          )}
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
              padding: '10px 16px', borderRadius: 32, background: '#e8e8e8', color: '#555',
              fontSize: 13, border: 'none', cursor: 'pointer',
            }}>Cancel</button>
          </form>
        )}

        <div style={s.projectGrid}>
          {(searchQuery ? filtered : ungrouped).map(p => (
            <ProjectCard key={p.id} project={p} items={items} onClick={() => setActiveProject(p)} />
          ))}
          {!searchQuery && (
            <button style={s.addBtn} onClick={() => setShowNewProject(true)}>
              + New project
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
