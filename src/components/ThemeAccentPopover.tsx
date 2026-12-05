import React, { useState, useRef, useEffect } from 'react';
import {
  ThemePalette,
  applyThemeToDOM,
  loadSavedThemeConfig,
} from '../lib/themeEngine';

interface EmojiTheme {
  emoji: string;
  palette: ThemePalette;
}

const EMOJI_THEMES: EmojiTheme[] = [
  {
    emoji: '☀️',
    palette: {
      id: 'emoji-sun',
      label: 'Sun Gold',
      category: 'warm',
      primary: '#f59e0b',
      secondary: '#fbbf24',
      glow: 'rgba(245, 158, 11, 0.35)',
      ambient: 'rgba(245, 158, 11, 0.16)',
      description: 'Warm solar amber',
    },
  },
  {
    emoji: '🍊',
    palette: {
      id: 'emoji-tangerine',
      label: 'Tangerine',
      category: 'warm',
      primary: '#f97316',
      secondary: '#fb923c',
      glow: 'rgba(249, 115, 22, 0.35)',
      ambient: 'rgba(249, 115, 22, 0.16)',
      description: 'Warm peach tangerine',
    },
  },
  {
    emoji: '🌿',
    palette: {
      id: 'emoji-herb',
      label: 'Herb Green',
      category: 'cool',
      primary: '#84cc16',
      secondary: '#a3e635',
      glow: 'rgba(132, 204, 22, 0.35)',
      ambient: 'rgba(132, 204, 22, 0.15)',
      description: 'Fresh botanical green',
    },
  },
  {
    emoji: '🌸',
    palette: {
      id: 'emoji-sakura',
      label: 'Cherry Blossom',
      category: 'warm',
      primary: '#ec4899',
      secondary: '#f472b6',
      glow: 'rgba(236, 72, 153, 0.35)',
      ambient: 'rgba(236, 72, 153, 0.16)',
      description: 'Soft sakura pink',
    },
  },
  {
    emoji: '🥛',
    palette: {
      id: 'emoji-milk',
      label: 'Frost Azure',
      category: 'cool',
      primary: '#2563eb',
      secondary: '#60a5fa',
      glow: 'rgba(37, 99, 235, 0.35)',
      ambient: 'rgba(37, 99, 235, 0.15)',
      description: 'Crisp royal blue',
    },
  },
  {
    emoji: '🪻',
    palette: {
      id: 'emoji-hyacinth',
      label: 'Hyacinth Violet',
      category: 'neon',
      primary: '#8b5cf6',
      secondary: '#a78bfa',
      glow: 'rgba(139, 92, 246, 0.35)',
      ambient: 'rgba(139, 92, 246, 0.16)',
      description: 'Deep lavender violet',
    },
  },
  {
    emoji: '🍑',
    palette: {
      id: 'emoji-peach',
      label: 'Peach Coral',
      category: 'warm',
      primary: '#fb7185',
      secondary: '#fda4af',
      glow: 'rgba(251, 113, 133, 0.35)',
      ambient: 'rgba(251, 113, 133, 0.16)',
      description: 'Warm peach coral',
    },
  },
  {
    emoji: '🩵',
    palette: {
      id: 'emoji-sky',
      label: 'Sky Heart',
      category: 'cool',
      primary: '#0ea5e9',
      secondary: '#38bdf8',
      glow: 'rgba(14, 165, 233, 0.35)',
      ambient: 'rgba(14, 165, 233, 0.15)',
      description: 'Clear sky blue',
    },
  },
  {
    emoji: '🍋',
    palette: {
      id: 'emoji-lemon',
      label: 'Lemon Zest',
      category: 'warm',
      primary: '#eab308',
      secondary: '#fde047',
      glow: 'rgba(234, 179, 8, 0.35)',
      ambient: 'rgba(234, 179, 8, 0.15)',
      description: 'Bright citrus yellow',
    },
  },
  {
    emoji: '🍃',
    palette: {
      id: 'emoji-mint',
      label: 'Mint Breeze',
      category: 'cool',
      primary: '#10b981',
      secondary: '#34d399',
      glow: 'rgba(16, 185, 129, 0.35)',
      ambient: 'rgba(16, 185, 129, 0.15)',
      description: 'Refreshing mint',
    },
  },
  {
    emoji: '🪸',
    palette: {
      id: 'emoji-coral',
      label: 'Reef Coral',
      category: 'warm',
      primary: '#ef4444',
      secondary: '#f97316',
      glow: 'rgba(239, 68, 68, 0.35)',
      ambient: 'rgba(239, 68, 68, 0.16)',
      description: 'Bold reef coral',
    },
  },
  {
    emoji: '🧊',
    palette: {
      id: 'cyan',
      label: 'Cyber Ice',
      category: 'cool',
      primary: '#00f0ff',
      secondary: '#0ea5e9',
      glow: 'rgba(0, 240, 255, 0.4)',
      ambient: 'rgba(0, 240, 255, 0.16)',
      description: 'Crisp arctic cyan',
    },
  },
];

interface ThemeAccentPopoverProps {
  onPaletteChange: (palette: ThemePalette) => void;
  themeMode: 'dark' | 'light';
}

export default function ThemeAccentPopover({
  onPaletteChange,
  themeMode,
}: ThemeAccentPopoverProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(() => loadSavedThemeConfig().paletteId);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const activeTheme =
    EMOJI_THEMES.find((t) => t.palette.id === activeId) || EMOJI_THEMES[1];

  const handleSelect = (item: EmojiTheme) => {
    setActiveId(item.palette.id);
    const config = {
      ...loadSavedThemeConfig(),
      paletteId: item.palette.id,
      customHex: item.palette.primary,
    };
    applyThemeToDOM(config);
    onPaletteChange(item.palette);
    setOpen(false);
  };

  const isDark = themeMode === 'dark';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={`Theme: ${activeTheme.palette.label}`}
        className={`w-10 h-9 rounded-xl border transition flex items-center justify-center text-lg ${
          isDark
            ? 'bg-[#161B2A]/60 hover:bg-[#161B2A]'
            : 'bg-white hover:bg-slate-50 shadow-sm'
        }`}
        style={{
          borderColor: `${activeTheme.palette.primary}66`,
          backgroundColor: isDark ? undefined : `${activeTheme.palette.primary}18`,
        }}
      >
        <span className="leading-none">{activeTheme.emoji}</span>
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-1 w-11 rounded-xl border overflow-hidden shadow-2xl z-50 flex flex-col ${
            isDark
              ? 'bg-[#0f1422] border-slate-700'
              : 'bg-white border-slate-200'
          }`}
          style={{
            borderColor: `${activeTheme.palette.primary}55`,
          }}
        >
          {EMOJI_THEMES.map((item) => {
            const isSelected = item.palette.id === activeId;
            return (
              <button
                key={item.palette.id}
                type="button"
                onClick={() => handleSelect(item)}
                title={item.palette.label}
                aria-pressed={isSelected}
                className="w-full h-9 flex items-center justify-center text-lg transition"
                style={{
                  backgroundColor: isSelected
                    ? item.palette.primary
                    : `${item.palette.primary}14`,
                }}
              >
                <span className="leading-none">{item.emoji}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
