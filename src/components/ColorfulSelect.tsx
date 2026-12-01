import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface ColorfulSelectOption {
  value: string;
  label: string;
  dotColor?: string;
}

interface ColorfulSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: ColorfulSelectOption[];
  accentColor?: 'blue' | 'violet' | 'teal' | 'emerald';
}

const OPTION_PALETTE = [
  '#2563EB', // Blue
  '#7C3AED', // Violet
  '#0D9488', // Teal
  '#DB2777', // Pink
  '#EA580C', // Orange
  '#059669', // Emerald
  '#4F46E5', // Indigo
  '#0284C7', // Sky
  '#D97706', // Amber
];

const ACCENT_RING: Record<string, string> = {
  blue: 'border-blue-400/60 dark:border-blue-400/45 focus-visible:ring-blue-500/40',
  violet: 'border-violet-400/60 dark:border-violet-400/45 focus-visible:ring-violet-500/40',
  teal: 'border-teal-400/60 dark:border-teal-400/45 focus-visible:ring-teal-500/40',
  emerald: 'border-emerald-400/60 dark:border-emerald-400/45 focus-visible:ring-emerald-500/40',
};

const ACCENT_CHEVRON: Record<string, string> = {
  blue: 'bg-blue-500/15 text-blue-700 dark:bg-blue-500/25 dark:text-blue-300',
  violet: 'bg-violet-500/15 text-violet-700 dark:bg-violet-500/25 dark:text-violet-300',
  teal: 'bg-teal-500/15 text-teal-700 dark:bg-teal-500/25 dark:text-teal-300',
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300',
};

export function ColorfulSelect({
  id,
  value,
  onChange,
  placeholder,
  options,
  accentColor = 'blue',
}: ColorfulSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;
  const selectedDot =
    selectedOption?.dotColor ||
    (selectedIndex >= 0
      ? OPTION_PALETTE[selectedIndex % OPTION_PALETTE.length]
      : undefined);

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-50' : 'z-10'}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[44px] pl-3.5 pr-2.5 py-2 rounded-xl border bg-white/75 dark:bg-[#111928]/80 backdrop-blur-md text-sm flex items-center justify-between gap-2 text-left transition-all focus:outline-none focus-visible:ring-2 cursor-pointer ${ACCENT_RING[accentColor]}`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {selectedDot && (
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selectedDot }}
              aria-hidden="true"
            />
          )}
          <span
            className={`truncate ${
              selectedOption
                ? 'font-medium text-slate-900 dark:text-white'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform ${
            ACCENT_CHEVRON[accentColor]
          } ${open ? 'rotate-180' : ''}`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute z-40 mt-1.5 w-full max-h-64 overflow-y-auto rounded-xl p-1.5 bg-white/95 dark:bg-[#0D1424]/95 backdrop-blur-xl border border-blue-200/80 dark:border-blue-400/30 shadow-xl space-y-1"
          >
            <li role="option" aria-selected={value === ''}>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-xs text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  value === ''
                    ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-white/10'
                }`}
              >
                <span className="truncate">{placeholder}</span>
                {value === '' && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />}
              </button>
            </li>

            {options.map((opt, idx) => {
              const color = opt.dotColor || OPTION_PALETTE[idx % OPTION_PALETTE.length];
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-lg text-sm text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'text-white font-semibold shadow-sm'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-gradient-to-r hover:from-blue-500/12 hover:to-violet-500/12 dark:hover:from-blue-500/25 dark:hover:to-violet-500/25'
                    }`}
                    style={
                      isSelected
                        ? {
                            background: `linear-gradient(120deg, ${color}, #6366F1)`,
                          }
                        : undefined
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white/70 dark:ring-white/30"
                        style={{
                          backgroundColor: isSelected ? '#FFFFFF' : color,
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
