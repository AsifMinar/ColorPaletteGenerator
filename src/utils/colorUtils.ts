import chroma from 'chroma-js';

// --- Color Conversion ---
export interface ColorValues {
  hex: string;
  rgb: string;
  hsl: string;
  cmyk: string;
}

export function getColorValues(hex: string): ColorValues {
  const c = chroma(hex);
  const [r, g, b] = c.rgb();
  const [h, s, l] = c.hsl();
  const [c2, m, y, k] = c.cmyk();
  return {
    hex: c.hex(),
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${isNaN(h) ? 0 : Math.round(h)}, ${Math.round((s || 0) * 100)}%, ${Math.round((l || 0) * 100)}%)`,
    cmyk: `cmyk(${Math.round(c2 * 100)}%, ${Math.round(m * 100)}%, ${Math.round(y * 100)}%, ${Math.round(k * 100)}%)`,
  };
}

// --- Scheme Generation ---
export type SchemeType = 'complementary' | 'analogous' | 'triadic' | 'tetradic' | 'monochromatic' | 'split-complementary';

export function generateRandomColor(): string {
  return chroma.random().hex();
}

export function generateScheme(baseHex: string, type: SchemeType, count: number = 5): string[] {
  const base = chroma(baseHex);
  const h = base.get('hsl.h') || 0;
  const s = base.get('hsl.s');
  const l = base.get('hsl.l');

  // Helper to add slight random variation to S and L
  const vary = (val: number, amount: number = 0.1) => Math.min(1, Math.max(0, val + (Math.random() - 0.5) * amount));
  
  // Helper to add random hue offset
  const hueShift = (baseH: number, offset: number) => (baseH + offset + (Math.random() - 0.5) * 10) % 360;

  switch (type) {
    case 'complementary': {
      const colors = [baseHex, chroma.hsl((h + 180) % 360, s, l).hex()];
      while (colors.length < count) {
        const offset = (colors.length) * 30 + (Math.random() * 20 - 10);
        colors.push(chroma.hsl((h + offset) % 360, vary(s), vary(l)).hex());
      }
      return colors.slice(0, count);
    }
    case 'analogous': {
      // Random step between 25 and 45
      const step = 25 + Math.random() * 20; 
      const colors: string[] = [];
      for (let i = 0; i < count; i++) {
        // Center the spread around the base hue
        const angle = h + (i - Math.floor(count / 2)) * step + (Math.random() * 10 - 5);
        colors.push(chroma.hsl(((angle % 360) + 360) % 360, vary(s, 0.15), vary(l, 0.15)).hex());
      }
      return colors;
    }
    case 'triadic': {
      const colors = [
        baseHex,
        chroma.hsl(hueShift(h, 120), vary(s), vary(l)).hex(),
        chroma.hsl(hueShift(h, 240), vary(s), vary(l)).hex(),
      ];
      while (colors.length < count) {
        const idx = colors.length % 3;
        const bh = chroma(colors[idx]).get('hsl.h') || 0;
        colors.push(chroma.hsl(bh, vary(s), Math.min(1, l + 0.15 * Math.ceil(colors.length / 3))).hex());
      }
      return colors.slice(0, count);
    }
    case 'tetradic': {
      const colors = [
        baseHex,
        chroma.hsl(hueShift(h, 90), vary(s), vary(l)).hex(),
        chroma.hsl(hueShift(h, 180), vary(s), vary(l)).hex(),
        chroma.hsl(hueShift(h, 270), vary(s), vary(l)).hex(),
      ];
      while (colors.length < count) {
        const idx = colors.length % 4;
        const bh = chroma(colors[idx]).get('hsl.h') || 0;
        colors.push(chroma.hsl(bh, Math.max(0, s - 0.2), Math.min(1, l + 0.1)).hex());
      }
      return colors.slice(0, count);
    }
    case 'monochromatic': {
      const colors: string[] = [];
      // Add a slight hue shift even for monochromatic to make it more interesting
      const baseHueShift = (Math.random() - 0.5) * 5; 
      for (let i = 0; i < count; i++) {
        const lightness = 0.15 + (i / (count - 1)) * 0.7 + (Math.random() * 0.1 - 0.05);
        colors.push(chroma.hsl((h + baseHueShift) % 360, vary(s, 0.1), Math.min(1, Math.max(0, lightness))).hex());
      }
      return colors;
    }
    case 'split-complementary': {
      const colors = [
        baseHex,
        chroma.hsl(hueShift(h, 150), vary(s), vary(l)).hex(),
        chroma.hsl(hueShift(h, 210), vary(s), vary(l)).hex(),
      ];
      while (colors.length < count) {
        const offset = (colors.length - 3) * 25 + 30 + (Math.random() * 10);
        colors.push(chroma.hsl((h + offset) % 360, vary(s), Math.min(1, l + 0.12)).hex());
      }
      return colors.slice(0, count);
    }
    default:
      return Array.from({ length: count }, () => generateRandomColor());
  }
}

// --- Shades & Tints ---
export function generateShades(hex: string, count: number = 10): string[] {
  return chroma.scale([hex, '#000000']).mode('lab').colors(count);
}

export function generateTints(hex: string, count: number = 10): string[] {
  return chroma.scale([hex, '#ffffff']).mode('lab').colors(count);
}

// --- WCAG Contrast ---
export function getContrastRatio(fg: string, bg: string): number {
  return chroma.contrast(fg, bg);
}

export interface ContrastResult {
  ratio: number;
  aa: boolean;
  aaa: boolean;
  aaLarge: boolean;
  aaaLarge: boolean;
}

export function checkContrast(fg: string, bg: string): ContrastResult {
  const ratio = getContrastRatio(fg, bg);
  return {
    ratio: Math.round(ratio * 100) / 100,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5,
  };
}

export function suggestBetterContrast(fg: string, bg: string, targetRatio: number = 4.5): string {
  let c = chroma(fg);
  const bgLum = chroma(bg).luminance();
  for (let i = 0; i < 50; i++) {
    if (chroma.contrast(c, bg) >= targetRatio) return c.hex();
    if (bgLum > 0.5) {
      c = c.darken(0.15);
    } else {
      c = c.brighten(0.15);
    }
  }
  return c.hex();
}

// --- Color Blindness Simulation ---
export type ColorBlindnessType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

const cbMatrices: Record<ColorBlindnessType, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

export function simulateColorBlindness(hex: string, type: ColorBlindnessType): string {
  const [r, g, b] = chroma(hex).rgb();
  const m = cbMatrices[type];
  const nr = Math.round(m[0][0] * r + m[0][1] * g + m[0][2] * b);
  const ng = Math.round(m[1][0] * r + m[1][1] * g + m[1][2] * b);
  const nb = Math.round(m[2][0] * r + m[2][1] * g + m[2][2] * b);
  return chroma(
    Math.min(255, Math.max(0, nr)),
    Math.min(255, Math.max(0, ng)),
    Math.min(255, Math.max(0, nb))
  ).hex();
}

// --- Named Colors ---
const NAMED_COLORS: Record<string, string> = {
  'Red': '#FF0000', 'Crimson': '#DC143C', 'Fire Brick': '#B22222', 'Dark Red': '#8B0000',
  'Tomato': '#FF6347', 'Coral': '#FF7F50', 'Indian Red': '#CD5C5C', 'Light Coral': '#F08080',
  'Salmon': '#FA8072', 'Light Salmon': '#FFA07A', 'Orange Red': '#FF4500', 'Dark Orange': '#FF8C00',
  'Orange': '#FFA500', 'Gold': '#FFD700', 'Yellow': '#FFFF00', 'Light Yellow': '#FFFFE0',
  'Lemon Chiffon': '#FFFACD', 'Peach Puff': '#FFDAB9', 'Moccasin': '#FFE4B5', 'Papaya Whip': '#FFEFD5',
  'Lavender': '#E6E6FA', 'Thistle': '#D8BFD8', 'Plum': '#DDA0DD', 'Violet': '#EE82EE',
  'Orchid': '#DA70D6', 'Fuchsia': '#FF00FF', 'Magenta': '#FF00FF', 'Medium Orchid': '#BA55D3',
  'Purple': '#800080', 'Indigo': '#4B0082', 'Slate Blue': '#6A5ACD', 'Dark Slate Blue': '#483D8B',
  'Medium Slate Blue': '#7B68EE', 'Green': '#008000', 'Lime': '#00FF00', 'Lime Green': '#32CD32',
  'Light Green': '#90EE90', 'Pale Green': '#98FB98', 'Spring Green': '#00FF7F',
  'Medium Spring Green': '#00FA9A', 'Dark Green': '#006400', 'Sea Green': '#2E8B57',
  'Forest Green': '#228B22', 'Olive': '#808000', 'Dark Olive Green': '#556B2F',
  'Teal': '#008080', 'Cyan': '#00FFFF', 'Aqua': '#00FFFF', 'Light Cyan': '#E0FFFF',
  'Dark Cyan': '#008B8B', 'Turquoise': '#40E0D0', 'Medium Turquoise': '#48D1CC',
  'Dark Turquoise': '#00CED1', 'Cadet Blue': '#5F9EA0', 'Steel Blue': '#4682B4',
  'Light Steel Blue': '#B0C4DE', 'Blue': '#0000FF', 'Medium Blue': '#0000CD', 'Dark Blue': '#00008B',
  'Navy': '#000080', 'Midnight Blue': '#191970', 'Royal Blue': '#4169E1', 'Cornflower Blue': '#6495ED',
  'Dodger Blue': '#1E90FF', 'Deep Sky Blue': '#00BFFF', 'Sky Blue': '#87CEEB', 'Light Sky Blue': '#87CEFA',
  'Light Blue': '#ADD8E6', 'Powder Blue': '#B0E0E6', 'Alice Blue': '#F0F8FF',
  'Snow': '#FFFAFA', 'Honeydew': '#F0FFF0', 'Mint Cream': '#F5FFFA', 'Azure': '#F0FFFF',
  'Ghost White': '#F8F8FF', 'White Smoke': '#F5F5F5', 'Seashell': '#FFF5EE',
  'Beige': '#F5F5DC', 'Old Lace': '#FDF5E6', 'Floral White': '#FFFAF0',
  'Ivory': '#FFFFF0', 'Antique White': '#FAEBD7', 'Linen': '#FAF0E6', 'Wheat': '#F5DEB3',
  'Tan': '#D2B48C', 'Khaki': '#F0E68C', 'Dark Khaki': '#BDB76B',
  'Sandy Brown': '#F4A460', 'Peru': '#CD853F', 'Chocolate': '#D2691E', 'Saddle Brown': '#8B4513',
  'Sienna': '#A0522D', 'Brown': '#A52A2A', 'Maroon': '#800000',
  'White': '#FFFFFF', 'Silver': '#C0C0C0', 'Gray': '#808080', 'Black': '#000000',
  'Rose': '#FF007F', 'Ruby': '#E0115F', 'Burgundy': '#800020',
  'Wine': '#722F37', 'Raspberry': '#E30B5C', 'Hot Pink': '#FF69B4',
  'Pink': '#FFC0CB', 'Light Pink': '#FFB6C1', 'Deep Pink': '#FF1493',
};

export function getNearestColorName(hex: string): string {
  let nearestName = 'Unknown';
  let minDist = Infinity;
  for (const [name, namedHex] of Object.entries(NAMED_COLORS)) {
    const dist = chroma.deltaE(hex, namedHex);
    if (dist < minDist) {
      minDist = dist;
      nearestName = name;
    }
  }
  return nearestName;
}

// --- Image Color Extraction (Median Cut Quantization) ---
export function extractColorsFromImage(imageData: ImageData, numColors: number = 8): { color: string; percentage: number }[] {
  const pixels: number[][] = [];
  for (let i = 0; i < imageData.data.length; i += 4) {
    const r = imageData.data[i];
    const g = imageData.data[i + 1];
    const b = imageData.data[i + 2];
    const a = imageData.data[i + 3];
    if (a > 128) {
      pixels.push([r, g, b]);
    }
  }

  const buckets = medianCut(pixels, numColors);
  const totalPixels = pixels.length;

  return buckets
    .map((bucket) => {
      const avg = bucket.reduce(
        (acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]],
        [0, 0, 0]
      );
      const color = chroma(
        Math.round(avg[0] / bucket.length),
        Math.round(avg[1] / bucket.length),
        Math.round(avg[2] / bucket.length)
      ).hex();
      return { color, percentage: Math.round((bucket.length / totalPixels) * 1000) / 10 };
    })
    .sort((a, b) => b.percentage - a.percentage);
}

function medianCut(pixels: number[][], depth: number): number[][][] {
  if (depth <= 1 || pixels.length === 0) return [pixels];

  let maxRange = 0;
  let maxChannel = 0;
  for (let ch = 0; ch < 3; ch++) {
    const values = pixels.map((p) => p[ch]);
    const range = Math.max(...values) - Math.min(...values);
    if (range > maxRange) {
      maxRange = range;
      maxChannel = ch;
    }
  }

  pixels.sort((a, b) => a[maxChannel] - b[maxChannel]);
  const mid = Math.floor(pixels.length / 2);
  return [
    ...medianCut(pixels.slice(0, mid), depth - 1),
    ...medianCut(pixels.slice(mid), depth - 1),
  ];
}

// --- Trending Palettes ---
export interface TrendingPalette {
  name: string;
  colors: string[];
  tags: string[];
}

export const TRENDING_PALETTES: TrendingPalette[] = [
  { name: 'Sunset Vibes', colors: ['#FF6B6B', '#FFA07A', '#FFD700', '#FF8C00', '#FF4500'], tags: ['warm', 'sunset'] },
  { name: 'Ocean Breeze', colors: ['#0077B6', '#00B4D8', '#90E0EF', '#CAF0F8', '#023E8A'], tags: ['cool', 'ocean'] },
  { name: 'Forest Canopy', colors: ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#95D5B2'], tags: ['nature', 'green'] },
  { name: 'Berry Bliss', colors: ['#7B2869', '#9D3C72', '#C85C8E', '#E8A0BF', '#F2CEE6'], tags: ['purple', 'pink'] },
  { name: 'Midnight Galaxy', colors: ['#0D1B2A', '#1B263B', '#415A77', '#778DA9', '#E0E1DD'], tags: ['dark', 'space'] },
  { name: 'Candy Pop', colors: ['#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF'], tags: ['vibrant', 'fun'] },
  { name: 'Earthy Tones', colors: ['#582F0E', '#7F4F24', '#936639', '#A68A64', '#B6AD90'], tags: ['earth', 'warm'] },
  { name: 'Pastel Dream', colors: ['#FFD6FF', '#E7C6FF', '#C8B6FF', '#B8C0FF', '#BBD0FF'], tags: ['pastel', 'soft'] },
  { name: 'Neon Nights', colors: ['#FF00FF', '#00FF00', '#00FFFF', '#FFFF00', '#FF0080'], tags: ['neon', 'bright'] },
  { name: 'Coffee Shop', colors: ['#3C1518', '#69140E', '#A44200', '#D58936', '#F2C078'], tags: ['brown', 'coffee'] },
  { name: 'Arctic Ice', colors: ['#CAF0F8', '#ADE8F4', '#90E0EF', '#48CAE4', '#0096C7'], tags: ['blue', 'ice'] },
  { name: 'Autumn Leaves', colors: ['#606C38', '#283618', '#FEFAE0', '#DDA15E', '#BC6C25'], tags: ['fall', 'autumn'] },
  { name: 'Lavender Fields', colors: ['#7161EF', '#9B72CF', '#C984D0', '#E8A8C8', '#FFDDD2'], tags: ['lavender', 'purple'] },
  { name: 'Retro Wave', colors: ['#2B2D42', '#8D99AE', '#EDF2F4', '#EF233C', '#D90429'], tags: ['retro', 'red'] },
  { name: 'Mint Chocolate', colors: ['#3D5A3E', '#6B8F71', '#A3C4A3', '#D5F5D5', '#4A2C2A'], tags: ['mint', 'chocolate'] },
  { name: 'Tokyo Neon', colors: ['#FF2E63', '#252A34', '#08D9D6', '#EAEAEA', '#FF9A00'], tags: ['cyberpunk', 'tokyo'] },
];

// --- Mood-Based Generation ---
interface MoodMapping {
  hueRange: [number, number];
  satRange: [number, number];
  lightRange: [number, number];
}

const MOOD_MAP: Record<string, MoodMapping> = {
  sunset: { hueRange: [0, 45], satRange: [0.6, 1], lightRange: [0.4, 0.7] },
  sunrise: { hueRange: [20, 60], satRange: [0.5, 0.9], lightRange: [0.5, 0.8] },
  ocean: { hueRange: [180, 220], satRange: [0.5, 0.9], lightRange: [0.3, 0.7] },
  forest: { hueRange: [100, 160], satRange: [0.3, 0.7], lightRange: [0.2, 0.6] },
  fire: { hueRange: [0, 30], satRange: [0.8, 1], lightRange: [0.4, 0.65] },
  ice: { hueRange: [190, 220], satRange: [0.3, 0.6], lightRange: [0.7, 0.95] },
  night: { hueRange: [220, 280], satRange: [0.3, 0.6], lightRange: [0.1, 0.35] },
  spring: { hueRange: [80, 160], satRange: [0.4, 0.8], lightRange: [0.5, 0.8] },
  autumn: { hueRange: [15, 50], satRange: [0.5, 0.8], lightRange: [0.3, 0.6] },
  winter: { hueRange: [200, 240], satRange: [0.15, 0.4], lightRange: [0.6, 0.85] },
  romantic: { hueRange: [320, 360], satRange: [0.4, 0.7], lightRange: [0.5, 0.8] },
  calm: { hueRange: [170, 220], satRange: [0.2, 0.5], lightRange: [0.6, 0.85] },
  energy: { hueRange: [40, 70], satRange: [0.8, 1], lightRange: [0.5, 0.7] },
  luxury: { hueRange: [40, 55], satRange: [0.5, 0.9], lightRange: [0.2, 0.5] },
  pastel: { hueRange: [0, 360], satRange: [0.3, 0.5], lightRange: [0.75, 0.9] },
  neon: { hueRange: [0, 360], satRange: [0.9, 1], lightRange: [0.5, 0.65] },
  earthy: { hueRange: [20, 45], satRange: [0.3, 0.6], lightRange: [0.25, 0.55] },
  cyberpunk: { hueRange: [280, 340], satRange: [0.8, 1], lightRange: [0.4, 0.65] },
  vintage: { hueRange: [30, 60], satRange: [0.2, 0.45], lightRange: [0.5, 0.75] },
  tropical: { hueRange: [120, 200], satRange: [0.6, 1], lightRange: [0.4, 0.7] },
  minimal: { hueRange: [0, 360], satRange: [0.02, 0.1], lightRange: [0.3, 0.9] },
  cozy: { hueRange: [15, 40], satRange: [0.4, 0.7], lightRange: [0.4, 0.7] },
  elegant: { hueRange: [260, 300], satRange: [0.2, 0.5], lightRange: [0.2, 0.6] },
  playful: { hueRange: [0, 360], satRange: [0.7, 1], lightRange: [0.55, 0.75] },
  moody: { hueRange: [240, 300], satRange: [0.3, 0.6], lightRange: [0.15, 0.4] },
  natural: { hueRange: [60, 140], satRange: [0.3, 0.6], lightRange: [0.35, 0.65] },
  space: { hueRange: [240, 290], satRange: [0.4, 0.8], lightRange: [0.1, 0.4] },
  candy: { hueRange: [300, 360], satRange: [0.6, 0.9], lightRange: [0.6, 0.85] },
  coffee: { hueRange: [20, 35], satRange: [0.4, 0.7], lightRange: [0.15, 0.5] },
  beach: { hueRange: [35, 200], satRange: [0.4, 0.8], lightRange: [0.5, 0.8] },
};

export const MOOD_KEYWORDS = Object.keys(MOOD_MAP);

export function generateFromMood(mood: string, count: number = 5): string[] {
  const key = mood.toLowerCase().trim();
  const mapping = MOOD_MAP[key];
  if (!mapping) {
    const baseHue = Math.random() * 360;
    return Array.from({ length: count }, (_, i) =>
      chroma.hsl((baseHue + i * 40) % 360, 0.5 + Math.random() * 0.4, 0.3 + Math.random() * 0.5).hex()
    );
  }
  const { hueRange, satRange, lightRange } = mapping;
  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const h = hueRange[0] + t * (hueRange[1] - hueRange[0]) + (Math.random() - 0.5) * 20;
    const s = satRange[0] + Math.random() * (satRange[1] - satRange[0]);
    const l = lightRange[0] + t * (lightRange[1] - lightRange[0]) * 0.5 + Math.random() * 0.15;
    colors.push(chroma.hsl(((h % 360) + 360) % 360, Math.min(1, Math.max(0, s)), Math.min(1, Math.max(0, l))).hex());
  }
  return colors;
}

// --- Harmony Scoring ---
export interface HarmonyScore {
  overall: number; // 0-100
  hueDistribution: number;
  saturationCoherence: number;
  lightnessBalance: number;
  temperatureBalance: number;
  label: string;
}

export function scoreHarmony(hexColors: string[]): HarmonyScore {
  if (hexColors.length < 2) return { overall: 50, hueDistribution: 50, saturationCoherence: 50, lightnessBalance: 50, temperatureBalance: 50, label: 'Neutral' };

  const hslValues = hexColors.map(c => chroma(c).hsl());
  const hues = hslValues.map(h => h[0] || 0);
  const sats = hslValues.map(h => h[1] || 0);
  const lights = hslValues.map(h => h[2] || 0);

  // Hue distribution — check if hues follow known patterns
  const hueDiffs: number[] = [];
  for (let i = 1; i < hues.length; i++) {
    let diff = Math.abs(hues[i] - hues[i - 1]);
    if (diff > 180) diff = 360 - diff;
    hueDiffs.push(diff);
  }
  const avgHueDiff = hueDiffs.reduce((a, b) => a + b, 0) / hueDiffs.length;
  const hueVariance = hueDiffs.reduce((a, b) => a + Math.pow(b - avgHueDiff, 2), 0) / hueDiffs.length;
  const hueDistribution = Math.max(0, 100 - Math.sqrt(hueVariance) * 0.5);

  // Saturation coherence
  const avgSat = sats.reduce((a, b) => a + b, 0) / sats.length;
  const satVariance = sats.reduce((a, b) => a + Math.pow(b - avgSat, 2), 0) / sats.length;
  const saturationCoherence = Math.max(0, 100 - satVariance * 300);

  // Lightness balance — should have good range
  const lightRange = Math.max(...lights) - Math.min(...lights);
  const lightnessBalance = Math.min(100, lightRange * 200);

  // Temperature — warm/cool balance
  const warmCount = hues.filter(h => (h >= 0 && h < 60) || h > 300).length;
  const coolCount = hues.filter(h => h >= 150 && h < 300).length;
  const tempRatio = Math.min(warmCount, coolCount) / Math.max(warmCount, coolCount, 1);
  const temperatureBalance = 50 + tempRatio * 50;

  const overall = Math.round(
    hueDistribution * 0.3 + saturationCoherence * 0.25 + lightnessBalance * 0.25 + temperatureBalance * 0.2
  );

  let label = 'Poor';
  if (overall >= 85) label = 'Excellent';
  else if (overall >= 70) label = 'Very Good';
  else if (overall >= 55) label = 'Good';
  else if (overall >= 40) label = 'Fair';

  return {
    overall,
    hueDistribution: Math.round(hueDistribution),
    saturationCoherence: Math.round(saturationCoherence),
    lightnessBalance: Math.round(lightnessBalance),
    temperatureBalance: Math.round(temperatureBalance),
    label,
  };
}

// --- Palette Interpolation ---
export function interpolatePalettes(palette1: string[], palette2: string[], t: number): string[] {
  const maxLen = Math.max(palette1.length, palette2.length);
  const result: string[] = [];
  for (let i = 0; i < maxLen; i++) {
    const c1 = palette1[i % palette1.length];
    const c2 = palette2[i % palette2.length];
    result.push(chroma.mix(c1, c2, t, 'lab').hex());
  }
  return result;
}

// --- Contrast Auto-Fix ---
export function autoFixContrast(hexColors: string[], targetRatio: number = 4.5): string[] {
  if (hexColors.length < 2) return hexColors;
  const fixed = [...hexColors];
  const sortedByLum = fixed.map((c, i) => ({ c, i, lum: chroma(c).luminance() })).sort((a, b) => a.lum - b.lum);

  // Ensure darkest and lightest have enough contrast
  const darkest = sortedByLum[0];
  const lightest = sortedByLum[sortedByLum.length - 1];

  if (chroma.contrast(darkest.c, lightest.c) < targetRatio) {
    fixed[darkest.i] = chroma(darkest.c).darken(1.5).hex();
    fixed[lightest.i] = chroma(lightest.c).brighten(1).hex();
  }

  // Ensure each adjacent pair has some differentiation
  for (let i = 0; i < sortedByLum.length - 1; i++) {
    const a = fixed[sortedByLum[i].i];
    const b = fixed[sortedByLum[i + 1].i];
    if (chroma.deltaE(a, b) < 10) {
      fixed[sortedByLum[i + 1].i] = chroma(b).set('hsl.l', `+${0.1}`).hex();
    }
  }

  return fixed;
}

// --- Color Statistics ---
export interface ColorStats {
  hues: { value: number; label: string }[];
  saturations: number[];
  lightnesses: number[];
  avgHue: number;
  avgSaturation: number;
  avgLightness: number;
  temperature: 'warm' | 'cool' | 'neutral';
  dominantHueFamily: string;
}

function getHueFamily(h: number): string {
  if (h < 15 || h >= 345) return 'Red';
  if (h < 45) return 'Orange';
  if (h < 75) return 'Yellow';
  if (h < 150) return 'Green';
  if (h < 195) return 'Cyan';
  if (h < 255) return 'Blue';
  if (h < 285) return 'Purple';
  if (h < 345) return 'Pink';
  return 'Red';
}

export function getColorStats(hexColors: string[]): ColorStats {
  const hslValues = hexColors.map(c => chroma(c).hsl());
  const hues = hslValues.map(h => ({ value: h[0] || 0, label: getHueFamily(h[0] || 0) }));
  const saturations = hslValues.map(h => Math.round((h[1] || 0) * 100));
  const lightnesses = hslValues.map(h => Math.round((h[2] || 0) * 100));

  const avgHue = Math.round(hues.reduce((a, b) => a + b.value, 0) / hues.length);
  const avgSaturation = Math.round(saturations.reduce((a, b) => a + b, 0) / saturations.length);
  const avgLightness = Math.round(lightnesses.reduce((a, b) => a + b, 0) / lightnesses.length);

  const warmHues = hues.filter(h => (h.value < 60 || h.value > 300)).length;
  const temperature: 'warm' | 'cool' | 'neutral' = warmHues > hexColors.length / 2 ? 'warm' : warmHues < hexColors.length / 2 ? 'cool' : 'neutral';

  const familyCounts: Record<string, number> = {};
  hues.forEach(h => { familyCounts[h.label] = (familyCounts[h.label] || 0) + 1; });
  const dominantHueFamily = Object.entries(familyCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';

  return { hues, saturations, lightnesses, avgHue, avgSaturation, avgLightness, temperature, dominantHueFamily };
}

// --- SVG Pattern Generation ---
export type PatternType = 'stripes' | 'dots' | 'chevron' | 'waves' | 'grid' | 'diamonds';

export function generatePattern(colors: string[], type: PatternType, size: number = 40): string {
  const c1 = colors[0] || '#000';
  const c2 = colors[1] || '#fff';
  const c3 = colors[2] || colors[0] || '#888';

  switch (type) {
    case 'stripes':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/><rect x="0" y="0" width="${size / 2}" height="${size}" fill="${c2}" opacity="0.5"/></svg>`;
    case 'dots':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/><circle cx="${size / 2}" cy="${size / 2}" r="${size / 5}" fill="${c2}"/><circle cx="0" cy="0" r="${size / 8}" fill="${c3}"/><circle cx="${size}" cy="${size}" r="${size / 8}" fill="${c3}"/></svg>`;
    case 'chevron':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/><path d="M0 ${size / 2} L${size / 2} 0 L${size} ${size / 2} L${size / 2} ${size} Z" fill="${c2}" opacity="0.4"/></svg>`;
    case 'waves':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/><path d="M0 ${size * 0.6} Q${size * 0.25} ${size * 0.3} ${size * 0.5} ${size * 0.6} Q${size * 0.75} ${size * 0.9} ${size} ${size * 0.6}" fill="none" stroke="${c2}" stroke-width="3" opacity="0.6"/><path d="M0 ${size * 0.35} Q${size * 0.25} ${size * 0.1} ${size * 0.5} ${size * 0.35} Q${size * 0.75} ${size * 0.6} ${size} ${size * 0.35}" fill="none" stroke="${c3}" stroke-width="2" opacity="0.4"/></svg>`;
    case 'grid':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/><line x1="0" y1="${size / 2}" x2="${size}" y2="${size / 2}" stroke="${c2}" stroke-width="1" opacity="0.3"/><line x1="${size / 2}" y1="0" x2="${size / 2}" y2="${size}" stroke="${c2}" stroke-width="1" opacity="0.3"/></svg>`;
    case 'diamonds':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/><path d="M${size / 2} 0 L${size} ${size / 2} L${size / 2} ${size} L0 ${size / 2} Z" fill="${c2}" opacity="0.3"/></svg>`;
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${c1}"/></svg>`;
  }
}

// --- Design Token Formats ---
export function generateDesignTokens(colors: string[]): string {
  const tokens: Record<string, Record<string, { value: string; type: string }>> = {
    color: {}
  };
  colors.forEach((c, i) => {
    const name = getNearestColorName(c).toLowerCase().replace(/\s+/g, '-');
    tokens.color[`${name}-${i + 1}`] = { value: c, type: 'color' };
  });
  return JSON.stringify(tokens, null, 2);
}

export function generateCSSInJS(colors: string[]): string {
  const lines = ['export const palette = {'];
  colors.forEach((c, i) => {
    const name = getNearestColorName(c).toLowerCase().replace(/\s+/g, '_');
    lines.push(`  ${name}_${i + 1}: '${c}',`);
  });
  lines.push('} as const;');
  lines.push('');
  lines.push('export type PaletteKey = keyof typeof palette;');
  return lines.join('\n');
}

export function generateASEBuffer(colors: string[]): ArrayBuffer {
  // Simplified ASE (Adobe Swatch Exchange) binary format
  const encoder = new TextEncoder();
  const entries: Uint8Array[] = [];
  
  colors.forEach((hex) => {
    const name = getNearestColorName(hex);
    const [r, g, b] = chroma(hex).rgb().map(v => v / 255);
    const nameBytes = encoder.encode(name);
    
    // Entry: type(2) + blockLen(4) + nameLen(2) + name + colorModel(4) + rgb(12) + type(2)
    const blockLen = 2 + nameBytes.length * 2 + 2 + 4 + 12 + 2;
    const entry = new ArrayBuffer(6 + blockLen);
    const dv = new DataView(entry);
    let offset = 0;
    
    dv.setUint16(offset, 0x0001); offset += 2; // color entry
    dv.setUint32(offset, blockLen); offset += 4;
    dv.setUint16(offset, nameBytes.length + 1); offset += 2;
    for (let i = 0; i < nameBytes.length; i++) {
      dv.setUint16(offset, nameBytes[i]); offset += 2;
    }
    dv.setUint16(offset, 0); offset += 2; // null terminator
    
    // RGB color model
    dv.setUint8(offset, 0x52); offset += 1; // R
    dv.setUint8(offset, 0x47); offset += 1; // G
    dv.setUint8(offset, 0x42); offset += 1; // B
    dv.setUint8(offset, 0x20); offset += 1; // space
    
    // Float values
    const floatView = new Float32Array([r, g, b]);
    const floatBytes = new Uint8Array(floatView.buffer);
    for (let i = 0; i < 12; i++) {
      dv.setUint8(offset, floatBytes[i]); offset += 1;
    }
    dv.setUint16(offset, 0); // global
    
    entries.push(new Uint8Array(entry));
  });

  // Header: ASEF(4) + version(4) + numBlocks(4) + entries
  const totalSize = 12 + entries.reduce((a, e) => a + e.length, 0);
  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  
  // ASEF signature
  view.setUint8(0, 0x41); // A
  view.setUint8(1, 0x53); // S
  view.setUint8(2, 0x45); // E
  view.setUint8(3, 0x46); // F
  view.setUint32(4, 0x00010000); // version 1.0
  view.setUint32(8, colors.length); // num blocks
  
  let pos = 12;
  entries.forEach(entry => {
    new Uint8Array(buffer, pos, entry.length).set(entry);
    pos += entry.length;
  });
  
  return buffer;
}

// --- Semantic Roles ---
export type SemanticRole = 'primary' | 'secondary' | 'accent' | 'background' | 'text' | 'success' | 'warning' | 'error';

export const SEMANTIC_ROLES: { role: SemanticRole; label: string; description: string }[] = [
  { role: 'primary', label: 'Primary', description: 'Main brand/action color' },
  { role: 'secondary', label: 'Secondary', description: 'Supporting UI color' },
  { role: 'accent', label: 'Accent', description: 'Highlights and emphasis' },
  { role: 'background', label: 'Background', description: 'Page/card background' },
  { role: 'text', label: 'Text', description: 'Body text color' },
  { role: 'success', label: 'Success', description: 'Positive states' },
  { role: 'warning', label: 'Warning', description: 'Caution states' },
  { role: 'error', label: 'Error', description: 'Error/destructive states' },
];

export function autoAssignRoles(hexColors: string[]): Record<SemanticRole, string> {
  const sorted = hexColors.map(c => ({ hex: c, lum: chroma(c).luminance(), sat: chroma(c).get('hsl.s') || 0, hue: chroma(c).get('hsl.h') || 0 }));
  sorted.sort((a, b) => b.sat - a.sat);
  
  const darkest = [...sorted].sort((a, b) => a.lum - b.lum)[0];
  const lightest = [...sorted].sort((a, b) => b.lum - a.lum)[0];
  
  return {
    primary: sorted[0]?.hex || '#6366f1',
    secondary: sorted[1]?.hex || '#8b5cf6',
    accent: sorted[2]?.hex || '#ec4899',
    background: lightest?.hex || '#ffffff',
    text: darkest?.hex || '#1a1a2e',
    success: chroma.hsl(145, 0.7, 0.4).hex(),
    warning: chroma.hsl(40, 0.9, 0.55).hex(),
    error: chroma.hsl(0, 0.75, 0.5).hex(),
  };
}
