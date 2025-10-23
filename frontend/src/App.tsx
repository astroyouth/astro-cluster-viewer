import React, { useEffect, useState } from 'react';
import { useFilters } from './hooks/useFilters';
import FiltersPanel from './components/FiltersPanel';
import SkyPlot from './components/SkyPlot';
import HRDiagram from './components/HRDiagram';
import Controls from './components/Controls';
import type { StarRow } from './types';
const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

type GaiaResponse = {
  stars: StarRow[];
  target: { name: string; ra: number; dec: number };
  radius_arcmin: number;
  count: number;
};

export default function App() {
  const [gaiaData, setGaiaData] = useState<GaiaResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const [fov, setFov] = useState<number>(20);

  const { filters, setFilters, applyFilters } = useFilters();

  // Fetch Gaia data from backend
  const fetchGaiaData = async () => {
    if (!selectedTarget) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${BACKEND}/api/gaia-cone?name=${encodeURIComponent(selectedTarget)}&radius_arcmin=${fov}`
      );
      if (!res.ok) throw new Error(`Backend error: ${res.status}`);
      const json: GaiaResponse = await res.json();
      setGaiaData(json);
    } catch (err) {
      console.error('Failed to fetch Gaia data:', err);
      setGaiaData(null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch when filters.live and target set
  useEffect(() => {
    if (filters.live && selectedTarget) fetchGaiaData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTarget, fov]);

  // Derived filtered stars
  const filtered = React.useMemo(() => {
    if (!gaiaData) return [];
    const { filtered } = applyFilters(gaiaData.stars, gaiaData.target);
    return filtered;
  }, [gaiaData, filters, applyFilters]);

  return (
    <div
      style={{
        background: '#0c0c0c',
        minWidth: '85vw',
        color: '#eee',
        fontFamily: 'system-ui, sans-serif',
        minHeight: '100vh',
        padding: '1rem',
      }}
    >
      <h1 style={{ marginBottom: '0.5rem' }}>Astro Cluster Viewer</h1>
      <p style={{ opacity: 0.8, marginBottom: '1rem' }}>
        Explore Gaia cluster members and visualize their HR diagrams and sky distribution.
      </p>

      {/* Top controls */}
      <Controls
        target={selectedTarget}
        setTarget={setSelectedTarget}
        fov={fov}
        setFov={setFov}
        loading={loading}
        onFetch={fetchGaiaData}
        // setSelectedTarget={setSelectedTarget}
      />

      {/* Filters */}
      <FiltersPanel filters={filters} setFilters={setFilters} />

      {/* Visualizations */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1rem',
          marginTop: '1rem',
        }}
      >
        {gaiaData && (
          <>
            <SkyPlot
              stars={filtered}
              filters={filters}
              center={gaiaData.target}
              fovArcmin={gaiaData.radius_arcmin}
              targetName={gaiaData.target.name}
            />

            <HRDiagram
              stars={filtered}
              filters={filters}
              targetName={gaiaData.target.name}
            />
          </>
        )}
      </div>

      {/* Info footer */}
      {gaiaData && (
        <div style={{ marginTop: '1rem', opacity: 0.8, fontSize: 13 }}>
          Showing {filtered.length.toLocaleString()} of{' '}
          {gaiaData.count.toLocaleString()} Gaia sources in field.
        </div>
      )}
    </div>
  );
}
