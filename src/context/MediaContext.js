import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const MediaContext = createContext(null);

export function MediaProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [folders, setFolders] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [foldersRes, projectsRes, pagesRes, itemsRes] = await Promise.all([
      supabase.from('folders').select('*').eq('user_id', user.id).order('created_at'),
      supabase.from('projects').select('*').eq('user_id', user.id).order('created_at'),
      supabase.from('pages').select('*').order('created_at'),
      supabase.from('media_items').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]);

    if (itemsRes.error) console.error('media_items fetch error:', itemsRes.error);
    if (foldersRes.error) console.error('folders fetch error:', foldersRes.error);
    if (projectsRes.error) console.error('projects fetch error:', projectsRes.error);

    const fetchedProjects = (projectsRes.data || []).map(p => ({
      ...p,
      folderId: p.folder_id,
      pages: (pagesRes.data || []).filter(pg => pg.project_id === p.id),
    }));

    const fetchedItems = (itemsRes.data || []).map(item => ({
      ...item,
      projectId: item.project_id,
      pageId: item.page_id,
      uploadedBy: {
        id: item.user_id,
        name: user.name,
        avatar: user.avatar,
      },
    }));

    setFolders(foldersRes.data || []);
    setProjects(fetchedProjects);
    setItems(fetchedItems);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function addItem(itemData) {
    const { data, error } = await supabase.from('media_items').insert({
      user_id: user.id,
      type: itemData.type,
      url: itemData.url,
      thumbnail: itemData.thumbnail,
      title: itemData.title,
      tags: itemData.tags || [],
      project_id: itemData.projectId || null,
      page_id: itemData.pageId || null,
    }).select('*').single();

    if (error) { console.error('addItem error:', error); return; }

    setItems(prev => [{
      ...data,
      projectId: data.project_id,
      pageId: data.page_id,
      uploadedBy: {
        id: data.user_id,
        name: user.name,
        avatar: user.avatar,
      },
    }, ...prev]);
  }

  async function addFolder(folder) {
    const { data, error } = await supabase.from('folders').insert({
      user_id: user.id,
      name: folder.name,
    }).select().single();
    if (error) { console.error(error); return; }
    setFolders(prev => [...prev, data]);
  }

  async function addProject(project) {
    const { data, error } = await supabase.from('projects').insert({
      user_id: user.id,
      folder_id: project.folderId || null,
      name: project.name,
      description: project.description || '',
    }).select().single();
    if (error) { console.error(error); return; }
    setProjects(prev => [...prev, { ...data, folderId: data.folder_id, pages: [] }]);
  }

  async function addPage(projectId, page) {
    const { data, error } = await supabase.from('pages').insert({
      project_id: projectId,
      name: page.name,
    }).select().single();
    if (error) { console.error(error); return; }
    setProjects(prev =>
      prev.map(p => p.id === projectId ? { ...p, pages: [...p.pages, data] } : p)
    );
  }

  async function deleteItem(itemId) {
    const { error } = await supabase.from('media_items').delete().eq('id', itemId);
    if (error) { console.error('deleteItem error:', error); return; }
    setItems(prev => prev.filter(i => i.id !== itemId));
  }

  async function updateItem(itemId, changes) {
    const { error } = await supabase.from('media_items').update({
      title: changes.title,
    }).eq('id', itemId);
    if (error) { console.error('updateItem error:', error); return; }
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, ...changes } : i));
  }

  function getProjectItems(projectId, pageId) {
    return items.filter(item =>
      item.projectId === projectId && (pageId ? item.pageId === pageId : true)
    );
  }

  return (
    <MediaContext.Provider value={{
      items, folders, projects, loading,
      addItem, addFolder, addProject, addPage,
      deleteItem, updateItem,
      getProjectItems, refresh: fetchAll,
    }}>
      {children}
    </MediaContext.Provider>
  );
}

export function useMedia() {
  return useContext(MediaContext);
}
