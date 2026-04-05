import React, { createContext, useContext, useState } from 'react';

const MediaContext = createContext(null);

const SAMPLE_ITEMS = [
  {
    id: 'm1',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    title: 'Abstract Gradients',
    uploadedBy: { id: 'u1', name: 'Marvin Schwaibold', avatar: 'https://i.pravatar.cc/150?img=11' },
    tags: ['color', 'abstract'],
    projectId: 'p1',
    pageId: 'pg1',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'm2',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
    title: 'Neon Shapes',
    uploadedBy: { id: 'u2', name: 'Sofia Reyes', avatar: 'https://i.pravatar.cc/150?img=5' },
    tags: ['neon', 'shapes'],
    projectId: 'p1',
    pageId: 'pg1',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'm3',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1545987796-200677ee1011?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1545987796-200677ee1011?w=400',
    title: 'UI Typography',
    uploadedBy: { id: 'u3', name: 'Leo Kimura', avatar: 'https://i.pravatar.cc/150?img=60' },
    tags: ['typography', 'ui'],
    projectId: 'p1',
    pageId: 'pg2',
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'm4',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    title: 'Portrait Study',
    uploadedBy: { id: 'u2', name: 'Sofia Reyes', avatar: 'https://i.pravatar.cc/150?img=5' },
    tags: ['portrait', 'photo'],
    projectId: null,
    pageId: null,
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'm5',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=400',
    title: 'Mobile Interface',
    uploadedBy: { id: 'u1', name: 'Marvin Schwaibold', avatar: 'https://i.pravatar.cc/150?img=11' },
    tags: ['mobile', 'ui', 'app'],
    projectId: 'p2',
    pageId: 'pg3',
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: 'm6',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1616400619175-5beda3a17896?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1616400619175-5beda3a17896?w=400',
    title: 'Dashboard Dark',
    uploadedBy: { id: 'u3', name: 'Leo Kimura', avatar: 'https://i.pravatar.cc/150?img=60' },
    tags: ['dashboard', 'dark', 'data'],
    projectId: 'p2',
    pageId: 'pg3',
    createdAt: Date.now() - 86400000 * 6,
  },
  {
    id: 'm7',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    title: 'Product Photo',
    uploadedBy: { id: 'u1', name: 'Marvin Schwaibold', avatar: 'https://i.pravatar.cc/150?img=11' },
    tags: ['product', 'photo'],
    projectId: null,
    pageId: null,
    createdAt: Date.now() - 86400000 * 7,
  },
  {
    id: 'm8',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
    title: 'Brand Identity',
    uploadedBy: { id: 'u2', name: 'Sofia Reyes', avatar: 'https://i.pravatar.cc/150?img=5' },
    tags: ['branding', 'identity'],
    projectId: 'p2',
    pageId: 'pg4',
    createdAt: Date.now() - 86400000 * 8,
  },
  {
    id: 'm9',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400',
    title: 'Gradient Wave',
    uploadedBy: { id: 'u3', name: 'Leo Kimura', avatar: 'https://i.pravatar.cc/150?img=60' },
    tags: ['gradient', 'abstract'],
    projectId: null,
    pageId: null,
    createdAt: Date.now() - 86400000 * 9,
  },
  {
    id: 'm10',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400',
    title: 'Workspace Setup',
    uploadedBy: { id: 'u1', name: 'Marvin Schwaibold', avatar: 'https://i.pravatar.cc/150?img=11' },
    tags: ['workspace', 'minimal'],
    projectId: 'p1',
    pageId: 'pg2',
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: 'm11',
    type: 'link',
    url: 'https://dribbble.com',
    thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400',
    title: 'Dribbble – Design Inspiration',
    uploadedBy: { id: 'u2', name: 'Sofia Reyes', avatar: 'https://i.pravatar.cc/150?img=5' },
    tags: ['resource', 'inspiration'],
    projectId: null,
    pageId: null,
    createdAt: Date.now() - 86400000 * 11,
  },
  {
    id: 'm12',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400',
    title: 'Office Interior',
    uploadedBy: { id: 'u3', name: 'Leo Kimura', avatar: 'https://i.pravatar.cc/150?img=60' },
    tags: ['interior', 'space'],
    projectId: 'p2',
    pageId: 'pg4',
    createdAt: Date.now() - 86400000 * 12,
  },
];

const SAMPLE_FOLDERS = [
  { id: 'f1', name: 'Demo Night', projectCount: 3 },
  { id: 'f2', name: 'Client Work', projectCount: 5 },
];

const SAMPLE_PROJECTS = [
  {
    id: 'p1',
    name: 'Ui Exploration',
    folderId: 'f1',
    description: 'UI patterns and components',
    pages: [
      { id: 'pg1', name: 'Mood Board' },
      { id: 'pg2', name: 'References' },
    ],
  },
  {
    id: 'p2',
    name: 'Brand System',
    folderId: 'f1',
    description: 'Brand guidelines and assets',
    pages: [
      { id: 'pg3', name: 'Mobile' },
      { id: 'pg4', name: 'Print' },
    ],
  },
  {
    id: 'p3',
    name: 'Research Archive',
    folderId: 'f1',
    description: 'UX research materials',
    pages: [
      { id: 'pg5', name: 'User Interviews' },
    ],
  },
  {
    id: 'p4',
    name: 'Pitch Deck',
    folderId: 'f2',
    description: 'Client presentation assets',
    pages: [
      { id: 'pg6', name: 'Slides' },
    ],
  },
];

export function MediaProvider({ children }) {
  const [items, setItems] = useState(SAMPLE_ITEMS);
  const [folders, setFolders] = useState(SAMPLE_FOLDERS);
  const [projects, setProjects] = useState(SAMPLE_PROJECTS);

  function addItem(item) {
    setItems(prev => [item, ...prev]);
  }

  function addProject(project) {
    setProjects(prev => [...prev, project]);
    setFolders(prev =>
      prev.map(f =>
        f.id === project.folderId ? { ...f, projectCount: f.projectCount + 1 } : f
      )
    );
  }

  function addFolder(folder) {
    setFolders(prev => [...prev, folder]);
  }

  function addPage(projectId, page) {
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId ? { ...p, pages: [...p.pages, page] } : p
      )
    );
  }

  function getProjectItems(projectId, pageId) {
    return items.filter(item =>
      item.projectId === projectId && (pageId ? item.pageId === pageId : true)
    );
  }

  function addItemToProject(itemId, projectId, pageId) {
    setItems(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, projectId, pageId } : item
      )
    );
  }

  return (
    <MediaContext.Provider value={{
      items, folders, projects,
      addItem, addProject, addFolder, addPage,
      getProjectItems, addItemToProject,
    }}>
      {children}
    </MediaContext.Provider>
  );
}

export function useMedia() {
  return useContext(MediaContext);
}
