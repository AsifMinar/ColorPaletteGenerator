import { useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { scoreHarmony, getColorStats } from '../utils/colorUtils';
import { Gauge, Thermometer, BarChart3, Palette } from 'lucide-react';

export default function HarmonyScore() {
  const { colors } = usePalette();
  const hexColors = colors.map(c => c.hex);
  const harmony = useMemo(() => scoreHarmony(hexColors), [hexColors]);
  const stats = useMemo(() => getColorStats(hexColors), [hexColors]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'from-emerald-500/20 to-teal-500/20';
    if (score >= 60) return 'from-amber-500/20 to-orange-500/20';
    return 'from-red-500/20 to-pink-500/20';
  };

  const tempIcon = stats.temperature === 'warm' ? '🔥' : stats.temperature === 'cool' ? '❄️' : '⚖️';

  return (
    <section className="space-y-6 mx-4" aria-label="Harmony Score & Statistics">
      {/* Harmony Score */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-1">
          <Gauge className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold">Palette Harmony Score</h2>
        </div>
        <p className="text-sm opacity-60 mb-6">Color theory analysis of your palette's quality</p>

        {/* Overall Score */}
        <div className={`rounded-2xl p-6 bg-gradient-to-r ${getScoreBg(harmony.overall)} mb-6 text-center`}>
          <div className={`text-6xl font-extrabold ${getScoreColor(harmony.overall)}`}>{harmony.overall}</div>
          <div className="text-lg font-semibold mt-1 opacity-80">{harmony.label}</div>
          <div className="text-xs opacity-50 mt-1">out of 100</div>
        </div>

        {/* Score Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Hue Distribution', value: harmony.hueDistribution, desc: 'Color variety & spacing' },
            { label: 'Saturation Coherence', value: harmony.saturationCoherence, desc: 'Intensity consistency' },
            { label: 'Lightness Balance', value: harmony.lightnessBalance, desc: 'Light/dark range' },
            { label: 'Temperature Balance', value: harmony.temperatureBalance, desc: 'Warm/cool mix' },
          ].map(item => (
            <div key={item.label} className="glass-subtle rounded-xl p-4 text-center">
              <div className={`text-2xl font-bold ${getScoreColor(item.value)}`}>{item.value}</div>
              <div className="text-xs font-semibold mt-1">{item.label}</div>
              <div className="text-[10px] opacity-40 mt-0.5">{item.desc}</div>
              {/* Bar */}
              <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${item.value}%`,
                    background: item.value >= 80 ? 'linear-gradient(90deg, #34d399, #059669)' : item.value >= 60 ? 'linear-gradient(90deg, #fbbf24, #f97316)' : 'linear-gradient(90deg, #f87171, #ec4899)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Color Statistics */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-1">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold">Color Statistics</h2>
        </div>
        <p className="text-sm opacity-60 mb-6">Detailed analysis of your palette's properties</p>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="glass-subtle rounded-xl p-4 text-center">
            <div className="text-2xl">{tempIcon}</div>
            <div className="text-xs font-semibold mt-1 capitalize">{stats.temperature}</div>
            <div className="text-[10px] opacity-40">Temperature</div>
          </div>
          <div className="glass-subtle rounded-xl p-4 text-center">
            <Palette className="w-5 h-5 mx-auto text-violet-400" />
            <div className="text-xs font-semibold mt-1">{stats.dominantHueFamily}</div>
            <div className="text-[10px] opacity-40">Dominant Hue</div>
          </div>
          <div className="glass-subtle rounded-xl p-4 text-center">
            <div className="text-xl font-bold text-blue-400">{stats.avgSaturation}%</div>
            <div className="text-[10px] opacity-40">Avg Saturation</div>
          </div>
          <div className="glass-subtle rounded-xl p-4 text-center">
            <div className="text-xl font-bold text-amber-400">{stats.avgLightness}%</div>
            <div className="text-[10px] opacity-40">Avg Lightness</div>
          </div>
        </div>

        {/* Bar Charts */}
        <div className="space-y-4">
          {/* Saturation */}
          <div>
            <p className="text-xs font-medium opacity-60 mb-2">Saturation per color</p>
            <div className="flex gap-2 items-end h-24">
              {stats.saturations.map((s, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-mono opacity-50">{s}%</span>
                  <div
                    className="w-full rounded-t-lg transition-all duration-500"
                    style={{ height: `${Math.max(4, s)}%`, backgroundColor: hexColors[i] }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Lightness */}
          <div>
            <p className="text-xs font-medium opacity-60 mb-2">Lightness per color</p>
            <div className="flex gap-2 items-end h-24">
              {stats.lightnesses.map((l, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-mono opacity-50">{l}%</span>
                  <div
                    className="w-full rounded-t-lg transition-all duration-500"
                    style={{ height: `${Math.max(4, l)}%`, backgroundColor: hexColors[i] }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Hue Wheel Distribution */}
          <div>
            <p className="text-xs font-medium opacity-60 mb-2">Hue distribution on color wheel (0°-360°)</p>
            <div className="relative h-8 bg-gradient-to-r from-red-500 via-green-500 via-blue-500 to-red-500 rounded-xl overflow-hidden opacity-30" />
            <div className="relative h-8 -mt-8">
              {stats.hues.map((h, i) => (
                <div
                  key={i}
                  className="absolute top-1 w-6 h-6 rounded-full border-2 border-white shadow-lg -translate-x-1/2"
                  style={{ left: `${(h.value / 360) * 100}%`, backgroundColor: hexColors[i] }}
                  title={`${Math.round(h.value)}° (${h.label})`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
