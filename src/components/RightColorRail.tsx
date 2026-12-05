import React, { useState } from 'react';
import {
  ThemePalette,
  applyThemeToDOM,
  loadSavedThemeConfig,
} from '../lib/themeEngine';

interface RailThemeItem {
  emoji: string;
  palette: ThemePalette;
}

const RAIL_THEMES: RailThemeItem[] = [
  {
    emoji: '☀️',
    palette: {
      id: 'rail-sun',
      label: 'Sun Gold',
      category: 'warm',
      primary: '#f59e0b',
      secondary: '#fbbf24',
      glow: 'rgba(245, 158, 11, 0.4)',
      ambient: 'rgba(245, 158, 11, 0.15)',
      description: 'Warm solar amber and golden radiance',
    },
  },
  {
    emoji: '🍊',
    palette: {
      id: 'rail-tangerine',
      label: 'Tangerine',
      category: 'warm',
      primary: '#f97316',
      secondary: '#fb923c',
      glow: 'rgba(249, 115, 22, 0.42)',
      ambient: 'rgba(249, 115, 22, 0.15)',
      description: 'Vibrant citrus tangerine accent',
    },
  },
  {
    emoji: '🌿',
    palette: {
      id: 'rail-herb',
      label: 'Herb Green',
      category: 'cool',
      primary: '#84cc16',
      secondary: '#a3e635',
      glow: 'rgba(132, 204, 22, 0.4)',
      ambient: 'rgba(132, 204, 22, 0.14)',
      description: 'Fresh botanical lime and leaf green',
    },
  },
  {
    emoji: '🌸',
    palette: {
      id: 'rail-blossom',
      label: 'Cherry Blossom',
      category: 'warm',
      primary: '#ec4899',
      secondary: '#f472b6',
      glow: 'rgba(236, 72, 153, 0.42)',
      ambient: 'rgba(236, 72, 153, 0.15)',
      description: 'Soft sakura pink and magenta',
    },
  },
  {
    emoji: '🥛',
    palette: {
      id: 'rail-milk',
      label: 'Frost Azure',
      category: 'cool',
      primary: '#2563eb',
      secondary: '#60a5fa',
      glow: 'rgba(37, 99, 235, 0.4)',
      ambient: 'rgba(37, 99, 235, 0.15)',
      description: 'Crisp royal blue & frost contrast',
    },
  },
  {
    emoji: '🪻',
    palette: {
      id: 'rail-hyacinth',
      label: 'Hyacinth Violet',
      category: 'neon',
      primary: '#8b5cf6',
      secondary: '#a78bfa',
      glow: 'rgba(139, 92, 246, 0.45)',
      ambient: 'rgba(139, 92, 246, 0.16)',
      description: 'Deep lavender & electric violet',
    },
  },
  {
    emoji: '🍑',
    palette: {
      id: 'rail-peach',
      label: 'Peach Coral',
      category: 'warm',
      primary: '#fb7185',
      secondary: '#fda4af',
      glow: 'rgba(251, 113, 133, 0.42)',
      ambient: 'rgba(251, 113, 133, 0.15)',
      description: 'Warm peach and rose coral',
    },
  },
  {
    emoji: '🩵',
    palette: {
      id: 'rail-sky',
      label: 'Sky Heart',
      category: 'cool',
      primary: '#0ea5e9',
      secondary: '#38bdf8',
      glow: 'rgba(14, 165, 233, 0.4)',
      ambient: 'rgba(14, 165, 233, 0.15)',
      description: 'Clear sky blue with clean contrast',
    },
  },
  {
    emoji: '🍋',
    palette: {
      id: 'rail-lemon',
      label: 'Lemon Zest',
      category: 'warm',
      primary: '#eab308',
      secondary: '#fde047',
      glow: 'rgba(234, 179, 8, 0.4)',
      ambient: 'rgba(234, 179, 8, 0.14)',
      description: 'Bright citrus yellow accent',
    },
  },
  {
    emoji: '🍃',
    palette: {
      id: 'rail-mint',
      label: 'Mint Breeze',
      category: 'cool',
      primary: '#10b981',
      secondary: '#34d399',
      glow: 'rgba(16, 185, 129, 0.4)',
      ambient: 'rgba(16, 185, 129, 0.15)',
      description: 'Refreshing emerald & mint breeze',
    },
  },
  {
    emoji: '🪸',
    palette: {
      id: 'rail-coral',
      label: 'Reef Coral',
      category: 'warm',
      primary: '#ef4444',
      secondary: '#f97316',
      glow: 'rgba(239, 68, 68, 0.42)',
      ambient: 'rgba(239, 68, 68, 0.15)',
      description: 'Bold reef coral & crimson energy',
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
      glow: 'rgba(0, 240, 255, 0.45)',
      ambient: 'rgba(0, 240, 255, 0.16)',
      description: 'High-contrast cyberpunk cyan',
    },
  },
];

interface RightColorRailProps {
  onPaletteChange: (palette: ThemePalette) => void;
  themeMode: 'dark' | 'light';
}

export default function RightColorRail({
  onPaletteChange,
  themeMode,
}: RightColorRailProps) {
  const [activeId, setActiveId] = useState<string>(() => loadSavedThemeConfig().paletteId);
  const [collapsed, setCollapsed] = useState(false);

  const activeItem =
    RAIL_THEMES.find((t) => t.palette.id === activeId) || RAIL_THEMES[11];

  const handleSelect = (item: RailThemeItem) => {
    setActiveId(item.palette.id);
    const config = { ...loadSavedThemeConfig(), paletteId: item.palette.id, customHex: item.palette.primary };
    applyThemeToDOM(config);
    onPaletteChange(item.palette);
  };

  const isDark = themeMode === 'dark';

  return (
    <aside
      aria-label="Color Theme Rail"
      className={`fixed right-0 top-16 bottom-0 z-30 w-12 flex flex-col items-center border-l transition-colors select-none ${
        isDark
          ? 'bg-[#0d1220]/95 border-slate-800/80'
          : 'bg-[#faebd7]/95 border-amber-200/80'
      } backdrop-blur-md`}
    >
      {/* Top Active Indicator / Collapse Toggle */}
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        title={collapsed ? 'Expand Color Rail' : `Active: ${activeItem.palette.label} (Click to collapse)`}
        className={`w-full h-12 flex items-center justify-center border-b text-xl transition ${
          isDark
            ? 'bg-slate-800/70 border-slate-700/80 hover:bg-slate-800'
            : 'bg-[#f5d7b0] border-amber-300/80 hover:bg-[#f2cca0]'
        }`}
      >
        <span className="leading-none">{activeItem.emoji}</span>
      </button>

      {/* Scrollable Vertical Color Theme Icons */}
      {!collapsed && (
        <div className="flex-1 w-full overflow-y-auto overflow-x-hidden flex flex-col items-center py-1 custom-scrollbar">
          {RAIL_THEMES.map((item) => {
            const isActive = item.palette.id === activeId;
            return (
              <button
                key={item.palette.id}
                type="button"
                onClick={() => handleSelect(item)}
                title={item.palette.label}
                aria-pressed={isActive}
                className={`w-full h-11 shrink-0 flex items-center justify-center text-xl transition-all ${
                  isActive
                    ? 'bg-[#1967d2] shadow-inner scale-[1.03]'
                    : isDark
                    ? 'hover:bg-slate-800/60'
                    : 'hover:bg-amber-200/50'
                }`}
              >
                <span className="leading-none">{item.emoji}</span>
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
