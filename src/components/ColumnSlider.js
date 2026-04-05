import React from 'react';

export default function ColumnSlider({ columns, setColumns, min = 1, max = 8 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#888" strokeWidth="1.6">
        <rect x="1" y="1" width="5" height="5" rx="1.5"/>
        <rect x="8" y="1" width="5" height="5" rx="1.5"/>
        <rect x="1" y="8" width="5" height="5" rx="1.5"/>
        <rect x="8" y="8" width="5" height="5" rx="1.5"/>
      </svg>
      <input
        type="range"
        min={min}
        max={max}
        value={columns}
        onChange={e => setColumns(Number(e.target.value))}
        style={{
          width: 90, accentColor: '#0a0a0a', cursor: 'pointer',
          height: 4,
        }}
      />
      <span style={{ fontSize: 12, color: '#888', minWidth: 14, textAlign: 'center' }}>
        {columns}
      </span>
    </div>
  );
}
