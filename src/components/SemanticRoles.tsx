import { useState, useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { autoAssignRoles, SEMANTIC_ROLES, type SemanticRole } from '../utils/colorUtils';
import { CopyButton } from './Toast';
import chroma from 'chroma-js';

interface Props {
  onCopy: (text: string) => void;
}

export default function SemanticRoles({ onCopy }: Props) {
  const { colors } = usePalette();
  const hexColors = colors.map(c => c.hex);

  const [roles, setRoles] = useState<Record<SemanticRole, string>>(() => autoAssignRoles(hexColors));

  const handleAutoAssign = () => {
    setRoles(autoAssignRoles(hexColors));
  };

  const handleRoleColorChange = (role: SemanticRole, hex: string) => {
    setRoles(prev => ({ ...prev, [role]: hex }));
  };

  const exportAsCSS = useMemo(() => {
    const lines = [':root {'];
    (Object.entries(roles) as [SemanticRole, string][]).forEach(([role, hex]) => {
      lines.push(`  --color-${role}: ${hex};`);
    });
    lines.push('}');
    return lines.join('\n');
  }, [roles]);

  const exportAsTailwind = useMemo(() => {
    const colorObj: Record<string, string> = {};
    (Object.entries(roles) as [SemanticRole, string][]).forEach(([role, hex]) => {
      colorObj[role] = hex;
    });
    return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: ${JSON.stringify(colorObj, null, 8).replace(/"/g, "'")}\n    }\n  }\n}`;
  }, [roles]);

  return (
    <section className="space-y-6 mx-4" aria-label="Semantic Palette Roles">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Semantic Palette Roles</h2>
        <p className="text-sm opacity-60 mb-4">Assign meaning to each color for your design system</p>

        <button
          onClick={handleAutoAssign}
          className="mb-6 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl text-sm font-semibold shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          Auto-Assign from Palette
        </button>

        {/* Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SEMANTIC_ROLES.map(({ role, label, description }) => (
            <div key={role} className="glass-subtle rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{label}</p>
                  <p className="text-[10px] opacity-50">{description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label
                  className="w-10 h-10 rounded-lg shadow-md cursor-pointer hover:scale-105 transition-transform shrink-0"
                  style={{ backgroundColor: roles[role] }}
                >
                  <input
                    type="color"
                    value={roles[role]}
                    onChange={e => handleRoleColorChange(role, e.target.value)}
                    className="sr-only"
                    aria-label={`${label} color picker`}
                  />
                </label>
                <CopyButton text={roles[role]} onCopy={onCopy} />
              </div>
              {/* Quick assign from palette */}
              <div className="flex gap-1">
                {hexColors.map((c, i) => (
                  <button
                    key={i}
                    className="flex-1 h-5 rounded cursor-pointer hover:scale-y-150 transition-transform"
                    style={{ backgroundColor: c }}
                    onClick={() => handleRoleColorChange(role, c)}
                    title={`Assign ${c} to ${label}`}
                    aria-label={`Assign ${c} to ${label}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="glass-card p-5 space-y-4">
        <h3 className="text-sm font-semibold">Role Preview</h3>
        <div className="rounded-xl overflow-hidden shadow-lg" style={{ backgroundColor: roles.background }}>
          <div className="p-4 flex items-center justify-between" style={{ backgroundColor: roles.primary }}>
            <span className="font-bold text-sm" style={{ color: chroma(roles.primary).luminance() > 0.4 ? '#1a1a2e' : '#fff' }}>Brand</span>
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-md text-xs font-medium" style={{ backgroundColor: roles.secondary, color: chroma(roles.secondary).luminance() > 0.4 ? '#1a1a2e' : '#fff' }}>Button</span>
              <span className="px-3 py-1 rounded-md text-xs font-medium" style={{ backgroundColor: roles.accent, color: chroma(roles.accent).luminance() > 0.4 ? '#1a1a2e' : '#fff' }}>CTA</span>
            </div>
          </div>
          <div className="p-4 space-y-2">
            <h4 className="font-bold" style={{ color: roles.text }}>Heading Text</h4>
            <p className="text-sm" style={{ color: roles.text, opacity: 0.7 }}>Body text paragraph with secondary opacity.</p>
            <div className="flex gap-2 mt-3">
              <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: `${roles.success}20`, color: roles.success }}>Success</span>
              <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: `${roles.warning}20`, color: roles.warning }}>Warning</span>
              <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: `${roles.error}20`, color: roles.error }}>Error</span>
            </div>
          </div>
        </div>
      </div>

      {/* Export */}
      <div className="glass-card p-5 space-y-4">
        <h3 className="text-sm font-semibold">Export Roles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <p className="text-xs opacity-50 mb-2">CSS Variables</p>
            <pre className="bg-black/30 rounded-xl p-4 text-xs font-mono overflow-x-auto border border-white/10 max-h-48">{exportAsCSS}</pre>
            <button onClick={() => onCopy(exportAsCSS)} className="absolute top-8 right-3 px-2 py-1 text-[10px] bg-white/10 rounded-lg hover:bg-white/20 cursor-pointer">Copy</button>
          </div>
          <div className="relative">
            <p className="text-xs opacity-50 mb-2">Tailwind Config</p>
            <pre className="bg-black/30 rounded-xl p-4 text-xs font-mono overflow-x-auto border border-white/10 max-h-48">{exportAsTailwind}</pre>
            <button onClick={() => onCopy(exportAsTailwind)} className="absolute top-8 right-3 px-2 py-1 text-[10px] bg-white/10 rounded-lg hover:bg-white/20 cursor-pointer">Copy</button>
          </div>
        </div>
      </div>
    </section>
  );
}
