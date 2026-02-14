import { useState, useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { generatePattern, type PatternType } from '../utils/colorUtils';

interface Props {
  onCopy: (text: string) => void;
}

const PATTERN_TYPES: { type: PatternType; label: string; icon: string }[] = [
  { type: 'stripes', label: 'Stripes', icon: '▤' },
  { type: 'dots', label: 'Dots', icon: '⠿' },
  { type: 'chevron', label: 'Chevron', icon: '◇' },
  { type: 'waves', label: 'Waves', icon: '〰' },
  { type: 'grid', label: 'Grid', icon: '▦' },
  { type: 'diamonds', label: 'Diamonds', icon: '◆' },
];

export default function PatternGenerator({ onCopy }: Props) {
  const { colors } = usePalette();
  const hexColors = colors.map(c => c.hex);
  const [activePattern, setActivePattern] = useState<PatternType>('stripes');
  const [size, setSize] = useState(40);

  const patternSVG = useMemo(() => generatePattern(hexColors, activePattern, size), [hexColors, activePattern, size]);
  const encodedSVG = useMemo(() => `data:image/svg+xml,${encodeURIComponent(patternSVG)}`, [patternSVG]);

  const handleDownloadSVG = () => {
    const blob = new Blob([patternSVG], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pattern-${activePattern}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCSS = () => {
    const css = `background-image: url("${encodedSVG}");\nbackground-repeat: repeat;\nbackground-size: ${size}px ${size}px;`;
    onCopy(css);
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Pattern Generator">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Pattern Generator</h2>
        <p className="text-sm opacity-60 mb-6">Create repeating SVG patterns using your palette colors</p>

        {/* Pattern Types */}
        <div className="flex flex-wrap gap-2 mb-6">
          {PATTERN_TYPES.map(({ type, label, icon }) => (
            <button
              key={type}
              onClick={() => setActivePattern(type)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activePattern === type
                  ? 'bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 shadow-lg'
                  : 'glass-subtle hover:bg-white/10'
              }`}
            >
              <span className="text-lg">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {/* Size slider */}
        <div className="mb-6">
          <label className="flex items-center justify-between text-sm mb-2">
            <span className="opacity-60">Pattern Size</span>
            <span className="font-mono text-xs">{size}px</span>
          </label>
          <input
            type="range"
            min="20"
            max="100"
            value={size}
            onChange={e => setSize(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </div>

        {/* Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tiled Preview */}
          <div>
            <p className="text-xs opacity-50 mb-2">Tiled Preview</p>
            <div
              className="h-48 rounded-xl shadow-lg border border-white/10"
              style={{ backgroundImage: `url("${encodedSVG}")`, backgroundRepeat: 'repeat', backgroundSize: `${size}px ${size}px` }}
            />
          </div>

          {/* Single Tile */}
          <div>
            <p className="text-xs opacity-50 mb-2">Single Tile</p>
            <div className="h-48 rounded-xl flex items-center justify-center bg-black/20 border border-white/10">
              <div
                className="shadow-lg rounded-lg"
                style={{ width: `${Math.min(size * 2.5, 180)}px`, height: `${Math.min(size * 2.5, 180)}px`, backgroundImage: `url("${encodedSVG}")`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleDownloadSVG}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl text-sm font-medium shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Download SVG
          </button>
          <button
            onClick={handleCopyCSS}
            className="flex-1 px-4 py-2.5 glass-subtle hover:bg-white/10 rounded-xl text-sm font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Copy CSS
          </button>
        </div>
      </div>
    </section>
  );
}
