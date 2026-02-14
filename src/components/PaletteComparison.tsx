import { useState, useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { TRENDING_PALETTES, scoreHarmony } from '../utils/colorUtils';
import chroma from 'chroma-js';
import { ArrowLeftRight } from 'lucide-react';

export default function PaletteComparison() {
  const { colors } = usePalette();
  const paletteA = colors.map(c => c.hex);
  const [paletteBIdx, setPaletteBIdx] = useState(0);
  const paletteB = TRENDING_PALETTES[paletteBIdx]?.colors || TRENDING_PALETTES[0].colors;

  const harmonyA = useMemo(() => scoreHarmony(paletteA), [paletteA]);
  const harmonyB = useMemo(() => scoreHarmony(paletteB), [paletteB]);

  // DeltaE comparison
  const colorDiffs = useMemo(() => {
    const maxLen = Math.max(paletteA.length, paletteB.length);
    const diffs = [];
    for (let i = 0; i < maxLen; i++) {
      const a = paletteA[i % paletteA.length];
      const b = paletteB[i % paletteB.length];
      diffs.push({
        colorA: a,
        colorB: b,
        deltaE: Math.round(chroma.deltaE(a, b) * 10) / 10,
      });
    }
    return diffs;
  }, [paletteA, paletteB]);

  const avgDeltaE = useMemo(() => {
    const total = colorDiffs.reduce((sum, d) => sum + d.deltaE, 0);
    return Math.round((total / colorDiffs.length) * 10) / 10;
  }, [colorDiffs]);

  return (
    <section className="space-y-6 mx-4" aria-label="Palette Comparison">
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-1">
          <ArrowLeftRight className="w-5 h-5 text-violet-400" />
          <h2 className="text-lg font-bold">Palette Comparison</h2>
        </div>
        <p className="text-sm opacity-60 mb-6">Compare your palette against another with ΔE color difference analysis</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Palette A */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">Your Palette</p>
            <div className="flex rounded-xl overflow-hidden h-14 shadow-lg">
              {paletteA.map((c, i) => (
                <div key={i} className="flex-1 flex items-end justify-center pb-1" style={{ backgroundColor: c }}>
                  <span className="text-[9px] font-mono px-1 rounded bg-black/30 text-white">{c}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs opacity-50">Harmony:</span>
              <span className="text-sm font-bold">{harmonyA.overall}/100</span>
              <span className="text-xs opacity-50">({harmonyA.label})</span>
            </div>
          </div>

          {/* Palette B */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">{TRENDING_PALETTES[paletteBIdx]?.name || 'Comparison'}</p>
            <div className="flex rounded-xl overflow-hidden h-14 shadow-lg">
              {paletteB.map((c, i) => (
                <div key={i} className="flex-1 flex items-end justify-center pb-1" style={{ backgroundColor: c }}>
                  <span className="text-[9px] font-mono px-1 rounded bg-black/30 text-white">{c}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs opacity-50">Harmony:</span>
              <span className="text-sm font-bold">{harmonyB.overall}/100</span>
              <span className="text-xs opacity-50">({harmonyB.label})</span>
            </div>
          </div>
        </div>

        {/* DeltaE Comparison */}
        <div className="mt-6 glass-subtle rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold">Color Difference (ΔE)</p>
              <p className="text-[10px] opacity-40">Lower values = more similar colors</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{avgDeltaE}</div>
              <div className="text-[10px] opacity-40">Average ΔE</div>
            </div>
          </div>

          <div className="space-y-2">
            {colorDiffs.map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg shrink-0 shadow-md" style={{ backgroundColor: d.colorA }} />
                <div className="flex-1">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, d.deltaE)}%`,
                        background: d.deltaE < 20 ? 'linear-gradient(90deg, #34d399, #059669)' : d.deltaE < 50 ? 'linear-gradient(90deg, #fbbf24, #f97316)' : 'linear-gradient(90deg, #f87171, #ec4899)',
                      }}
                    />
                  </div>
                </div>
                <span className="text-xs font-mono w-10 text-right">{d.deltaE}</span>
                <div className="w-8 h-8 rounded-lg shrink-0 shadow-md" style={{ backgroundColor: d.colorB }} />
              </div>
            ))}
          </div>
        </div>

        {/* Select comparison palette */}
        <div className="mt-6">
          <p className="text-xs font-medium opacity-50 mb-3">Compare With</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TRENDING_PALETTES.map((tp, i) => (
              <button
                key={i}
                onClick={() => setPaletteBIdx(i)}
                className={`rounded-xl overflow-hidden border transition-all cursor-pointer hover:scale-105 ${
                  paletteBIdx === i ? 'border-violet-400 shadow-lg shadow-violet-500/20' : 'border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex h-6">
                  {tp.colors.map((c, j) => (
                    <div key={j} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <p className="text-[10px] py-1 text-center opacity-60 truncate px-1">{tp.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
