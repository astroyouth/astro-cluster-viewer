import React, { useEffect, useRef } from 'react';
import type { StarRow } from '../types';
import type { FiltersState } from '../hooks/useFilters';
import { plotStyles } from '../styles/plotStyles';

type Props = {
  stars: StarRow[];
  filters: FiltersState;
  targetName: string;
};

export default function HRDiagram({ stars, filters, targetName }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = canvas.clientWidth);
    const height = (canvas.height = canvas.clientHeight);
    const style = plotStyles.hr[filters.styleMode];

    ctx.fillStyle = style.background;
    ctx.fillRect(0, 0, width, height);

    const colorMin = -0.5;
    const colorMax = 4.0;
    const magMin = 10;
    const magMax = 21;

    const xScale = (bp_rp: number) =>
      ((bp_rp - colorMin) / (colorMax - colorMin)) * width;
    const yScale = (mag: number) => {
      const norm = (mag - magMin) / (magMax - magMin);
      return style.reversedY ? norm * height : height - norm * height;
    };

    // Normal stars
    for (const s of stars) {
      const x = s.bp_rp;
      const y = s.phot_g_mean_mag;
      if (x == null || y == null) continue;
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

      const px = xScale(x);
      const py = yScale(y);
      ctx.fillStyle = style.colorFunc(x);
      ctx.fillRect(px, py, style.pointSize, style.pointSize);
    }

    // Variable stars overlay
    if (filters.showVariables) {
      ctx.strokeStyle = '#cc66ff';
      ctx.lineWidth = 1.2;
      for (const s of stars) {
        if (s.phot_variable_flag !== 'VARIABLE') continue;
        const x = s.bp_rp;
        const y = s.phot_g_mean_mag;
        if (x == null || y == null) continue;
        const px = xScale(x);
        const py = yScale(y);
        ctx.beginPath();
        ctx.moveTo(px - 3, py - 3);
        ctx.lineTo(px + 3, py + 3);
        ctx.moveTo(px - 3, py + 3);
        ctx.lineTo(px + 3, py - 3);
        ctx.stroke();
      }
    }

    // Labels
    ctx.fillStyle = style.labelColor;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`H–R Diagram — ${targetName}`, 12, 18);
    ctx.font = '12px sans-serif';
    ctx.fillText('Color index BP–RP →', width / 2 - 50, height - 8);
    ctx.save();
    ctx.translate(12, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Mean magnitude G (brighter ↑)', 0, 0);
    ctx.restore();
  }, [stars, filters, targetName]);

  return (
    <div style={{ background: '#111', borderRadius: 10, padding: 6 }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: 400 }} />
    </div>
  );
}
