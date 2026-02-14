import { useState, useCallback, useEffect } from 'react';
import { CheckCircle, Copy } from 'lucide-react';

interface ToastData {
  id: number;
  message: string;
}

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const showToast = useCallback((message: string) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2000);
  }, []);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied: ${text}`);
    } catch {
      showToast('Copy failed');
    }
  }, [showToast]);

  return { toasts, showToast, copyToClipboard };
}

export function ToastContainer({ toasts }: { toasts: ToastData[] }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className="glass-card px-5 py-3 flex items-center gap-3 text-sm font-medium animate-slide-up pointer-events-auto shadow-xl"
        >
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export function CopyButton({ text, label, onCopy }: { text: string; label?: string; onCopy: (text: string) => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono glass-subtle hover:bg-white/15 transition-all duration-200 cursor-pointer group"
      aria-label={`Copy ${label || text}`}
      title={`Click to copy: ${text}`}
    >
      <span className="truncate max-w-[160px]">{label || text}</span>
      {copied ? (
        <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
      ) : (
        <Copy className="w-3 h-3 opacity-40 group-hover:opacity-100 transition-opacity shrink-0" />
      )}
    </button>
  );
}
