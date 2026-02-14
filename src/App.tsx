import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { PaletteProvider, usePalette } from './contexts/PaletteContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Header from './components/Header';
import PaletteGenerator from './components/PaletteGenerator';
import { ToastContainer, useToast } from './components/Toast';

// Lazy-load heavier components for code splitting
const ImageExtractor = lazy(() => import('./components/ImageExtractor'));
const AccessibilityChecker = lazy(() => import('./components/AccessibilityChecker'));
const ExportPanel = lazy(() => import('./components/ExportPanel'));
const SavedPalettes = lazy(() => import('./components/SavedPalettes'));
const GradientGenerator = lazy(() => import('./components/GradientGenerator'));
const ColorBlindnessSimulator = lazy(() => import('./components/ColorBlindnessSimulator'));
const TrendingPalettes = lazy(() => import('./components/TrendingPalettes'));
const MoodGenerator = lazy(() => import('./components/MoodGenerator'));
const WebsitePreview = lazy(() => import('./components/WebsitePreview'));
const SemanticRoles = lazy(() => import('./components/SemanticRoles'));
const HarmonyScore = lazy(() => import('./components/HarmonyScore'));
const ColorWheel = lazy(() => import('./components/ColorWheel'));
const PatternGenerator = lazy(() => import('./components/PatternGenerator'));
const PaletteInterpolation = lazy(() => import('./components/PaletteInterpolation'));
const PaletteComparison = lazy(() => import('./components/PaletteComparison'));
const AnimationPreview = lazy(() => import('./components/AnimationPreview'));

function TabSkeleton() {
  return (
    <div className="glass-card mx-4 p-8 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs opacity-50">Loading...</p>
      </div>
    </div>
  );
}

function AppInner() {
  const [activeTab, setActiveTab] = useState('generator');
  const { generatePalette, undo, redo } = usePalette();
  const { toasts, copyToClipboard } = useToast();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      // Spacebar — generate palette
      if (e.code === 'Space') {
        e.preventDefault();
        generatePalette();
      }
      // Ctrl+Z — undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      // Ctrl+Shift+Z or Ctrl+Y — redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generatePalette, undo, redo]);

  const handleCopy = useCallback((text: string) => {
    copyToClipboard(text);
  }, [copyToClipboard]);

  return (
    <>
      <div className="animated-bg" aria-hidden="true" />
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 pb-8" role="main">
        {/* PaletteGenerator is the default — kept eager for fast initial load */}
        {activeTab === 'generator' && <PaletteGenerator onCopy={handleCopy} />}

        <Suspense fallback={<TabSkeleton />}>
          {activeTab === 'mood' && <MoodGenerator />}
          {activeTab === 'extractor' && <ImageExtractor onCopy={handleCopy} />}
          {activeTab === 'harmony' && <HarmonyScore />}
          {activeTab === 'wheel' && <ColorWheel />}
          {activeTab === 'accessibility' && <AccessibilityChecker />}
          {activeTab === 'blindness' && <ColorBlindnessSimulator onCopy={handleCopy} />}
          {activeTab === 'roles' && <SemanticRoles onCopy={handleCopy} />}
          {activeTab === 'preview' && <WebsitePreview />}
          {activeTab === 'gradient' && <GradientGenerator onCopy={handleCopy} />}
          {activeTab === 'patterns' && <PatternGenerator onCopy={handleCopy} />}
          {activeTab === 'interpolation' && <PaletteInterpolation />}
          {activeTab === 'comparison' && <PaletteComparison />}
          {activeTab === 'animation' && <AnimationPreview onCopy={handleCopy} />}
          {activeTab === 'export' && <ExportPanel onCopy={handleCopy} />}
          {activeTab === 'saved' && <SavedPalettes onCopy={handleCopy} />}
          {activeTab === 'trending' && <TrendingPalettes />}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="glass-card mx-4 mb-4 px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-sm opacity-60">
            Color Palette Generator • Built by <a href="https://github.com/AsifMinar" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-violet-400 transition-colors">Asif Minar</a>
          </p>
          <div className="flex items-center gap-3 text-xs opacity-40">
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">Space</kbd> Generate</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">Ctrl+Z</kbd> Undo</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">Ctrl+Y</kbd> Redo</span>
          </div>
        </div>
      </footer>

      <ToastContainer toasts={toasts} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PaletteProvider>
        <AppInner />
      </PaletteProvider>
    </ThemeProvider>
  );
}
