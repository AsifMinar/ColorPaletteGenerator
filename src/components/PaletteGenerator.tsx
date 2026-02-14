import { useState, useMemo } from 'react';
import { Lock, Unlock, RefreshCw, ChevronDown, ChevronUp, Pipette } from 'lucide-react';
import { usePalette } from '../contexts/PaletteContext';
import { getColorValues, generateShades, generateTints, getNearestColorName, type SchemeType } from '../utils/colorUtils';
import { CopyButton } from './Toast';
import GlassSelect from './GlassSelect';
import chroma from 'chroma-js';

const schemeTypes: { value: SchemeType; label: string }[] = [
  { value: 'complementary', label: 'Complementary' },
  { value: 'analogous', label: 'Analogous' },
  { value: 'triadic', label: 'Triadic' },
  { value: 'tetradic', label: 'Tetradic' },
  { value: 'monochromatic', label: 'Monochromatic' },
  { value: 'split-complementary', label: 'Split-Complementary' },
];

interface Props {
  onCopy: (text: string) => void;
}

export default function PaletteGenerator({ onCopy }: Props) {
  const { colors, schemeType, setSchemeType, generatePalette, toggleLock, updateColor, colorCount, setColorCount } = usePalette();
  const [expandedSwatch, setExpandedSwatch] = useState<number | null>(null);

  return (
    <section className="space-y-6" aria-label="Palette Generator">
      {/* Controls */}
      <div className="glass-card p-5 mx-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="scheme-type" className="text-sm font-medium opacity-80">Scheme:</label>
          <GlassSelect
            id="scheme-type"
            value={schemeType}
            onChange={v => setSchemeType(v as SchemeType)}
            options={schemeTypes}
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="color-count" className="text-sm font-medium opacity-80">Colors:</label>
          <GlassSelect
            id="color-count"
            value={String(colorCount)}
            onChange={v => setColorCount(parseInt(v))}
            options={[3, 4, 5, 6, 7, 8].map(n => ({ value: String(n), label: String(n) }))}
          />
        </div>
        <button
          onClick={generatePalette}
          className="ml-auto flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl text-sm font-semibold shadow-lg hover:shadow-violet-500/25 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
          aria-label="Generate new palette"
        >
          <RefreshCw className="w-4 h-4" />
          Generate
        </button>
        <span className="text-xs opacity-50 hidden sm:inline">or press Spacebar</span>
      </div>

      {/* Share URL */}
      <div className="mx-4 flex items-center gap-2">
        <CopyButton
          text={`${window.location.origin}${window.location.pathname}?colors=${colors.map(c => c.hex.replace('#', '')).join('-')}`}
          label="📎 Share Palette URL"
          onCopy={onCopy}
        />
      </div>

      {/* Color Swatches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mx-4">
        {colors.map((color, index) => (
          <ColorSwatchCard
            key={index}
            color={color}
            index={index}
            isExpanded={expandedSwatch === index}
            onToggleExpand={() => setExpandedSwatch(expandedSwatch === index ? null : index)}
            onToggleLock={() => toggleLock(index)}
            onUpdateColor={(hex) => updateColor(index, hex)}
            onCopy={onCopy}
          />
        ))}
      </div>

      {/* History */}
      <PaletteHistory onCopy={onCopy} />
    </section>
  );
}

function ColorSwatchCard({
  color, index, isExpanded, onToggleExpand, onToggleLock, onUpdateColor, onCopy,
}: {
  color: { hex: string; locked: boolean };
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleLock: () => void;
  onUpdateColor: (hex: string) => void;
  onCopy: (text: string) => void;
}) {
  const values = useMemo(() => getColorValues(color.hex), [color.hex]);
  const colorName = useMemo(() => getNearestColorName(color.hex), [color.hex]);
  const isLight = chroma(color.hex).luminance() > 0.5;
  const textColor = isLight ? 'text-gray-900' : 'text-white';

  return (
    <div className="glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-300">
      {/* Color swatch */}
      <div
        className={`relative h-40 flex flex-col items-center justify-center gap-1 transition-all duration-200 ${textColor}`}
        style={{ backgroundColor: color.hex }}
      >
        <span className="text-2xl font-bold tracking-wide">{values.hex}</span>
        <span className="text-xs opacity-75">{colorName}</span>

        {/* Lock button */}
        <button
          onClick={onToggleLock}
          className={`absolute top-3 right-3 p-2 rounded-xl transition-all duration-200 cursor-pointer ${
            color.locked
              ? 'bg-black/30 backdrop-blur-sm'
              : 'opacity-0 group-hover:opacity-100 hover:bg-black/20'
          }`}
          aria-label={color.locked ? 'Unlock color' : 'Lock color'}
        >
          {color.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
        </button>

        {/* Color picker */}
        <label className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
          <Pipette className="w-4 h-4" />
          <input
            type="color"
            value={color.hex}
            onChange={(e) => onUpdateColor(e.target.value)}
            className="sr-only"
            aria-label={`Pick color for swatch ${index + 1}`}
          />
        </label>
      </div>

      {/* Color values */}
      <div className="p-3 space-y-1.5">
        <CopyButton text={values.hex} label={`HEX: ${values.hex}`} onCopy={onCopy} />
        <CopyButton text={values.rgb} label={`RGB: ${values.rgb}`} onCopy={onCopy} />
        <CopyButton text={values.hsl} label={`HSL: ${values.hsl}`} onCopy={onCopy} />
        <CopyButton text={values.cmyk} label={`CMYK: ${values.cmyk}`} onCopy={onCopy} />
      </div>

      {/* Expand for shades/tints */}
      <button
        onClick={onToggleExpand}
        className="w-full py-2 flex items-center justify-center gap-1 text-xs opacity-60 hover:opacity-100 transition-all border-t border-white/10 cursor-pointer"
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Hide' : 'Show'} shades and tints`}
      >
        {isExpanded ? <>Hide shades <ChevronUp className="w-3 h-3" /></> : <>Shades & Tints <ChevronDown className="w-3 h-3" /></>}
      </button>

      {isExpanded && <ShadeTintStrip hex={color.hex} onCopy={onCopy} />}
    </div>
  );
}

function ShadeTintStrip({ hex, onCopy }: { hex: string; onCopy: (text: string) => void }) {
  const shades = useMemo(() => generateShades(hex, 10), [hex]);
  const tints = useMemo(() => generateTints(hex, 10), [hex]);

  return (
    <div className="p-3 space-y-2 border-t border-white/10">
      <p className="text-xs font-medium opacity-60">Shades</p>
      <div className="flex rounded-lg overflow-hidden">
        {shades.map((s, i) => (
          <button
            key={`shade-${i}`}
            className="flex-1 h-8 cursor-pointer transition-transform hover:scale-y-125"
            style={{ backgroundColor: s }}
            onClick={() => onCopy(chroma(s).hex())}
            title={chroma(s).hex()}
            aria-label={`Copy shade ${chroma(s).hex()}`}
          />
        ))}
      </div>
      <p className="text-xs font-medium opacity-60">Tints</p>
      <div className="flex rounded-lg overflow-hidden">
        {tints.map((t, i) => (
          <button
            key={`tint-${i}`}
            className="flex-1 h-8 cursor-pointer transition-transform hover:scale-y-125"
            style={{ backgroundColor: t }}
            onClick={() => onCopy(chroma(t).hex())}
            title={chroma(t).hex()}
            aria-label={`Copy tint ${chroma(t).hex()}`}
          />
        ))}
      </div>
    </div>
  );
}

function PaletteHistory({ onCopy }: { onCopy: (text: string) => void }) {
  const { history, loadPalette } = usePalette();

  if (history.length <= 1) return null;

  return (
    <div className="glass-card mx-4 p-5">
      <h3 className="text-sm font-semibold mb-3 opacity-80">Recent History</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {history.slice(1, 10).map((palette, i) => (
          <button
            key={i}
            onClick={() => loadPalette(palette)}
            className="rounded-xl overflow-hidden h-12 flex shadow-md hover:scale-105 transition-transform cursor-pointer"
            aria-label={`Load palette from history ${i + 1}`}
          >
            {palette.map((c, j) => (
              <div key={j} className="flex-1" style={{ backgroundColor: c }} />
            ))}
          </button>
        ))}
      </div>
    </div>
  );
}
