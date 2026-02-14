import { useState, useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { Play, Pause, RotateCcw } from 'lucide-react';

type AnimationType = 'cycle' | 'pulse' | 'wave' | 'fade';

interface Props {
  onCopy: (text: string) => void;
}

export default function AnimationPreview({ onCopy }: Props) {
  const { colors } = usePalette();
  const hexColors = colors.map(c => c.hex);

  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [animType, setAnimType] = useState<AnimationType>('cycle');

  const handleReset = () => {
    setPlaying(false);
  };

  // Generate CSS Keyframes and Classes based on current state
  const animationStyles = useMemo(() => {
    const duration = speed / 1000;
    let keyframes = '';
    let className = '';

    switch (animType) {
      case 'cycle':
        const steps = hexColors.map((c, i) => `  ${Math.round((i / hexColors.length) * 100)}% { background-color: ${c}; }`).join('\n');
        keyframes = `@keyframes paletteColorCycle {
${steps}
  100% { background-color: ${hexColors[0]}; }
}`;
        className = `animation: paletteColorCycle ${hexColors.length * duration}s linear infinite;`;
        break;
      
      case 'pulse':
        keyframes = `@keyframes palettePulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
}`;
        className = `animation: palettePulse ${duration}s ease-in-out infinite;`;
        break;

      case 'wave':
        keyframes = `@keyframes paletteWave {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}`;
        className = `animation: paletteWave ${duration}s ease-in-out infinite;`;
        break;

      case 'fade':
        keyframes = `@keyframes paletteFade {
  0% { opacity: 0; }
  50% { opacity: 1; }
  100% { opacity: 0; }
}`;
        className = `animation: paletteFade ${duration}s ease-in-out infinite;`;
        break;
    }

    return { keyframes, className };
  }, [hexColors, animType, speed]);

  const copyCSSAnimation = () => {
    let css = animationStyles.keyframes;
    
    if (animType === 'wave') {
       const delays = hexColors.map((_, i) => `  .wave-item:nth-child(${i + 1}) { animation-delay: ${i * 0.15}s; }`).join('\n');
       css += `\n\n.wave-item {\n  ${animationStyles.className}\n}\n\n${delays}`;
    } else if (animType === 'cycle') {
       css += `\n\n.animated-element {\n  ${animationStyles.className}\n}`;
    } else {
       css += `\n\n.${animType}-element {\n  ${animationStyles.className}\n}`;
    }
    
    onCopy(css);
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Animation Preview">
      {/* Inject dynamic styles */}
      <style>{animationStyles.keyframes}</style>

      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Animation Preview</h2>
        <p className="text-sm opacity-60 mb-6">Preview how your palette colors animate together</p>

        {/* Controls */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setPlaying(!playing)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl text-sm font-semibold shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 glass-subtle hover:bg-white/10 rounded-xl text-sm font-medium transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>

        {/* Animation type */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['cycle', 'pulse', 'wave', 'fade'] as AnimationType[]).map(type => (
            <button
              key={type}
              onClick={() => { setAnimType(type); setPlaying(false); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer capitalize ${
                animType === type ? 'bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 shadow-md' : 'glass-subtle hover:bg-white/10'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Speed slider */}
        <div className="mb-6">
          <label className="flex items-center justify-between text-sm mb-2">
            <span className="opacity-60">Speed</span>
            <span className="font-mono text-xs">{speed}ms</span>
          </label>
          <input
            type="range"
            min="200"
            max="3000"
            step="100"
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </div>

        {/* Animation Preview Area */}
        <div className="space-y-6">
          {/* Cycle */}
          {animType === 'cycle' && (
            <div 
              className="rounded-2xl h-40 flex items-center justify-center shadow-lg transition-colors"
              style={{
                backgroundColor: hexColors[0], // fallback
                animation: playing ? `paletteColorCycle ${hexColors.length * (speed/1000)}s linear infinite` : 'none'
              }}
            >
              <span className="text-white/70 font-semibold text-lg drop-shadow-lg backdrop-blur-sm bg-black/20 px-4 py-2 rounded-xl">
                Cycle Animation
              </span>
            </div>
          )}

          {/* Pulse */}
          {animType === 'pulse' && (
            <div className="flex justify-center items-center h-40 gap-2 sm:gap-4 flex-wrap">
              {hexColors.map((c, i) => (
                <div
                  key={i}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl shadow-lg shrink-0"
                  style={{
                    backgroundColor: c,
                    animation: playing ? `palettePulse ${speed/1000}s ease-in-out infinite` : 'none',
                    animationDelay: playing ? `${i * 0.1}s` : '0s'
                  }}
                />
              ))}
            </div>
          )}

          {/* Wave */}
          {animType === 'wave' && (
            <div className="flex justify-center items-end h-40 gap-1.5 sm:gap-3">
              {hexColors.map((c, i) => (
                <div
                  key={i}
                  className="w-8 sm:w-14 rounded-t-2xl shadow-lg transition-all"
                  style={{
                    backgroundColor: c,
                    height: '60px',
                    animation: playing ? `paletteWave ${speed/1000}s ease-in-out infinite` : 'none',
                    animationDelay: playing ? `${i * 0.15}s` : '0s'
                  }}
                />
              ))}
            </div>
          )}

          {/* Fade */}
          {animType === 'fade' && (
            <div className="flex justify-center items-center h-40 gap-2 sm:gap-4 flex-wrap">
              {hexColors.map((c, i) => (
                <div
                  key={i}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl shadow-lg shrink-0"
                  style={{
                    backgroundColor: c,
                    animation: playing ? `paletteFade ${speed/1000}s ease-in-out infinite` : 'none',
                    animationDelay: playing ? `${i * 0.2}s` : '0s'
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Copy CSS */}
        <button
          onClick={copyCSSAnimation}
          className="mt-6 w-full py-2.5 glass-subtle hover:bg-white/10 rounded-xl text-sm font-medium transition-all cursor-pointer"
        >
          Copy CSS @keyframes
        </button>
      </div>
    </section>
  );
}
