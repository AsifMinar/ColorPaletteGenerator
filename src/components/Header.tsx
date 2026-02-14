import { useState } from 'react';
import { Sun, Moon, Palette, Github, ChevronDown, ChevronUp, Sparkles, BarChart3, Wrench, Download } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabGroups = [
  {
    label: 'Create',
    icon: Sparkles,
    tabs: [
      { id: 'generator', label: 'Generator' },
      { id: 'mood', label: 'Mood' },
      { id: 'extractor', label: 'Image Extract' },
    ],
  },
  {
    label: 'Analyze',
    icon: BarChart3,
    tabs: [
      { id: 'harmony', label: 'Harmony & Stats' },
      { id: 'wheel', label: 'Color Wheel' },
      { id: 'accessibility', label: 'Accessibility' },
      { id: 'blindness', label: 'Color Blindness' },
    ],
  },
  {
    label: 'Tools',
    icon: Wrench,
    tabs: [
      { id: 'roles', label: 'Semantic Roles' },
      { id: 'preview', label: 'Website Preview' },
      { id: 'gradient', label: 'Gradients' },
      { id: 'patterns', label: 'Patterns' },
      { id: 'interpolation', label: 'Blend' },
      { id: 'comparison', label: 'Compare' },
      { id: 'animation', label: 'Animation' },
    ],
  },
  {
    label: 'Save & Export',
    icon: Download,
    tabs: [
      { id: 'export', label: 'Export' },
      { id: 'saved', label: 'Saved' },
      { id: 'trending', label: 'Trending' },
    ],
  },
];

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  // find which group the current tab belongs to
  const activeGroupLabel = tabGroups.find(g => g.tabs.some(t => t.id === activeTab))?.label || 'Create';
  const activeGroupObj = tabGroups.find(g => g.label === activeGroupLabel) || tabGroups[0];

  return (
    <header className="glass-card mx-4 mt-4 mb-2 px-4 sm:px-6 py-4 flex flex-col gap-3">
      {/* Top Row: Logo + Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shrink-0">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent truncate">
              Color Palette Generator
            </h1>
            <p className="text-[10px] sm:text-xs opacity-60 truncate">by <a href="https://github.com/AsifMinar" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-violet-400 transition-colors">Asif Minar</a></p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a
            href="https://github.com/AsifMinar"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 sm:p-2.5 rounded-xl glass-subtle hover:bg-white/15 transition-all duration-200"
            aria-label="GitHub - Asif Minar"
          >
            <Github className="w-4 h-4 sm:w-5 sm:h-5" />
          </a>
          <button
            onClick={toggleTheme}
            className="p-2 sm:p-2.5 rounded-xl glass-subtle hover:bg-white/15 transition-all duration-200 cursor-pointer"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />}
          </button>
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileExpanded(!mobileExpanded)}
            className="p-2 sm:hidden rounded-xl glass-subtle hover:bg-white/15 transition-all cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ===== DESKTOP NAVIGATION — Two-tier ===== */}
      <div className="hidden sm:flex flex-col gap-2">
        {/* Tier 1: Group Pills */}
        <div className="flex gap-1.5" role="tablist" aria-label="Navigation groups">
          {tabGroups.map(group => {
            const Icon = group.icon;
            const isActive = activeGroupLabel === group.label;
            return (
              <button
                key={group.label}
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  // Switch to first tab of the group
                  onTabChange(group.tabs[0].id);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-500/25 to-fuchsia-500/25 shadow-lg border border-violet-500/20'
                    : 'glass-subtle hover:bg-white/10 opacity-60 hover:opacity-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {group.label}
              </button>
            );
          })}
        </div>

        {/* Tier 2: Tab Pills for active group */}
        <div className="flex gap-1 pl-1" role="tablist" aria-label={`${activeGroupLabel} tabs`}>
          {activeGroupObj.tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white/15 shadow-md'
                  : 'hover:bg-white/8 opacity-60 hover:opacity-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== MOBILE NAVIGATION ===== */}
      {/* Collapsed: show group pills + active group's tabs */}
      {!mobileExpanded && (
        <div className="sm:hidden flex flex-col gap-2">
          {/* Group pills row */}
          <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-thin">
            {tabGroups.map(group => {
              const Icon = group.icon;
              const isActive = activeGroupLabel === group.label;
              return (
                <button
                  key={group.label}
                  onClick={() => onTabChange(group.tabs[0].id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-500/25 to-fuchsia-500/25 border border-violet-500/20'
                      : 'glass-subtle opacity-50 hover:opacity-80'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {group.label}
                </button>
              );
            })}
          </div>
          {/* Active group's tabs */}
          <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-thin" role="tablist">
            {activeGroupObj.tabs.map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white/15 shadow-md'
                    : 'hover:bg-white/8 opacity-60 hover:opacity-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Expanded: show all groups and tabs */}
      <div className={`sm:hidden transition-all duration-300 overflow-hidden ${mobileExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <nav className="flex flex-col gap-3 pt-1" role="tablist" aria-label="Mobile navigation">
          {tabGroups.map(group => {
            const Icon = group.icon;
            return (
              <div key={group.label}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Icon className="w-3 h-3 opacity-40" />
                  <span className="text-[10px] font-semibold opacity-40 uppercase tracking-wider">{group.label}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.tabs.map(tab => (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => { onTabChange(tab.id); setMobileExpanded(false); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 shadow-lg'
                          : 'hover:bg-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
