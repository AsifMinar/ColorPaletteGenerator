import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { generateFromMood, MOOD_KEYWORDS } from '../utils/colorUtils';
import { usePalette } from '../contexts/PaletteContext';

export default function MoodGenerator() {
  const { loadPalette, colorCount } = usePalette();
  const [mood, setMood] = useState('');
  const [previewColors, setPreviewColors] = useState<string[] | null>(null);

  const handleGenerate = () => {
    if (!mood.trim()) return;
    const colors = generateFromMood(mood, colorCount);
    setPreviewColors(colors);
    loadPalette(colors);
  };

  const handleQuickMood = (keyword: string) => {
    setMood(keyword);
    const colors = generateFromMood(keyword, colorCount);
    setPreviewColors(colors);
    loadPalette(colors);
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Mood-Based Generation">
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-1">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold">Mood-Based Generation</h2>
        </div>
        <p className="text-sm opacity-60 mb-6">Type a mood or keyword to generate a matching palette</p>

        {/* Input */}
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={mood}
            onChange={e => setMood(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            placeholder="Try: sunset, ocean, cyberpunk, cozy..."
            className="flex-1 bg-white/10 rounded-xl px-5 py-3 text-sm border border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            aria-label="Mood keyword"
          />
          <button
            onClick={handleGenerate}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 rounded-xl text-sm font-semibold shadow-lg hover:shadow-amber-500/25 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer text-white"
          >
            <Sparkles className="w-4 h-4" />
            Generate
          </button>
        </div>

        {/* Keywords Cloud */}
        <div className="space-y-3">
          <p className="text-xs font-medium opacity-50 uppercase tracking-wider">Available Moods</p>
          <div className="flex flex-wrap gap-2">
            {MOOD_KEYWORDS.map(keyword => (
              <button
                key={keyword}
                onClick={() => handleQuickMood(keyword)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer capitalize ${
                  mood === keyword
                    ? 'bg-gradient-to-r from-amber-500/30 to-orange-500/30 text-amber-300 shadow-md'
                    : 'glass-subtle hover:bg-white/10'
                }`}
              >
                {keyword}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        {previewColors && (
          <div className="mt-6 p-4 rounded-xl glass-subtle animate-slide-up">
            <p className="text-xs font-medium opacity-50 mb-2">Generated from "{mood}"</p>
            <div className="flex rounded-xl overflow-hidden h-16 shadow-lg">
              {previewColors.map((c, i) => (
                <div key={i} className="flex-1 flex items-end justify-center pb-1.5 transition-all" style={{ backgroundColor: c }}>
                  <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-black/30 text-white backdrop-blur-sm">{c}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
