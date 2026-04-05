import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useMedia } from '../context/MediaContext';
import Grid from '../components/Grid';
import ColumnSlider from '../components/ColumnSlider';

const FILTERS = ['All', 'Images', 'Videos', 'GIFs', 'SVGs', 'Links'];
const TYPE_MAP = { Images: 'image', Videos: 'video', GIFs: 'gif', SVGs: 'svg', Links: 'link' };

export default function Explore({ searchQuery }) {
  const { items } = useMedia();
  const [columns, setColumns] = useState(4);
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    let result = items;
    if (filter !== 'All') result = result.filter(i => i.type === TYPE_MAP[filter]);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.uploadedBy.name.toLowerCase().includes(q) ||
        (i.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [items, filter, searchQuery]);

  return (
    <motion.div
      style={{ padding: '24px 24px' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6, flex: 1, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 14px', borderRadius: 32, fontSize: 13, fontWeight: 500,
                background: filter === f ? '#0a0a0a' : '#e8e8e8',
                color: filter === f ? '#fff' : '#555',
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <ColumnSlider columns={columns} setColumns={setColumns} min={1} max={8} />
      </div>

      {/* Count */}
      <div style={{ fontSize: 12, color: '#aaa', marginBottom: 16 }}>
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
        {searchQuery && ` for "${searchQuery}"`}
      </div>

      <Grid items={filtered} columns={columns} />
    </motion.div>
  );
}
