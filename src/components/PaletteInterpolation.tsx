import { useState, useMemo } from 'react';
import { interpolatePalettes, TRENDING_PALETTES } from '../utils/colorUtils';
import { usePalette } from '../contexts/PaletteContext';
import { Blend } from 'lucide-react';
import chroma from 'chroma-js';

export default function PaletteInterpolation() {
  const { colors, loadPalette } = usePalette();
  const currentColors = colors.map(c => c.hex);

  const [palette2, setPalette2] = useState<string[]>(TRENDING_PALETTES[0].colors);
  const [t, setT] = useState(0.5);

  const blended = useMemo(() => interpolatePalettes(currentColors, palette2, t), [currentColors, palette2, t]);

  return (
    <section className="space-y-6 mx-4" aria-label="Palette Interpolation">
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-1">
          <Blend className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold">Palette Interpolation</h2>
        </div>
        <p className="text-sm opacity-60 mb-6">Blend between two palettes with a smooth transition</p>

        {/* Two palettes and slider */}
        <div className="space-y-4">
          {/* Palette A */}
          <div>
            <p className="text-xs font-medium opacity-50 mb-2">Palette A (Current)</p>
            <div className="flex rounded-xl overflow-hidden h-12 shadow-md">
              {currentColors.map((c, i) => (
                <div key={i} className="flex-1" style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>

          {/* Blend Slider */}
          <div className="py-2">
            <label className="flex items-center justify-between text-sm mb-2">
              <span className="text-xs opacity-50">Palette A</span>
              <span className="font-bold text-lg">{Math.round(t * 100)}%</span>
              <span className="text-xs opacity-50">Palette B</span>
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={t}
              onChange={e => setT(Number(e.target.value))}
              className="w-full accent-cyan-500"
              aria-label="Interpolation amount"
            />
          </div>

          {/* Palette B */}
          <div>
            <p className="text-xs font-medium opacity-50 mb-2">Palette B (Select below)</p>
            <div className="flex rounded-xl overflow-hidden h-12 shadow-md">
              {palette2.map((c, i) => (
                <div key={i} className="flex-1" style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="mt-6 p-4 rounded-xl glass-subtle">
          <p className="text-xs font-medium opacity-60 mb-2">Blended Result</p>
          <div className="flex rounded-xl overflow-hidden h-16 shadow-lg">
            {blended.map((c, i) => (
              <div key={i} className="flex-1 flex items-end justify-center pb-1.5" style={{ backgroundColor: c }}>
                <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-black/30 text-white backdrop-blur-sm">{c}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => loadPalette(blended)}
            className="mt-3 w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-xl text-sm font-semibold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            Apply Blended Palette
          </button>
        </div>

        {/* Quick select palette B */}
        <div className="mt-6">
          <p className="text-xs font-medium opacity-50 mb-3">Quick Select Palette B</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {TRENDING_PALETTES.slice(0, 12).map((tp, i) => (
              <button
                key={i}
                onClick={() => setPalette2(tp.colors)}
                className="rounded-xl overflow-hidden border border-white/10 hover:border-white/30 transition-all hover:scale-105 cursor-pointer"
              >
                <div className="flex h-8">
                  {tp.colors.map((c, j) => (
                    <div key={j} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <p className="text-[10px] py-1 text-center opacity-60">{tp.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
