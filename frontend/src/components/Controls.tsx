// src/components/Controls.tsx
import React from 'react';
import TargetPicker from './TargetPicker'; // adjust path if needed

type ControlsProps = {
  target: string;
  setTarget: (v: string) => void;
  fov: number; // arcminutes
  setFov: (v: number) => void;
  loading: boolean;
  onFetch: () => void;
};

export default function Controls({
  target,
  setTarget,
  fov,
  setFov,
  loading,
  onFetch,
}: ControlsProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Row 1: Target Picker */}
      <TargetPicker
        value={target}
        onChange={setTarget}
        onSelect={(item) => {
          if (typeof item === 'string') setTarget(item);
          else if (item?.name) setTarget(item.name);
        }}
        onSubmit={onFetch}
      />

      {/* Row 2: FoV slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ color: '#eee', fontSize: '0.9rem' }}>FoV (arcmin):</label>
        <input
          type="range"
          min="1"
          max="60"
          value={fov}
          onChange={(e) => setFov(Number(e.target.value))}
        />
        <span style={{ color: '#ccc' }}>{fov}</span>
        <button
          onClick={onFetch}
          disabled={loading}
          style={{
            marginLeft: '1rem',
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid #444',
            background: loading ? '#333' : '#111',
            color: '#eee',
            cursor: loading ? 'wait' : 'pointer',
          }}
        >
          {loading ? 'Loading…' : 'Fetch'}
        </button>
      </div>
    </div>
  );
}
