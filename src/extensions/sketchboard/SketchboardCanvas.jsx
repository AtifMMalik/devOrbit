import React, { useRef, useState, useEffect, useCallback } from 'react';
import SignaturePad from 'signature_pad';
import {
  PenTool,
  Highlighter,
  Eraser,
  Square,
  Circle,
  Minus,
  ArrowRight,
  PaintBucket,
  RotateCcw,
  RotateCw,
  Trash2,
  Check,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  Download,
} from 'lucide-react';
import { saveSketchIllustration, getSketchIllustration, deleteSketchIllustration } from './sketchStorage';
import {
  SKETCHBOARD_ASPECT_RATIO,
  PALETTE,
  hexToRgba,
  drawShape,
} from './sketchboardEngine';

export { SKETCHBOARD_ASPECT_RATIO, PALETTE, hexToRgba, drawShape };

export const SketchboardCanvas = ({
  entityId,
  initialDataUrl = '',
  initialSketch = '',
  onChange,
  onSave,
  onClear,
  title = 'Illustration & Whiteboard',
  defaultOpen = true,
}) => {
  const effectiveInitial = initialDataUrl || initialSketch || '';
  const canvasRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const padRef = useRef(null);

  // Drawing tools state
  // Tools: 'pen' | 'highlighter' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'arrow'
  const [currentTool, setCurrentTool] = useState('pen');
  const [currentColor, setCurrentColor] = useState('#0084ff');
  const [lineWidth, setLineWidth] = useState(3);
  const [isFilled, setIsFilled] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  // Canvas history and persistence state
  const [hasStrokes, setHasStrokes] = useState(false);
  const [savedPreview, setSavedPreview] = useState(effectiveInitial || getSketchIllustration(entityId));
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isSaved, setIsSaved] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Multi-step history stack for freehand strokes + shapes
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  // Shape drag tracking
  const isDrawingShapeRef = useRef(false);
  const shapeStartRef = useRef({ x: 0, y: 0 });

  const isShapeTool = ['rectangle', 'circle', 'line', 'arrow'].includes(currentTool);

  const pushHistory = useCallback((dataUrl) => {
    const curIdx = historyIndexRef.current;
    const newHistory = historyRef.current.slice(0, curIdx + 1);

    if (newHistory.length > 0 && newHistory[newHistory.length - 1] === dataUrl) {
      return;
    }

    newHistory.push(dataUrl);
    if (newHistory.length > 30) {
      newHistory.shift();
    }

    historyRef.current = newHistory;
    historyIndexRef.current = newHistory.length - 1;

    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
    setHasStrokes(Boolean(dataUrl));
  }, []);

  const restoreCanvasFromDataUrl = useCallback((dataUrl) => {
    const canvas = canvasRef.current;
    const pad = padRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');

    if (pad) {
      pad.clear();
    } else if (ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    if (dataUrl && typeof Image !== 'undefined') {
      const img = new Image();
      img.onload = () => {
        if (ctx) {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        }
        setHasStrokes(true);
      };
      img.src = dataUrl;
    } else {
      setHasStrokes(false);
    }
  }, []);

  // Initialize SignaturePad instance & canvas size handling
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const pad = new SignaturePad(canvas, {
      minWidth: Math.max(1, lineWidth * 0.7),
      maxWidth: Math.max(2, lineWidth * 1.5),
      penColor: currentColor,
      backgroundColor: 'rgba(0, 0, 0, 0)',
    });
    padRef.current = pad;

    pad.addEventListener('endStroke', () => {
      setHasStrokes(true);
      if (!pad.isEmpty()) {
        const dataUrl = canvas.toDataURL('image/png');
        pushHistory(dataUrl);
        setSavedPreview(dataUrl);
        if (entityId) {
          saveSketchIllustration(entityId, dataUrl);
        }
        if (onChange) {
          onChange(dataUrl);
        }
      }
    });

    // Resize canvas respecting devicePixelRatio & 1.6 : 1 ratio
    const resizeCanvas = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const activeData =
        (historyRef.current && historyIndexRef.current >= 0 && historyRef.current[historyIndexRef.current]) ||
        effectiveInitial ||
        savedPreview ||
        '';

      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);

      const previewCanvas = previewCanvasRef.current;
      if (previewCanvas) {
        previewCanvas.width = Math.round(rect.width * ratio);
        previewCanvas.height = Math.round(rect.height * ratio);
        const pCtx = previewCanvas.getContext('2d');
        pCtx.scale(ratio, ratio);
      }

      pad.clear();
      if (activeData && typeof Image !== 'undefined') {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
          setHasStrokes(true);
        };
        img.src = activeData;
      }
    };

    // Observe size changes dynamically
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(canvas);

    // Initial load setup
    const initialData = effectiveInitial || getSketchIllustration(entityId) || '';
    if (initialData) {
      historyRef.current = [initialData];
      historyIndexRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
      setSavedPreview(initialData);
    } else {
      historyRef.current = [''];
      historyIndexRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
    }

    resizeCanvas();

    return () => {
      resizeObserver.disconnect();
      pad.off();
    };
  }, [isOpen, effectiveInitial, entityId, onChange, pushHistory]);

  // Update SignaturePad tool configuration when active
  useEffect(() => {
    const pad = padRef.current;
    if (!pad) return;

    if (isShapeTool) {
      pad.off();
      return;
    }

    pad.on();

    if (currentTool === 'eraser') {
      pad.compositeOperation = 'destination-out';
      pad.minWidth = lineWidth * 2.5;
      pad.maxWidth = lineWidth * 4.5;
    } else if (currentTool === 'highlighter') {
      pad.compositeOperation = 'source-over';
      pad.penColor = hexToRgba(currentColor, 0.35);
      pad.minWidth = Math.max(8, lineWidth * 3);
      pad.maxWidth = Math.max(14, lineWidth * 4.5);
    } else {
      pad.compositeOperation = 'source-over';
      pad.penColor = currentColor;
      pad.minWidth = Math.max(1, lineWidth * 0.7);
      pad.maxWidth = Math.max(2, lineWidth * 1.5);
    }
  }, [currentTool, currentColor, lineWidth, isShapeTool]);

  // Pointer event helpers for live shape drawing
  const getCanvasCoords = (e, targetCanvas) => {
    const rect = targetCanvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleShapePointerDown = (e) => {
    if (!isShapeTool) return;
    const previewCanvas = previewCanvasRef.current;
    if (!previewCanvas) return;

    e.preventDefault();
    try {
      previewCanvas.setPointerCapture(e.pointerId);
    } catch {
      // fallback
    }

    isDrawingShapeRef.current = true;
    shapeStartRef.current = getCanvasCoords(e, previewCanvas);
  };

  const handleShapePointerMove = (e) => {
    if (!isShapeTool || !isDrawingShapeRef.current) return;
    const previewCanvas = previewCanvasRef.current;
    if (!previewCanvas) return;

    e.preventDefault();
    const curCoords = getCanvasCoords(e, previewCanvas);
    const startCoords = shapeStartRef.current;

    const pCtx = previewCanvas.getContext('2d');
    pCtx.save();
    pCtx.setTransform(1, 0, 0, 1, 0, 0);
    pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    pCtx.restore();

    drawShape(pCtx, currentTool, startCoords, curCoords, {
      color: currentColor,
      width: lineWidth,
      isFilled,
    });
  };

  const handleShapePointerUp = (e) => {
    if (!isShapeTool || !isDrawingShapeRef.current) return;
    isDrawingShapeRef.current = false;
    e.preventDefault();

    const previewCanvas = previewCanvasRef.current;
    const baseCanvas = canvasRef.current;
    if (!previewCanvas || !baseCanvas) return;

    try {
      previewCanvas.releasePointerCapture(e.pointerId);
    } catch {
      // fallback
    }

    const curCoords = getCanvasCoords(e, previewCanvas);
    const startCoords = shapeStartRef.current;

    // Clear preview overlay
    const pCtx = previewCanvas.getContext('2d');
    pCtx.save();
    pCtx.setTransform(1, 0, 0, 1, 0, 0);
    pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    pCtx.restore();

    // Ignore tiny accidental clicks (< 3px movement)
    const dist = Math.hypot(curCoords.x - startCoords.x, curCoords.y - startCoords.y);
    if (dist < 3) return;

    // Commit shape permanently to base canvas
    const baseCtx = baseCanvas.getContext('2d');
    drawShape(baseCtx, currentTool, startCoords, curCoords, {
      color: currentColor,
      width: lineWidth,
      isFilled,
    });

    const dataUrl = baseCanvas.toDataURL('image/png');
    pushHistory(dataUrl);
    setSavedPreview(dataUrl);
    setHasStrokes(true);

    if (entityId) {
      saveSketchIllustration(entityId, dataUrl);
    }
    if (onChange) {
      onChange(dataUrl);
    }
  };

  const handleShapePointerCancel = (e) => {
    if (!isDrawingShapeRef.current) return;
    isDrawingShapeRef.current = false;
    const previewCanvas = previewCanvasRef.current;
    if (previewCanvas) {
      try {
        previewCanvas.releasePointerCapture(e.pointerId);
      } catch {
        // fallback
      }
      const pCtx = previewCanvas.getContext('2d');
      pCtx.save();
      pCtx.setTransform(1, 0, 0, 1, 0, 0);
      pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      pCtx.restore();
    }
  };

  // Undo / Redo multi-step operations
  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      const targetIdx = historyIndexRef.current - 1;
      historyIndexRef.current = targetIdx;
      const targetUrl = historyRef.current[targetIdx];

      restoreCanvasFromDataUrl(targetUrl);
      setSavedPreview(targetUrl || null);

      if (entityId) {
        if (targetUrl) saveSketchIllustration(entityId, targetUrl);
        else deleteSketchIllustration(entityId);
      }
      if (onChange) {
        onChange(targetUrl || '');
      }

      setCanUndo(targetIdx > 0);
      setCanRedo(true);
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      const targetIdx = historyIndexRef.current + 1;
      historyIndexRef.current = targetIdx;
      const targetUrl = historyRef.current[targetIdx];

      restoreCanvasFromDataUrl(targetUrl);
      setSavedPreview(targetUrl || null);

      if (entityId) {
        if (targetUrl) saveSketchIllustration(entityId, targetUrl);
        else deleteSketchIllustration(entityId);
      }
      if (onChange) {
        onChange(targetUrl || '');
      }

      setCanUndo(true);
      setCanRedo(targetIdx < historyRef.current.length - 1);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const pad = padRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    if (pad) {
      pad.clear();
    }

    pushHistory('');
    setHasStrokes(false);
    setSavedPreview(null);
    if (entityId) deleteSketchIllustration(entityId);
    if (onChange) onChange('');
    if (onClear) onClear();
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `devorbit-sketch-${entityId || 'whiteboard'}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSaveIllustration = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!hasStrokes) {
      handleDeleteSaved();
      return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    setSavedPreview(dataUrl);

    if (entityId) {
      saveSketchIllustration(entityId, dataUrl);
    }
    if (onChange) {
      onChange(dataUrl);
    }
    if (onSave) {
      onSave(dataUrl);
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleDeleteSaved = () => {
    if (entityId) {
      deleteSketchIllustration(entityId);
    }
    setSavedPreview(null);
    setHasStrokes(false);
    if (onSave) {
      onSave('');
    }
    if (onClear) {
      onClear();
    }
    handleClear();
  };

  return (
    <div
      style={{
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-surface)',
        overflow: 'hidden',
        marginTop: 'var(--space-2)',
      }}
    >
      {/* Header Accordion Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-2) var(--space-3)',
          backgroundColor: 'var(--bg-card)',
          borderBottom: isOpen ? '1px solid var(--border-subtle)' : 'none',
          color: 'var(--text-primary)',
          cursor: 'pointer',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <PenTool size={15} style={{ color: 'var(--color-primary)' }} />
          <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-weight-medium)' }}>
            {title}
          </span>
          {savedPreview && (
            <span
              className="badge"
              style={{
                backgroundColor: 'var(--status-done-bg)',
                color: 'var(--status-done-text)',
                fontSize: '10px',
              }}
            >
              Sketch Saved
            </span>
          )}
        </div>
        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>

      {/* Canvas Area */}
      {isOpen && (
        <div style={{ padding: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2-5)' }}>
          {/* Enhanced Multi-Tool Toolbar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 'var(--space-2)',
              paddingBottom: 'var(--space-2)',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            {/* Freehand & Shape Tool Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexWrap: 'wrap' }}>
              {/* Pen */}
              <button
                type="button"
                onClick={() => setCurrentTool('pen')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'pen' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'pen' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Pen Tool (Freehand)"
              >
                <PenTool size={14} color={currentTool === 'pen' ? '#ffffff' : undefined} />
              </button>

              {/* Highlighter */}
              <button
                type="button"
                onClick={() => setCurrentTool('highlighter')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'highlighter' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'highlighter' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Highlighter (Translucent Marker)"
              >
                <Highlighter size={14} color={currentTool === 'highlighter' ? '#ffffff' : undefined} />
              </button>

              {/* Eraser */}
              <button
                type="button"
                onClick={() => setCurrentTool('eraser')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'eraser' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'eraser' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Eraser Tool"
              >
                <Eraser size={14} color={currentTool === 'eraser' ? '#ffffff' : undefined} />
              </button>

              {/* Divider */}
              <div style={{ width: 1, height: 18, backgroundColor: 'var(--border-subtle)', margin: '0 3px' }} />

              {/* Shapes: Rectangle */}
              <button
                type="button"
                onClick={() => setCurrentTool('rectangle')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'rectangle' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'rectangle' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Rectangle / Box Shape"
              >
                <Square size={14} color={currentTool === 'rectangle' ? '#ffffff' : undefined} />
              </button>

              {/* Shapes: Circle */}
              <button
                type="button"
                onClick={() => setCurrentTool('circle')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'circle' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'circle' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Circle / Ellipse Shape"
              >
                <Circle size={14} color={currentTool === 'circle' ? '#ffffff' : undefined} />
              </button>

              {/* Shapes: Line */}
              <button
                type="button"
                onClick={() => setCurrentTool('line')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'line' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'line' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Straight Line"
              >
                <Minus size={14} color={currentTool === 'line' ? '#ffffff' : undefined} />
              </button>

              {/* Shapes: Arrow */}
              <button
                type="button"
                onClick={() => setCurrentTool('arrow')}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentTool === 'arrow' ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: currentTool === 'arrow' ? '#ffffff' : 'var(--text-secondary)',
                }}
                title="Arrow / Direction Vector"
              >
                <ArrowRight size={14} color={currentTool === 'arrow' ? '#ffffff' : undefined} />
              </button>

              {/* Fill Mode Toggle */}
              <button
                type="button"
                onClick={() => setIsFilled(!isFilled)}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: isFilled ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: isFilled ? '#ffffff' : 'var(--text-secondary)',
                }}
                title={isFilled ? 'Shape Fill: On (Semi-transparent)' : 'Shape Fill: Off (Outline Only)'}
              >
                <PaintBucket size={14} color={isFilled ? '#ffffff' : undefined} />
              </button>
            </div>

            {/* Colors Swatches */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              {PALETTE.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setCurrentColor(p.color);
                    if (currentTool === 'eraser') {
                      setCurrentTool('pen');
                    }
                  }}
                  style={{
                    width: 20,
                    height: 20,
                    minWidth: 20,
                    minHeight: 20,
                    borderRadius: '50%',
                    aspectRatio: '1 / 1',
                    backgroundColor: p.color,
                    border: currentColor === p.color && currentTool !== 'eraser' ? '2px solid #ffffff' : '1px solid var(--border-default)',
                    boxShadow: currentColor === p.color && currentTool !== 'eraser' ? '0 0 6px ' + p.color : 'none',
                    padding: 0,
                    cursor: 'pointer',
                  }}
                  title={p.name}
                />
              ))}
            </div>

            {/* Stroke Width Chooser */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              {[2, 4, 8, 14].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setLineWidth(size)}
                  className="btn-icon"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 'var(--radius-xs)',
                    backgroundColor: lineWidth === size ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                    color: lineWidth === size ? '#ffffff' : 'var(--text-secondary)',
                    padding: 0,
                  }}
                  title={`${size}px Stroke`}
                >
                  <span
                    style={{
                      width: Math.min(14, size * 1.3),
                      height: Math.min(14, size * 1.3),
                      borderRadius: '50%',
                      backgroundColor: lineWidth === size ? '#ffffff' : 'currentColor',
                      display: 'inline-block',
                    }}
                  />
                </button>
              ))}
            </div>

            {/* Utilities: Grid, Undo, Redo, Download, Clear & Save */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {/* Alignment Grid Toggle */}
              <button
                type="button"
                onClick={() => setShowGrid(!showGrid)}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: showGrid ? 'var(--color-primary)' : 'var(--bg-surface-active)',
                  color: showGrid ? '#ffffff' : 'var(--text-secondary)',
                }}
                title={showGrid ? 'Alignment Grid: Enabled' : 'Alignment Grid: Disabled'}
              >
                <Grid3X3 size={14} color={showGrid ? '#ffffff' : undefined} />
              </button>

              {/* Undo */}
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: 'var(--bg-surface-active)',
                  color: 'var(--text-secondary)',
                  opacity: canUndo ? 1 : 0.35,
                  cursor: canUndo ? 'pointer' : 'not-allowed',
                }}
                title="Undo (Previous Action)"
              >
                <RotateCcw size={14} />
              </button>

              {/* Redo */}
              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: 'var(--bg-surface-active)',
                  color: 'var(--text-secondary)',
                  opacity: canRedo ? 1 : 0.35,
                  cursor: canRedo ? 'pointer' : 'not-allowed',
                }}
                title="Redo (Next Action)"
              >
                <RotateCw size={14} />
              </button>

              {/* Download PNG */}
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!hasStrokes}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: 'var(--bg-surface-active)',
                  color: 'var(--text-secondary)',
                  opacity: hasStrokes ? 1 : 0.35,
                  cursor: hasStrokes ? 'pointer' : 'not-allowed',
                }}
                title="Download Sketch as PNG"
              >
                <Download size={14} />
              </button>

              {/* Clear */}
              <button
                type="button"
                onClick={handleClear}
                className="btn-icon"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: 'var(--bg-surface-active)',
                  color: 'var(--text-secondary)',
                }}
                title="Clear Board"
              >
                <Trash2 size={14} />
              </button>

              {/* Delete Saved Sketch */}
              {savedPreview && (
                <button
                  type="button"
                  onClick={handleDeleteSaved}
                  className="btn-icon btn-icon-danger"
                  style={{ width: 28, height: 28, backgroundColor: 'var(--color-danger)', color: '#ffffff' }}
                  title="Remove Saved Sketch"
                >
                  <Trash2 size={13} color="#ffffff" />
                </button>
              )}

              {/* Save Button */}
              <button
                type="button"
                onClick={handleSaveIllustration}
                className="btn-primary"
                style={{
                  padding: '5px 12px',
                  fontSize: '11px',
                  gap: '5px',
                  backgroundColor: isSaved ? 'var(--status-done-solid)' : 'var(--color-primary)',
                  color: '#ffffff',
                }}
                title="Save sketch with task"
              >
                <Check size={12} color="#ffffff" />
                <span>{isSaved ? 'Saved!' : 'Save Sketch'}</span>
              </button>
            </div>
          </div>

          {/* High-Performance Dual-Canvas Workspace (1.6 : 1 Aspect Ratio) */}
          <div
            data-testid="sketchboard-container"
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '1.6 / 1', // width 1.6, height 1
              maxHeight: '680px',
              backgroundColor: 'var(--bg-input)',
              backgroundImage: showGrid
                ? 'radial-gradient(circle, var(--text-tertiary, #64748b) 1.2px, transparent 1.2px)'
                : 'none',
              backgroundSize: '24px 24px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)',
              overflow: 'hidden',
              boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
          >
            {/* Base Canvas: SignaturePad and committed artwork */}
            <canvas
              ref={canvasRef}
              data-testid="sketchboard-base-canvas"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'block',
                cursor: currentTool === 'eraser' ? 'crosshair' : (isShapeTool ? 'crosshair' : 'default'),
                touchAction: 'none',
              }}
            />

            {/* Shape Preview Canvas: Dynamic overlay for shapes */}
            <canvas
              ref={previewCanvasRef}
              data-testid="sketchboard-preview-canvas"
              onPointerDown={handleShapePointerDown}
              onPointerMove={handleShapePointerMove}
              onPointerUp={handleShapePointerUp}
              onPointerCancel={handleShapePointerCancel}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'block',
                cursor: 'crosshair',
                touchAction: 'none',
                pointerEvents: isShapeTool ? 'auto' : 'none',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
