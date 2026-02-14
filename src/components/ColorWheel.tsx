import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import chroma from 'chroma-js';

export default function ColorWheel() {
  const { colors, updateColor } = usePalette();
  const draggingRef = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Memoize wheel segments (static background)
  const wheelSegments = useMemo(() => {
    const segments = [];
    const steps = 72;
    for (let i = 0; i < steps; i++) {
      const hue = (i / steps) * 360;
      segments.push({
        color: chroma.hsl(hue, 0.85, 0.55).hex(),
        startAngle: (i / steps) * 360,
        endAngle: ((i + 1) / steps) * 360,
      });
    }
    return segments;
  }, []);

  // Calculate positions from current palette
  const colorPositions = useMemo(() => {
    return colors.map((c, idx) => {
      const h = chroma(c.hex).get('hsl.h') || 0;
      const s = chroma(c.hex).get('hsl.s') || 0;
      // Convert to radians (subtract 90deg to make 0deg be top/12 o'clock if desired, standard is usually right/3 o'clock.
      // Here we align 0deg to top (Red) usually implies -90 rotation?
      // Actually standard HSL: 0=Red (Right). Let's stick to standard math: 0=Right.
      // But wheel usually puts Red at top? Let's check segments.
      // Segments start at 0. If we want Red at Top, we need -90 offset.
      const angle = (h - 90) * (Math.PI / 180); 
      const radius = s * 120; // Max radius 120
      return {
        x: 150 + radius * Math.cos(angle),
        y: 150 + radius * Math.sin(angle),
        hex: c.hex,
        idx,
        hue: h,
      };
    });
  }, [colors]);

  const handlePointerDown = (idx: number, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent scrolling on touch
    draggingRef.current = idx;
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (draggingRef.current === null || !svgRef.current) return;
    
    const idx = draggingRef.current;
    const rect = svgRef.current.getBoundingClientRect();
    
    // Calculate mouse position relative to center (150, 150)
    // SVG viewBox is 300x300. We need to map client coords to SVG coords.
    const scaleX = 300 / rect.width;
    const scaleY = 300 / rect.height;
    
    const offsetX = (e.clientX - rect.left) * scaleX;
    const offsetY = (e.clientY - rect.top) * scaleY;
    
    const dx = offsetX - 150;
    const dy = offsetY - 150;
    
    // Calculate Angle (Hue)
    let angleRad = Math.atan2(dy, dx);
    let degrees = angleRad * (180 / Math.PI) + 90; // +90 to compensate for -90 offset
    if (degrees < 0) degrees += 360;
    const hue = degrees % 360;
    
    // Calculate Radius (Saturation)
    const dist = Math.sqrt(dx*dx + dy*dy);
    const maxR = 120;
    const sat = Math.min(dist / maxR, 1);
    
    // Keep existing Lightness
    const currentHex = colors[idx].hex;
    const l = chroma(currentHex).get('hsl.l');
    
    const newColor = chroma.hsl(hue, sat, l).hex();
    updateColor(idx, newColor);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    draggingRef.current = null;
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Interactive Color Wheel">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Interactive Color Wheel</h2>
        <p className="text-sm opacity-60 mb-6">Drag the dots to adjust Hue and Saturation</p>

        <div className="flex justify-center select-none touch-none">
          <svg 
            ref={svgRef}
            viewBox="0 0 300 300" 
            className="w-full max-w-md touch-none" 
            role="img" 
            aria-label="Color harmony wheel"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp} // Safety
          >
            {/* Wheel background segments */}
            {wheelSegments.map((seg, i) => {
              const r = 140; 
              const innerR = 70; // Donut hole
              const startRad = (seg.startAngle - 90) * (Math.PI / 180);
              const endRad = (seg.endAngle - 90) * (Math.PI / 180);

              // SVG Path for Arc
              const x1 = 150 + r * Math.cos(startRad);
              const y1 = 150 + r * Math.sin(startRad);
              const x2 = 150 + r * Math.cos(endRad);
              const y2 = 150 + r * Math.sin(endRad);
              const x3 = 150 + innerR * Math.cos(endRad);
              const y3 = 150 + innerR * Math.sin(endRad);
              const x4 = 150 + innerR * Math.cos(startRad);
              const y4 = 150 + innerR * Math.sin(startRad);

              // Large arc flag logic (not strictly needed for small steps but good practice)
              const largeArc = seg.endAngle - seg.startAngle > 180 ? 1 : 0;

              return (
                <path
                  key={i}
                  d={`M${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} L${x3},${y3} A${innerR},${innerR} 0 ${largeArc},0 ${x4},${y4} Z`}
                  fill={seg.color}
                  opacity={0.7}
                  stroke="none"
                />
              );
            })}

            {/* Center Area Labels */}
            <circle cx="150" cy="150" r="68" fill="rgba(0,0,0,0.2)" />
            <text x="150" y="146" textAnchor="middle" fill="currentColor" className="text-white/90" fontSize="11" fontWeight="bold">Harmony</text>
            <text x="150" y="162" textAnchor="middle" fill="currentColor" className="text-white/60" fontSize="10">Wheel</text>

            {/* Connection Lines (Polygon) */}
            {colorPositions.length >= 3 && (
              <polygon
                points={colorPositions.map(p => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="currentColor" 
                className="text-white/20"
                strokeWidth="1"
              />
            )}
            
            {/* Connection Lines (Dashed) */}
            {colorPositions.map((pos, i) => {
              const next = colorPositions[(i + 1) % colorPositions.length];
              return (
                <line
                  key={`line-${i}`}
                  x1={pos.x} y1={pos.y} x2={next.x} y2={next.y}
                  stroke="currentColor"
                  className="text-white/40"
                  strokeWidth="1.5"
                  strokeDasharray="3,3"
                />
              );
            })}

            {/* Draggable Color Dots */}
            {colorPositions.map((pos, i) => (
              <g 
                key={pos.idx} 
                className="cursor-grab active:cursor-grabbing hover:scale-110 transition-transform origin-center"
                onPointerDown={(e) => handlePointerDown(pos.idx, e)}
              >
                {/* Hit area (larger invisible circle for easier touch) */}
                <circle cx={pos.x} cy={pos.y} r="24" fill="transparent" />
                
                {/* Visible dot */}
                <circle 
                  cx={pos.x} 
                  cy={pos.y} 
                  r="14" 
                  fill={pos.hex} 
                  stroke="white" 
                  strokeWidth="3" 
                  className="drop-shadow-lg"
                />
                
                {/* Index label */}
                <text 
                  x={pos.x} 
                  y={pos.y + 4} 
                  textAnchor="middle" 
                  fill={chroma(pos.hex).luminance() > 0.4 ? '#000' : '#fff'} 
                  fontSize="8" 
                  fontWeight="bold" 
                  pointerEvents="none"
                >
                  {pos.idx + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
