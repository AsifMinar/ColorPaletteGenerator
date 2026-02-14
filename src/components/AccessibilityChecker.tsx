import { useState, useMemo, useEffect } from 'react';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { checkContrast, suggestBetterContrast, type ContrastResult } from '../utils/colorUtils';
import { usePalette } from '../contexts/PaletteContext';
import chroma from 'chroma-js';

export default function AccessibilityChecker() {
  const { colors } = usePalette();
  const [fgColor, setFgColor] = useState(colors[0]?.hex || '#ffffff');
  const [bgColor, setBgColor] = useState(colors[colors.length - 1]?.hex || '#1a1a2e');

  // Sync with palette changes
  useEffect(() => {
    setFgColor(colors[0]?.hex || '#ffffff');
    setBgColor(colors[colors.length - 1]?.hex || '#1a1a2e');
  }, [colors]);

  const result = useMemo(() => checkContrast(fgColor, bgColor), [fgColor, bgColor]);
  const suggestion = useMemo(() => {
    if (!result.aa) return suggestBetterContrast(fgColor, bgColor);
    return null;
  }, [fgColor, bgColor, result.aa]);

  return (
    <section className="space-y-6 mx-4" aria-label="Accessibility Checker">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">WCAG Contrast Checker</h2>
        <p className="text-sm opacity-60 mb-6">Test color combinations for accessibility compliance</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Foreground */}
          <div className="space-y-3">
            <label className="text-sm font-medium opacity-80">Foreground (Text)</label>
            <div className="flex items-center gap-3">
              <label className="w-14 h-14 rounded-xl shadow-lg cursor-pointer hover:scale-105 transition-transform" style={{ backgroundColor: fgColor }}>
                <input type="color" value={fgColor} onChange={e => setFgColor(e.target.value)} className="sr-only" aria-label="Foreground color picker" />
              </label>
              <input
                type="text"
                value={fgColor}
                onChange={e => { try { chroma(e.target.value); setFgColor(e.target.value); } catch {} }}
                className="glass-input font-mono flex-1"
                aria-label="Foreground color hex value"
              />
            </div>
            {/* Quick palette colors */}
            <div className="flex gap-2 flex-wrap">
              {colors.map((c, i) => (
                <button
                  key={i}
                  className="w-8 h-8 rounded-lg cursor-pointer hover:scale-110 transition-transform shadow-md"
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setFgColor(c.hex)}
                  aria-label={`Set foreground to ${c.hex}`}
                  title={c.hex}
                />
              ))}
            </div>
          </div>

          {/* Background */}
          <div className="space-y-3">
            <label className="text-sm font-medium opacity-80">Background</label>
            <div className="flex items-center gap-3">
              <label className="w-14 h-14 rounded-xl shadow-lg cursor-pointer hover:scale-105 transition-transform" style={{ backgroundColor: bgColor }}>
                <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="sr-only" aria-label="Background color picker" />
              </label>
              <input
                type="text"
                value={bgColor}
                onChange={e => { try { chroma(e.target.value); setBgColor(e.target.value); } catch {} }}
                className="glass-input font-mono flex-1"
                aria-label="Background color hex value"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {colors.map((c, i) => (
                <button
                  key={i}
                  className="w-8 h-8 rounded-lg cursor-pointer hover:scale-110 transition-transform shadow-md"
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setBgColor(c.hex)}
                  aria-label={`Set background to ${c.hex}`}
                  title={c.hex}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="rounded-2xl p-8 mb-6 text-center space-y-2" style={{ backgroundColor: bgColor, color: fgColor }}>
          <h3 className="text-3xl font-bold">Sample Heading</h3>
          <p className="text-lg">This is how your text looks with these colors.</p>
          <p className="text-sm opacity-80">Smaller text for reference — does it remain readable?</p>
        </div>

        {/* Results */}
        <ContrastResultDisplay result={result} />

        {/* Suggestion */}
        {suggestion && (
          <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-300">Contrast is insufficient for WCAG AA</p>
              <p className="text-sm opacity-70 mt-1">
                Try using <span className="font-mono px-1.5 py-0.5 rounded bg-white/10">{suggestion}</span> as the foreground instead.
              </p>
              <button
                onClick={() => setFgColor(suggestion)}
                className="mt-2 px-4 py-1.5 text-xs font-medium bg-amber-500/20 text-amber-300 rounded-lg hover:bg-amber-500/30 transition-colors cursor-pointer"
              >
                Apply suggestion
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Palette Matrix */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-3">Palette Contrast Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left opacity-60">FG ↓ / BG →</th>
                {colors.map((c, i) => (
                  <th key={i} className="p-2">
                    <div className="w-6 h-6 rounded mx-auto" style={{ backgroundColor: c.hex }} title={c.hex} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {colors.map((fg, fi) => (
                <tr key={fi}>
                  <td className="p-2">
                    <div className="w-6 h-6 rounded" style={{ backgroundColor: fg.hex }} title={fg.hex} />
                  </td>
                  {colors.map((bg, bi) => {
                    const r = checkContrast(fg.hex, bg.hex);
                    return (
                      <td key={bi} className="p-2 text-center">
                        <span className={`font-mono ${r.aa ? 'text-emerald-400' : r.aaLarge ? 'text-amber-400' : 'text-red-400'}`}>
                          {r.ratio.toFixed(1)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ContrastResultDisplay({ result }: { result: ContrastResult }) {
  const badges = [
    { label: 'AA Normal', pass: result.aa },
    { label: 'AA Large', pass: result.aaLarge },
    { label: 'AAA Normal', pass: result.aaa },
    { label: 'AAA Large', pass: result.aaaLarge },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl font-bold">{result.ratio}</span>
        <span className="text-sm opacity-60">: 1 contrast ratio</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {badges.map(b => (
          <div
            key={b.label}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${
              b.pass
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/15 text-red-400 border border-red-500/20'
            }`}
          >
            {b.pass ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {b.label}
          </div>
        ))}
      </div>
    </div>
  );
}
