import { useState } from 'react';
import { TrendingUp, Search, ArrowRight } from 'lucide-react';
import { TRENDING_PALETTES, type TrendingPalette } from '../utils/colorUtils';
import { usePalette } from '../contexts/PaletteContext';

export default function TrendingPalettes() {
  const { loadPalette } = usePalette();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = TRENDING_PALETTES.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <section className="space-y-6 mx-4" aria-label="Trending Palettes">
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-1">
          <TrendingUp className="w-5 h-5 text-fuchsia-400" />
          <h2 className="text-lg font-bold">Trending Palettes</h2>
        </div>
        <p className="text-sm opacity-60 mb-6">Popular and curated color palettes for inspiration</p>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by name or tag (e.g., warm, ocean, neon)..."
            className="w-full bg-white/10 rounded-xl pl-11 pr-4 py-2.5 text-sm border border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            aria-label="Search trending palettes"
          />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((palette, i) => (
            <TrendingPaletteCard key={i} palette={palette} onSelect={() => loadPalette(palette.colors)} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 opacity-40">
            <p className="text-sm">No palettes match your search</p>
          </div>
        )}
      </div>
    </section>
  );
}

function TrendingPaletteCard({ palette, onSelect }: { palette: TrendingPalette; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="group glass-subtle rounded-xl overflow-hidden text-left hover:scale-[1.03] transition-all duration-300 cursor-pointer"
      aria-label={`Load palette: ${palette.name}`}
    >
      <div className="flex h-20">
        {palette.colors.map((c, i) => (
          <div key={i} className="flex-1 transition-all group-hover:brightness-110" style={{ backgroundColor: c }} />
        ))}
      </div>
      <div className="p-3.5 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">{palette.name}</p>
          <div className="flex gap-1.5 mt-1">
            {palette.tags.map(tag => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 opacity-60">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </button>
  );
}
