import { useState } from 'react';
import { Save, Trash2, Search, FolderOpen } from 'lucide-react';
import { usePalette } from '../contexts/PaletteContext';
import { CopyButton } from './Toast';

interface Props {
  onCopy: (text: string) => void;
}

export default function SavedPalettes({ onCopy }: Props) {
  const { savedPalettes, savePalette, deletePalette, loadPalette, colors } = usePalette();
  const [paletteName, setPaletteName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSaveForm, setShowSaveForm] = useState(false);

  const handleSave = () => {
    if (!paletteName.trim()) return;
    savePalette(paletteName.trim());
    setPaletteName('');
    setShowSaveForm(false);
  };

  const filtered = savedPalettes.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.colors.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <section className="space-y-6 mx-4" aria-label="Saved Palettes">
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold">Saved Palettes</h2>
            <p className="text-sm opacity-60">Save and manage your favorite color palettes</p>
          </div>
          <button
            onClick={() => setShowSaveForm(!showSaveForm)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl text-sm font-semibold shadow-lg hover:shadow-violet-500/25 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Current
          </button>
        </div>

        {/* Save form */}
        {showSaveForm && (
          <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 animate-slide-up">
            <div className="flex rounded-xl overflow-hidden h-12 shadow-md">
              {colors.map((c, i) => (
                <div key={i} className="flex-1" style={{ backgroundColor: c.hex }} />
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={paletteName}
                onChange={e => setPaletteName(e.target.value)}
                placeholder="Enter palette name..."
                className="flex-1 bg-white/10 rounded-xl px-4 py-2.5 text-sm border border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                aria-label="Palette name"
                autoFocus
              />
              <button
                onClick={handleSave}
                disabled={!paletteName.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl text-sm font-medium disabled:opacity-40 hover:scale-105 transition-transform cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {/* Search */}
        {savedPalettes.length > 0 && (
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search palettes by name or color..."
              className="w-full bg-white/10 rounded-xl pl-11 pr-4 py-2.5 text-sm border border-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              aria-label="Search saved palettes"
            />
          </div>
        )}

        {/* Palette List */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 opacity-40">
            <FolderOpen className="w-12 h-12 mx-auto mb-3" />
            <p className="text-sm">{savedPalettes.length === 0 ? 'No saved palettes yet' : 'No matching palettes'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(palette => (
              <div
                key={palette.id}
                className="group flex items-center gap-4 p-3 rounded-xl glass-subtle hover:bg-white/10 transition-all duration-200"
              >
                <button
                  onClick={() => loadPalette(palette.colors)}
                  className="flex-1 flex items-center gap-4 cursor-pointer text-left"
                  aria-label={`Load palette: ${palette.name}`}
                >
                  <div className="flex rounded-lg overflow-hidden w-32 h-10 shadow-md shrink-0">
                    {palette.colors.map((c, i) => (
                      <div key={i} className="flex-1" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{palette.name}</p>
                    <p className="text-xs opacity-40">{new Date(palette.createdAt).toLocaleDateString()}</p>
                  </div>
                </button>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <CopyButton
                    text={palette.colors.join(', ')}
                    label="Copy"
                    onCopy={onCopy}
                  />
                  <button
                    onClick={() => deletePalette(palette.id)}
                    className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                    aria-label={`Delete palette: ${palette.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
