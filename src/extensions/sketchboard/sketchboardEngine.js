/**
 * Sketchboard Whiteboard Engine
 * Provides shape rendering, color processing, and aspect ratio definitions.
 */

export const SKETCHBOARD_ASPECT_RATIO = 1.6 / 1; // 1.6 : 1 ratio (width 1.6, height 1)

export const PALETTE = [
  { name: 'Primary Blue', color: '#0084ff' },
  { name: 'Cyan Glow', color: '#06b6d4' },
  { name: 'Emerald', color: '#10b981' },
  { name: 'Amber', color: '#f59e0b' },
  { name: 'Rose', color: '#f43f5e' },
  { name: 'Purple', color: '#8b5cf6' },
  { name: 'White', color: '#ffffff' },
  { name: 'Dark Slate', color: '#1e293b' },
];

/**
 * Converts a hex color to an rgba color string with the specified opacity.
 */
export const hexToRgba = (hex, alpha = 0.25) => {
  if (!hex || typeof hex !== 'string') return `rgba(0, 132, 255, ${alpha})`;
  let c = hex.replace('#', '').trim();
  if (c.length === 3) {
    c = c.split('').map((char) => char + char).join('');
  }
  if (c.length !== 6) return `rgba(0, 132, 255, ${alpha})`;
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * Renders geometric shapes (rectangle, circle, straight line, directional arrow)
 * onto a 2D canvas rendering context with optional soft fill.
 */
export const drawShape = (ctx, tool, start, end, options = {}) => {
  if (!ctx || !start || !end) return;
  const { color = '#0084ff', width = 3, isFilled = false } = options;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const fillRgba = hexToRgba(color, 0.25);

  if (tool === 'rectangle') {
    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const w = Math.abs(end.x - start.x);
    const h = Math.abs(end.y - start.y);
    if (isFilled && ctx.fillRect) {
      ctx.fillStyle = fillRgba;
      ctx.fillRect(x, y, w, h);
    }
    if (ctx.strokeRect) {
      ctx.strokeRect(x, y, w, h);
    }
  } else if (tool === 'circle') {
    const cx = (start.x + end.x) / 2;
    const cy = (start.y + end.y) / 2;
    const rx = Math.abs(end.x - start.x) / 2;
    const ry = Math.abs(end.y - start.y) / 2;
    ctx.beginPath();
    if (ctx.ellipse) {
      ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 2 * Math.PI);
    } else if (ctx.arc) {
      ctx.arc(cx, cy, Math.max(0.1, Math.max(rx, ry)), 0, 2 * Math.PI);
    }
    if (isFilled && ctx.fill) {
      ctx.fillStyle = fillRgba;
      ctx.fill();
    }
    if (ctx.stroke) {
      ctx.stroke();
    }
  } else if (tool === 'line') {
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    if (ctx.stroke) {
      ctx.stroke();
    }
  } else if (tool === 'arrow') {
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const headLen = Math.max(12, width * 3.5);

    // Line shaft
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    if (ctx.stroke) {
      ctx.stroke();
    }

    // Directional Arrowhead
    const x1 = end.x - headLen * Math.cos(angle - Math.PI / 6);
    const y1 = end.y - headLen * Math.sin(angle - Math.PI / 6);
    const x2 = end.x - headLen * Math.cos(angle + Math.PI / 6);
    const y2 = end.y - headLen * Math.sin(angle + Math.PI / 6);

    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(x1, y1);
    if (isFilled && ctx.fill) {
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(x2, y2);
      if (ctx.stroke) {
        ctx.stroke();
      }
    }
  }

  ctx.restore();
};
