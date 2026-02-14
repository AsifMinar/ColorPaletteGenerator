import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface GlassSelectOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  options: GlassSelectOption[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
}

export default function GlassSelect({ options, value, onChange, id, className = '' }: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  const selectedLabel = options.find(o => o.value === value)?.label || value;

  // Compute dropdown position when opening
  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setPos({
      top: rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, 120),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePos();
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [open, updatePos]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        btnRef.current?.contains(e.target as Node) ||
        panelRef.current?.contains(e.target as Node)
      ) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        ref={btnRef}
        type="button"
        id={id}
        onClick={() => setOpen(!open)}
        className={`
          flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-xl cursor-pointer
          bg-white/8 backdrop-blur-xl border border-white/12
          hover:bg-white/12 hover:border-white/20
          transition-all duration-200
          ${open ? 'ring-2 ring-violet-500/40 border-violet-500/50' : ''}
        `}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 opacity-50 transition-transform duration-200 shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && createPortal(
        <div
          ref={panelRef}
          className={`
            fixed rounded-xl overflow-hidden
            backdrop-blur-2xl
            border shadow-2xl
            animate-slide-up
            max-h-60 overflow-y-auto
            ${isLight
              ? 'bg-[rgba(240,235,250,0.92)] border-black/10 shadow-black/15'
              : 'bg-[rgba(20,15,50,0.88)] border-white/15 shadow-black/40'
            }
          `}
          style={{
            top: pos.top,
            left: pos.left,
            minWidth: pos.width,
            zIndex: 9999,
          }}
          role="listbox"
        >
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={opt.value === value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`
                flex w-full px-3.5 py-2 text-sm text-left cursor-pointer transition-all duration-150
                ${opt.value === value
                  ? `bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 font-medium ${isLight ? 'text-gray-900' : 'text-white'}`
                  : `${isLight ? 'text-gray-700 hover:bg-black/5 hover:text-gray-900' : 'text-white/80 hover:bg-white/10 hover:text-white'}`
                }
              `}
            >
              {opt.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}
