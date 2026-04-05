import React from 'react';
import MediaCard from './MediaCard';

export default function Grid({ items, columns }) {
  if (!items.length) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', paddingTop: 80, color: '#aaa',
      }}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#ccc" strokeWidth="1.5" style={{ marginBottom: 12 }}>
          <rect x="4" y="4" width="14" height="14" rx="4"/>
          <rect x="22" y="4" width="14" height="14" rx="4"/>
          <rect x="4" y="22" width="14" height="14" rx="4"/>
          <rect x="22" y="22" width="14" height="14" rx="4"/>
        </svg>
        <div style={{ fontSize: 14 }}>Nothing here yet</div>
      </div>
    );
  }

  return (
    <div style={{
      columns: columns,
      columnGap: 12,
    }}>
      {items.map(item => (
        <div key={item.id} style={{ breakInside: 'avoid', marginBottom: 12 }}>
          <MediaCard item={item} />
        </div>
      ))}
    </div>
  );
}
