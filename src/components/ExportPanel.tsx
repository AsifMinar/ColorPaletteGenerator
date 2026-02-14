import { useState, useMemo } from 'react';
import { Download, FileCode, FileJson, Image as ImageIcon, Code2, FileType, Layers } from 'lucide-react';
import { usePalette } from '../contexts/PaletteContext';
import { getColorValues, getNearestColorName, generateDesignTokens, generateCSSInJS, generateASEBuffer } from '../utils/colorUtils';

interface Props {
  onCopy: (text: string) => void;
}

export default function ExportPanel({ onCopy }: Props) {
  const { colors } = usePalette();
  const [activeFormat, setActiveFormat] = useState('css');

  const hexColors = colors.map(c => c.hex);

  const formats = [
    { id: 'css', label: 'CSS Variables', icon: FileCode },
    { id: 'tailwind', label: 'Tailwind Config', icon: Code2 },
    { id: 'scss', label: 'SCSS Variables', icon: FileCode },
    { id: 'json', label: 'JSON', icon: FileJson },
    { id: 'tokens', label: 'Design Tokens', icon: Layers },
    { id: 'cssinjs', label: 'CSS-in-JS', icon: FileType },
    { id: 'svg', label: 'SVG Palette', icon: ImageIcon },
    { id: 'png', label: 'PNG Image', icon: ImageIcon },
    { id: 'ase', label: 'Adobe ASE', icon: Download },
  ];

  const exportContent = useMemo(() => generateExportContent(hexColors, activeFormat), [hexColors, activeFormat]);

  const handleDownload = (format: string) => {
    if (format === 'png') {
      downloadPalettePNG(hexColors);
      return;
    }
    if (format === 'ase') {
      const buf = generateASEBuffer(hexColors);
      const blob = new Blob([buf], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'palette.ase';
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    const content = generateExportContent(hexColors, format);
    const extensions: Record<string, string> = {
      css: 'css', tailwind: 'js', scss: 'scss', json: 'json', svg: 'svg', tokens: 'json', cssinjs: 'ts',
    };
    const mimeTypes: Record<string, string> = {
      css: 'text/css', tailwind: 'text/javascript', scss: 'text/plain', json: 'application/json', svg: 'image/svg+xml', tokens: 'application/json', cssinjs: 'text/typescript',
    };
    const blob = new Blob([content], { type: mimeTypes[format] || 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `palette.${extensions[format] || 'txt'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Export Panel">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Export Palette</h2>
        <p className="text-sm opacity-60 mb-6">Download your palette in various formats</p>

        {/* Format Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {formats.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFormat(f.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeFormat === f.id
                  ? 'bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 shadow-lg'
                  : 'glass-subtle hover:bg-white/10'
              }`}
            >
              <f.icon className="w-4 h-4" />
              {f.label}
            </button>
          ))}
        </div>

        {/* Preview */}
        {activeFormat !== 'png' && (
          <div className="relative">
            <pre className="bg-black/30 backdrop-blur-sm rounded-xl p-5 text-sm font-mono overflow-x-auto border border-white/10 max-h-80 overflow-y-auto">
              <code>{exportContent}</code>
            </pre>
            <button
              onClick={() => onCopy(exportContent)}
              className="absolute top-3 right-3 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
              aria-label="Copy export content"
            >
              Copy
            </button>
          </div>
        )}

        {activeFormat === 'png' && (
          <div className="bg-black/30 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="flex rounded-xl overflow-hidden shadow-lg mb-4 h-24">
              {hexColors.map((c, i) => (
                <div key={i} className="flex-1" style={{ backgroundColor: c }} />
              ))}
            </div>
            <p className="text-sm opacity-60">Click download to save this palette as a PNG image (1200×400px)</p>
          </div>
        )}

        {/* Download */}
        <button
          onClick={() => handleDownload(activeFormat)}
          className="mt-4 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl text-sm font-semibold shadow-lg hover:shadow-violet-500/25 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download {formats.find(f => f.id === activeFormat)?.label}
        </button>
      </div>

      {/* Quick Download All */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-3">Quick Download</h3>
        <div className="flex flex-wrap gap-3">
          {formats.map(f => (
            <button
              key={f.id}
              onClick={() => handleDownload(f.id)}
              className="flex items-center gap-2 px-4 py-2 glass-subtle hover:bg-white/15 rounded-xl text-xs font-medium transition-all cursor-pointer hover:scale-105"
              aria-label={`Download ${f.label}`}
            >
              <Download className="w-3.5 h-3.5" />
              .{f.id === 'tailwind' ? 'js' : f.id}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function generateExportContent(colors: string[], format: string): string {
  const names = colors.map((c, i) => {
    const name = getNearestColorName(c).toLowerCase().replace(/\s+/g, '-');
    return `${name}-${i + 1}`;
  });

  switch (format) {
    case 'css':
      return `:root {\n${colors.map((c, i) => `  --color-${names[i]}: ${c};`).join('\n')}\n\n  /* RGB variants */\n${colors.map((c, i) => {
        const vals = getColorValues(c);
        return `  --color-${names[i]}-rgb: ${vals.rgb};`;
      }).join('\n')}\n}`;

    case 'tailwind':
      return `/** @type {import('tailwindcss').Config} */\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        palette: {\n${colors.map((c, i) => `          '${i + 1}': '${c}',`).join('\n')}\n        },\n      },\n    },\n  },\n};`;

    case 'scss':
      return colors.map((c, i) => `$color-${names[i]}: ${c};`).join('\n') +
        '\n\n$palette: (\n' +
        colors.map((c, i) => `  '${names[i]}': ${c},`).join('\n') +
        '\n);';

    case 'json':
      const jsonObj: Record<string, { hex: string; rgb: string; hsl: string; cmyk: string; name: string }> = {};
      colors.forEach((c, i) => {
        const vals = getColorValues(c);
        jsonObj[`color-${i + 1}`] = {
          hex: vals.hex,
          rgb: vals.rgb,
          hsl: vals.hsl,
          cmyk: vals.cmyk,
          name: getNearestColorName(c),
        };
      });
      return JSON.stringify(jsonObj, null, 2);

    case 'svg':
      const swatchW = 100;
      const w = swatchW * colors.length;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 200" width="${w}" height="200">\n${colors.map((c, i) =>
        `  <rect x="${i * swatchW}" y="0" width="${swatchW}" height="150" fill="${c}"/>\n  <text x="${i * swatchW + swatchW / 2}" y="180" text-anchor="middle" font-family="monospace" font-size="12" fill="currentColor">${c}</text>`
      ).join('\n')}\n</svg>`;

    case 'tokens':
      return generateDesignTokens(colors);

    case 'cssinjs':
      return generateCSSInJS(colors);

    default:
      return '';
  }
}

function downloadPalettePNG(colors: string[]) {
  const canvas = document.createElement('canvas');
  const w = 1200;
  const h = 400;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const swatchW = w / colors.length;

  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i * swatchW, 0, swatchW, h * 0.75);

    // Label
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(i * swatchW, h * 0.75, swatchW, h * 0.25);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c, i * swatchW + swatchW / 2, h * 0.75 + 40);
  });

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palette.png';
    a.click();
    URL.revokeObjectURL(url);
  });
}
