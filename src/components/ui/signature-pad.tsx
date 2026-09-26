'use client';

import React, { useRef, useState, useEffect } from 'react';
import { RotateCcw, Check, PenTool } from 'lucide-react';

interface SignaturePadProps {
  onSave: (signatureDataUrl: string) => void;
  initialName?: string;
}

export function SignaturePad({ onSave, initialName = '' }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [typedName, setTypedName] = useState(initialName);
  const [mode, setMode] = useState<'draw' | 'type'>('draw');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1E3A5F';
  }, []);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL());
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    onSave('');
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setTypedName(name);
    // Create an SVG-like data url for typed signature
    const svg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="60"><text x="10" y="40" font-family="cursive, Georgia" font-size="24" fill="#1E3A5F">${encodeURIComponent(name)}</text></svg>`;
    onSave(svg);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <PenTool className="h-3.5 w-3.5 text-[#2E5B88]" />
          <span>Legal Parent Guardian E-Signature</span>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`px-2.5 py-1 rounded-md transition ${mode === 'draw' ? 'bg-[#2E5B88] text-white font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Draw
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('type');
              if (typedName) {
                const svg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="60"><text x="10" y="40" font-family="cursive, Georgia" font-size="24" fill="#1E3A5F">${encodeURIComponent(typedName)}</text></svg>`;
                onSave(svg);
              }
            }}
            className={`px-2.5 py-1 rounded-md transition ${mode === 'type' ? 'bg-[#2E5B88] text-white font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Type
          </button>
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-white p-2">
          <canvas
            ref={canvasRef}
            width={460}
            height={120}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full h-[120px] cursor-crosshair touch-none"
          />
          <div className="absolute bottom-2 left-3 pointer-events-none text-[10px] text-slate-400 font-mono">
            Sign on the line above
          </div>
          {hasDrawn && (
            <button
              type="button"
              onClick={clearCanvas}
              className="absolute top-2 right-2 flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <input
            type="text"
            value={typedName}
            onChange={handleTypeChange}
            placeholder="Type your full legal name..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2E5B88] focus:ring-1 focus:ring-[#2E5B88] outline-none"
          />
          {typedName && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center font-serif italic text-xl text-[#1E3A5F]">
              {typedName}
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-slate-500">
        By completing this signature, you certify that you are the legal parent or guardian authorized to provide consent for this student.
      </p>
    </div>
  );
}
