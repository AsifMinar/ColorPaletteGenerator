import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode, type Dispatch, type SetStateAction } from 'react';
import { generateRandomColor, generateScheme, type SchemeType } from '../utils/colorUtils';

export interface PaletteColor {
  hex: string;
  locked: boolean;
}

export interface SavedPalette {
  id: string;
  name: string;
  colors: string[];
  createdAt: number;
}

interface PaletteContextType {
  colors: PaletteColor[];
  setColors: Dispatch<SetStateAction<PaletteColor[]>>;
  schemeType: SchemeType;
  setSchemeType: (type: SchemeType) => void;
  generatePalette: () => void;
  toggleLock: (index: number) => void;
  updateColor: (index: number, hex: string) => void;
  history: string[][];
  savedPalettes: SavedPalette[];
  savePalette: (name: string) => void;
  deletePalette: (id: string) => void;
  loadPalette: (colors: string[]) => void;
  colorCount: number;
  setColorCount: (count: number) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const PaletteContext = createContext<PaletteContextType | null>(null);

export function usePalette() {
  const ctx = useContext(PaletteContext);
  if (!ctx) throw new Error('usePalette must be used within PaletteProvider');
  return ctx;
}

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [schemeType, setSchemeType] = useState<SchemeType>('analogous');
  const [colorCount, setColorCount] = useState(5);
  const [history, setHistory] = useState<string[][]>([]);
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(() => {
    try {
      const stored = localStorage.getItem('cpg_saved_palettes');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  // Undo/Redo state
  const undoStack = useRef<PaletteColor[][]>([]);
  const redoStack = useRef<PaletteColor[][]>([]);

  const pushUndo = useCallback((snapshot: PaletteColor[]) => {
    undoStack.current = [...undoStack.current.slice(-29), snapshot];
    redoStack.current = [];
  }, []);

  // Parse URL params on mount
  const getInitialColors = (): PaletteColor[] => {
    const params = new URLSearchParams(window.location.search);
    const urlColors = params.get('colors');
    if (urlColors) {
      const parsed = urlColors.split('-').map(c => '#' + c);
      if (parsed.length >= 2) {
        return parsed.map(hex => ({ hex, locked: false }));
      }
    }
    const base = generateRandomColor();
    return generateScheme(base, 'analogous', 5).map(hex => ({ hex, locked: false }));
  };

  const [colors, setColors] = useState<PaletteColor[]>(getInitialColors);
  const [, setForceUpdate] = useState(0);

  const generatePalette = useCallback(() => {
    setColors(prev => {
      pushUndo(prev);
      const lockedIndices = prev.filter(c => c.locked);
      const base = lockedIndices.length > 0
        ? lockedIndices[0].hex
        : generateRandomColor();

      const newScheme = generateScheme(base, schemeType, colorCount);

      const newColors = newScheme.map((hex, i) => {
        if (i < prev.length && prev[i].locked) {
          return prev[i];
        }
        return { hex, locked: false };
      });

      setHistory(h => {
        const newHistory = [newColors.map(c => c.hex), ...h].slice(0, 10);
        return newHistory;
      });

      return newColors;
    });
  }, [schemeType, colorCount, pushUndo]);

  const toggleLock = useCallback((index: number) => {
    setColors(prev =>
      prev.map((c, i) => (i === index ? { ...c, locked: !c.locked } : c))
    );
  }, []);

  const updateColor = useCallback((index: number, hex: string) => {
    setColors(prev => {
      pushUndo(prev);
      return prev.map((c, i) => (i === index ? { ...c, hex } : c));
    });
  }, [pushUndo]);

  const savePalette = useCallback((name: string) => {
    const newPalette: SavedPalette = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      colors: colors.map(c => c.hex),
      createdAt: Date.now(),
    };
    setSavedPalettes(prev => {
      const updated = [newPalette, ...prev];
      localStorage.setItem('cpg_saved_palettes', JSON.stringify(updated));
      return updated;
    });
  }, [colors]);

  const deletePalette = useCallback((id: string) => {
    setSavedPalettes(prev => {
      const updated = prev.filter(p => p.id !== id);
      localStorage.setItem('cpg_saved_palettes', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const loadPalette = useCallback((paletteColors: string[]) => {
    setColors(prev => {
      pushUndo(prev);
      return paletteColors.map(hex => ({ hex, locked: false }));
    });
  }, [pushUndo]);

  // Undo / Redo
  const undo = useCallback(() => {
    if (undoStack.current.length === 0) return;
    const previous = undoStack.current.pop()!;
    redoStack.current.push([...colors]);
    setColors(previous);
    setForceUpdate(n => n + 1);
  }, [colors]);

  const redo = useCallback(() => {
    if (redoStack.current.length === 0) return;
    const next = redoStack.current.pop()!;
    undoStack.current.push([...colors]);
    setColors(next);
    setForceUpdate(n => n + 1);
  }, [colors]);

  const canUndo = undoStack.current.length > 0;
  const canRedo = redoStack.current.length > 0;

  // Save to history on first load
  useEffect(() => {
    setHistory(h => {
      if (h.length === 0) {
        return [colors.map(c => c.hex)];
      }
      return h;
    });
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PaletteContext.Provider value={{
      colors, setColors, schemeType, setSchemeType, generatePalette,
      toggleLock, updateColor, history, savedPalettes, savePalette,
      deletePalette, loadPalette, colorCount, setColorCount,
      undo, redo, canUndo, canRedo,
    }}>
      {children}
    </PaletteContext.Provider>
  );
}
