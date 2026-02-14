import { useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { simulateColorBlindness, type ColorBlindnessType } from '../utils/colorUtils';
import { CopyButton } from './Toast';

const blindnessTypes: { type: ColorBlindnessType; label: string; description: string; prevalence: string }[] = [
  { type: 'protanopia', label: 'Protanopia', description: 'Red-blind (no red cones)', prevalence: '~1% of males' },
  { type: 'deuteranopia', label: 'Deuteranopia', description: 'Green-blind (no green cones)', prevalence: '~1% of males' },
  { type: 'tritanopia', label: 'Tritanopia', description: 'Blue-blind (no blue cones)', prevalence: '~0.003%' },
  { type: 'achromatopsia', label: 'Achromatopsia', description: 'Total color blindness', prevalence: '~0.003%' },
];

interface Props {
  onCopy: (text: string) => void;
}

export default function ColorBlindnessSimulator({ onCopy }: Props) {
  const { colors } = usePalette();

  const simulations = useMemo(() => {
    return blindnessTypes.map(bt => ({
      ...bt,
      colors: colors.map(c => ({
        original: c.hex,
        simulated: simulateColorBlindness(c.hex, bt.type),
      })),
    }));
  }, [colors]);

  return (
    <section className="space-y-6 mx-4" aria-label="Color Blindness Simulator">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Color Blindness Simulator</h2>
        <p className="text-sm opacity-60 mb-6">See how your palette appears to people with color vision deficiencies</p>

        {/* Original Palette */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-2 opacity-80">Original Palette</h3>
          <div className="flex rounded-xl overflow-hidden h-16 shadow-lg">
            {colors.map((c, i) => (
              <div
                key={i}
                className="flex-1 flex items-end justify-center pb-1.5"
                style={{ backgroundColor: c.hex }}
              >
                <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-black/30 text-white backdrop-blur-sm">
                  {c.hex}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Simulations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {simulations.map(sim => (
            <div key={sim.type} className="rounded-xl p-4 glass-subtle">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-bold">{sim.label}</h4>
                  <p className="text-xs opacity-50">{sim.description} • {sim.prevalence}</p>
                </div>
              </div>

              {/* Side by side */}
              <div className="space-y-2">
                <div className="flex rounded-lg overflow-hidden h-12 shadow-md">
                  {sim.colors.map((c, i) => (
                    <div key={i} className="flex-1" style={{ backgroundColor: c.simulated }} />
                  ))}
                </div>
                <div className="flex gap-1.5 overflow-x-auto">
                  {sim.colors.map((c, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="flex gap-0.5 w-full">
                        <div className="flex-1 h-5 rounded-sm" style={{ backgroundColor: c.original }} title={`Original: ${c.original}`} />
                        <div className="flex-1 h-5 rounded-sm" style={{ backgroundColor: c.simulated }} title={`Simulated: ${c.simulated}`} />
                      </div>
                      <CopyButton text={c.simulated} label={c.simulated} onCopy={onCopy} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
