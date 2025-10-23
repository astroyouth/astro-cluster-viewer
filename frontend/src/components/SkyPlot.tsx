import React, { useEffect, useRef } from 'react';
import type { StarRow } from '../types';
import type { FiltersState } from '../hooks/useFilters';
import { plotStyles } from '../styles/plotStyles';

type Props = {
  stars: StarRow[];
  filters: FiltersState;
  center: { ra: number; dec: number };
  fovArcmin: number;
  targetName: string;
};

export default function SkyPlot({ stars, filters, center, fovArcmin, targetName }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = canvas.clientWidth);
    const height = (canvas.height = canvas.clientHeight);
    const style = plotStyles.sky[filters.styleMode];

    ctx.fillStyle = style.background;
    ctx.fillRect(0, 0, width, height);

    const r = Math.min(width, height) / 2 - 5;
    const scale = r / (fovArcmin / 60);
    const cx = width / 2;
    const cy = height / 2;

    // Border circle
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.stroke();

    // Draw all stars
    for (const s of stars) {
      if (s.ra == null || s.dec == null) continue;
      const dx = (s.ra - center.ra) * Math.cos(center.dec * Math.PI / 180);
      const dy = (s.dec - center.dec);
      const x = cx + dx * scale;
      const y = cy - dy * scale;

      const color = style.starColorFunc(s.bp_rp ?? 1.0);
      const size = style.starSizeFunc(s.phot_g_mean_mag ?? 18);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Overlay variable stars as purple “×”
    if (filters.showVariables) {
      ctx.strokeStyle = '#cc66ff';
      ctx.lineWidth = 1.2;
      for (const s of stars) {
        if (s.phot_variable_flag !== 'VARIABLE') continue;
        if (s.ra == null || s.dec == null) continue;

        const dx = (s.ra - center.ra) * Math.cos(center.dec * Math.PI / 180);
        const dy = (s.dec - center.dec);
        const x = cx + dx * scale;
        const y = cy - dy * scale;

        ctx.beginPath();
        ctx.moveTo(x - 3, y - 3);
        ctx.lineTo(x + 3, y + 3);
        ctx.moveTo(x - 3, y + 3);
        ctx.lineTo(x + 3, y - 3);
        ctx.stroke();
      }
    }

    // Labels
    ctx.fillStyle = '#eee';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`FoV ${fovArcmin.toFixed(1)}′ — ${targetName}`, 12, 20);
  }, [stars, filters, center, fovArcmin, targetName]);

  return (
    <div style={{ background: '#111', borderRadius: 10, padding: 6 }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: 400 }} />
    </div>
  );
}
