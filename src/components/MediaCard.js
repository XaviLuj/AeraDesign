import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const TYPE_BADGE = {
  image: null,
  gif: { label: 'GIF', color: '#6366f1' },
  video: { label: 'MP4', color: '#0ea5e9' },
  svg: { label: 'SVG', color: '#10b981' },
  link: { label: 'URL', color: '#f59e0b' },
};

export default function MediaCard({ item, columns }) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const badge = TYPE_BADGE[item.type];

  const isLink = item.type === 'link';

  return (
    <motion.div
      style={{
        borderRadius: 24,
        overflow: 'hidden',
        background: '#e8e8e8',
        position: 'relative',
        cursor: 'pointer',
        aspectRatio: columns <= 2 ? '16/9' : columns <= 4 ? '4/3' : '1/1',
      }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => isLink && window.open(item.url, '_blank')}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      {/* Media */}
      {item.type === 'video' ? (
        <video
          src={item.url}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          muted
          loop
          autoPlay={hovered}
          playsInline
        />
      ) : (
        <img
          src={imgError ? 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect fill="%23e8e8e8" width="400" height="300"/%3E%3C/svg%3E' : item.thumbnail}
          alt={item.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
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
        }}>
          {badge.label}
        </div>
      )}

      {/* Link icon */}
      {isLink && (
        <div style={{
          position: 'absolute', top: 10, right: 10,
          background: 'rgba(255,255,255,0.9)', borderRadius: 8,
          width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="#666" strokeWidth="1.8">
            <path d="M6 2H2a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1V8"/>
            <path d="M9 1h4v4"/>
            <line x1="13" y1="1" x2="7" y2="7"/>
          </svg>
        </div>
      )}

      {/* Hover overlay */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 50%)',
              display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
              padding: '14px',
            }}
          >
            {/* Title */}
            <div style={{
              color: '#fff', fontSize: 13, fontWeight: 500,
              marginBottom: 8, lineHeight: 1.3,
              textShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }}>
              {item.title}
            </div>

            {/* Uploader chip */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 7,
            }}>
              <img
                src={item.uploadedBy.avatar}
                alt={item.uploadedBy.name}
                style={{
                  width: 22, height: 22, borderRadius: '50%', objectFit: 'cover',
                  border: '1.5px solid rgba(255,255,255,0.7)',
                }}
              />
              <span style={{
                fontSize: 12, color: 'rgba(255,255,255,0.9)', fontWeight: 400,
              }}>
                {item.uploadedBy.name}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
