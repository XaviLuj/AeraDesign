import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { useMedia } from '../context/MediaContext';
import Grid from '../components/Grid';
import ColumnSlider from '../components/ColumnSlider';

export default function Explore({ searchQuery }) {
  const { items } = useMedia();
  const [columns, setColumns] = React.useState(3);

  const filtered = useMemo(() => {
    if (!searchQuery) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.uploadedBy.name.toLowerCase().includes(q) ||
      (i.tags || []).some(t => t.toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  return (
    <motion.div
      style={{ padding: '24px' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 20 }}>
        <ColumnSlider columns={columns} setColumns={setColumns} min={1} max={6} />
      </div>

      <div style={{ fontSize: 12, color: '#8e8e93', marginBottom: 16 }}>
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
        {searchQuery && ` for "${searchQuery}"`}
      </div>

      <Grid items={filtered} columns={columns} />
    </motion.div>
  );
}
