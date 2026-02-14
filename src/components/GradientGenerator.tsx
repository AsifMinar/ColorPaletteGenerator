import { useState, useMemo, useEffect } from 'react';
import { Copy } from 'lucide-react';
import { usePalette } from '../contexts/PaletteContext';
import GlassSelect from './GlassSelect';
import chroma from 'chroma-js';

interface Props {
  onCopy: (text: string) => void;
}

export default function GradientGenerator({ onCopy }: Props) {
  const { colors } = usePalette();
  const [color1, setColor1] = useState(colors[0]?.hex || '#6366f1');
  const [color2, setColor2] = useState(colors[colors.length - 1]?.hex || '#ec4899');
  const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [steps, setSteps] = useState(5);

  // Sync with palette changes
  useEffect(() => {
    setColor1(colors[0]?.hex || '#6366f1');
    setColor2(colors[colors.length - 1]?.hex || '#ec4899');
  }, [colors]);

  const gradientCSS = useMemo(() => {
    if (gradientType === 'linear') {
      return `linear-gradient(${angle}deg, ${color1}, ${color2})`;
    }
    return `radial-gradient(circle, ${color1}, ${color2})`;
  }, [color1, color2, gradientType, angle]);

  const intermediateColors = useMemo(() => {
    return chroma.scale([color1, color2]).mode('lab').colors(steps);
  }, [color1, color2, steps]);

  return (
    <section className="space-y-6 mx-4" aria-label="Gradient Generator">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Gradient Generator</h2>
        <p className="text-sm opacity-60 mb-6">Create beautiful gradients between colors</p>

        {/* Gradient Preview */}
        <div
          className="h-48 rounded-2xl shadow-xl mb-6"
          style={{ background: gradientCSS }}
        />

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-3">
            <label className="text-sm font-medium opacity-80">Start Color</label>
            <div className="flex items-center gap-3">
              <label
                className="w-12 h-12 rounded-xl shadow-lg cursor-pointer hover:scale-105 transition-transform"
                style={{ backgroundColor: color1 }}
              >
                <input type="color" value={color1} onChange={e => setColor1(e.target.value)} className="sr-only" aria-label="Start color" />
              </label>
              <input
                type="text"
                value={color1}
                onChange={e => { try { chroma(e.target.value); setColor1(e.target.value); } catch {} }}
                className="glass-input font-mono flex-1"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {colors.map((c, i) => (
                <button
                  key={i}
                  className="w-7 h-7 rounded-lg cursor-pointer hover:scale-110 transition-transform shadow-md"
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setColor1(c.hex)}
                  title={c.hex}
                  aria-label={`Set start color to ${c.hex}`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium opacity-80">End Color</label>
            <div className="flex items-center gap-3">
              <label
                className="w-12 h-12 rounded-xl shadow-lg cursor-pointer hover:scale-105 transition-transform"
                style={{ backgroundColor: color2 }}
              >
                <input type="color" value={color2} onChange={e => setColor2(e.target.value)} className="sr-only" aria-label="End color" />
              </label>
              <input
                type="text"
                value={color2}
                onChange={e => { try { chroma(e.target.value); setColor2(e.target.value); } catch {} }}
                className="glass-input font-mono flex-1"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {colors.map((c, i) => (
                <button
                  key={i}
                  className="w-7 h-7 rounded-lg cursor-pointer hover:scale-110 transition-transform shadow-md"
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setColor2(c.hex)}
                  title={c.hex}
                  aria-label={`Set end color to ${c.hex}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Type & Angle */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <label className="text-sm opacity-80">Type:</label>
            <GlassSelect
              value={gradientType}
              onChange={v => setGradientType(v as 'linear' | 'radial')}
              options={[
                { value: 'linear', label: 'Linear' },
                { value: 'radial', label: 'Radial' },
              ]}
            />
          </div>
          {gradientType === 'linear' && (
            <div className="flex items-center gap-2">
              <label className="text-sm opacity-80">Angle:</label>
              <input
                type="range"
                min="0"
                max="360"
                value={angle}
                onChange={e => setAngle(parseInt(e.target.value))}
                className="w-32 accent-violet-500"
                aria-label="Gradient angle"
              />
              <span className="text-sm font-mono opacity-60">{angle}°</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="text-sm opacity-80">Steps:</label>
            <input
              type="range"
              min="3"
              max="12"
              value={steps}
              onChange={e => setSteps(parseInt(e.target.value))}
              className="w-24 accent-violet-500"
              aria-label="Gradient steps"
            />
            <span className="text-sm font-mono opacity-60">{steps}</span>
          </div>
        </div>

        {/* CSS Output */}
        <div className="relative bg-black/30 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <pre className="text-sm font-mono overflow-x-auto">
            <code>background: {gradientCSS};</code>
          </pre>
          <button
            onClick={() => onCopy(`background: ${gradientCSS};`)}
            className="absolute top-3 right-3 p-2 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            aria-label="Copy gradient CSS"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Intermediate Colors */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-3">Gradient Steps</h3>
        <div className="flex items-center gap-2">
          {intermediateColors.map((c, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <button
                className="w-full h-14 rounded-xl shadow-md hover:scale-105 transition-transform cursor-pointer"
                style={{ backgroundColor: c }}
                onClick={() => onCopy(c)}
                title={c}
                aria-label={`Copy color ${c}`}
              />
              <span className="text-[10px] font-mono opacity-50">{c}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
