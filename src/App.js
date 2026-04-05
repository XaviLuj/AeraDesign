import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MediaProvider } from './context/MediaContext';
import AuthModal from './components/AuthModal';
import Header from './components/Header';
import UploadModal from './components/UploadModal';
import Explore from './views/Explore';
import Projects from './views/Projects';
import './App.css';

function AppShell() {
  const { user, loading } = useAuth();
  const [view, setView] = useState('explore');
  const [showUpload, setShowUpload] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
      <div style={{ width: 24, height: 24, border: '2.5px solid #d1d1d6', borderTopColor: '#0a0a0a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!user) return <AuthModal />;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header
        view={view}
        setView={setView}
        onUpload={() => setShowUpload(true)}
        onNewProject={() => setShowNewProject(true)}
        onNewFolder={() => setShowNewFolder(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <AnimatePresence mode="wait">
        {view === 'explore' ? (
          <motion.div
            key="explore"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.18 }}
          >
            <Explore searchQuery={searchQuery} />
          </motion.div>
        ) : (
          <motion.div
            key="projects"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
          >
            <Projects
              searchQuery={searchQuery}
              showNewProject={showNewProject}
              setShowNewProject={setShowNewProject}
              showNewFolder={showNewFolder}
              setShowNewFolder={setShowNewFolder}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showUpload && (
          <UploadModal onClose={() => setShowUpload(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MediaProvider>
        <AppShell />
      </MediaProvider>
    </AuthProvider>
  );
}
