import { useState, useRef, useCallback } from 'react';
import { Upload, ImageIcon, X } from 'lucide-react';
import { extractColorsFromImage } from '../utils/colorUtils';
import { usePalette } from '../contexts/PaletteContext';
import { CopyButton } from './Toast';
import GlassSelect from './GlassSelect';

interface ExtractedColor {
  color: string;
  percentage: number;
}

interface Props {
  onCopy: (text: string) => void;
}

export default function ImageExtractor({ onCopy }: Props) {
  const { loadPalette } = usePalette();
  const [extractedColors, setExtractedColors] = useState<ExtractedColor[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [numColors, setNumColors] = useState(8);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = useCallback((file: File) => {
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 200;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const colors = extractColorsFromImage(imageData, numColors);
        setExtractedColors(colors);
        setImagePreview(e.target?.result as string);
        setIsProcessing(false);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, [numColors]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processImage(file);
  }, [processImage]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImage(file);
  }, [processImage]);

  const clearImage = () => {
    setImagePreview(null);
    setExtractedColors([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Image Color Extraction">
      <div className="glass-card p-5">
        <h2 className="text-lg font-bold mb-1">Image Color Extraction</h2>
        <p className="text-sm opacity-60 mb-4">Upload an image to extract its dominant colors</p>

        <div className="flex items-center gap-3 mb-4">
          <label htmlFor="num-extract-colors" className="text-sm opacity-80">Extract colors:</label>
          <GlassSelect
            id="num-extract-colors"
            value={String(numColors)}
            onChange={v => setNumColors(parseInt(v))}
            options={[5, 6, 7, 8, 9, 10].map(n => ({ value: String(n), label: String(n) }))}
          />
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
            isDragging
              ? 'border-violet-400 bg-violet-500/10 scale-[1.02]'
              : 'border-white/20 hover:border-white/40 hover:bg-white/5'
          }`}
          role="button"
          aria-label="Drop image here or click to upload"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/svg+xml"
            onChange={handleFileSelect}
            className="hidden"
            aria-label="Upload image file"
          />
          {isProcessing ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-3 border-violet-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm opacity-80">Processing image...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
                <Upload className="w-7 h-7 opacity-60" />
              </div>
              <p className="text-sm opacity-80">Drag & drop an image here, or click to browse</p>
              <p className="text-xs opacity-40">Supports JPG, PNG, WebP</p>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {imagePreview && extractedColors.length > 0 && (
        <div className="glass-card p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Extracted Colors</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => loadPalette(extractedColors.slice(0, 5).map(c => c.color))}
                className="px-4 py-2 text-xs font-medium bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl hover:scale-105 transition-transform cursor-pointer"
                aria-label="Use extracted colors as current palette"
              >
                Use as Palette
              </button>
              <button
                onClick={clearImage}
                className="p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Clear image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex gap-4 flex-col sm:flex-row">
            <div className="shrink-0">
              <img
                src={imagePreview}
                alt="Uploaded image preview"
                className="w-40 h-40 object-cover rounded-xl shadow-lg"
              />
            </div>
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {extractedColors.map((ec, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 group">
                  <div
                    className="w-full h-16 rounded-xl shadow-md cursor-pointer hover:scale-105 transition-transform"
                    style={{ backgroundColor: ec.color }}
                    onClick={() => onCopy(ec.color)}
                    title={`Click to copy ${ec.color}`}
                  />
                  <CopyButton text={ec.color} onCopy={onCopy} />
                  <span className="text-xs opacity-50">{ec.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
