import { useState, useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { autoAssignRoles, type SemanticRole, SEMANTIC_ROLES } from '../utils/colorUtils';
import { Layout, Smartphone, Monitor as MonitorIcon, Shuffle, MousePointerClick } from 'lucide-react';
import { useToast } from './Toast';
import chroma from 'chroma-js';

type LayoutType = 'landing' | 'dashboard' | 'mobile';

export default function WebsitePreview() {
  const { colors } = usePalette();
  const hexColors = colors.map(c => c.hex);
  const { showToast } = useToast();
  
  const [activeLayout, setActiveLayout] = useState<LayoutType>('landing');
  const [roleOffset, setRoleOffset] = useState(0);

  // Auto-assign roles based on the palette
  const baseRoles = useMemo(() => autoAssignRoles(hexColors), [hexColors]);

  // Handle Role Shuffling (rotate through the assigned roles)
  const roles = useMemo(() => {
    if (roleOffset === 0) return baseRoles;
    
    const roleKeys = Object.keys(baseRoles) as SemanticRole[];
    const roleValues = Object.values(baseRoles);
    const shuffled: Record<string, string> = {}; // using string key temporarily
    
    roleKeys.forEach((key, i) => {
      const newIndex = (i + roleOffset) % roleValues.length;
      shuffled[key] = roleValues[newIndex];
    });
    
    return shuffled as Record<SemanticRole, string>;
  }, [baseRoles, roleOffset]);

  const handleShuffle = () => {
    setRoleOffset(prev => (prev + 1) % 5);
    showToast('Roles shuffled! Try a different combination.');
  };

  const handleInteract = (action: string) => {
    showToast(`${action} triggered!`);
  };

  return (
    <section className="space-y-6 mx-4" aria-label="Live Website Preview">
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold mb-1">Live Website Preview</h2>
            <p className="text-sm opacity-60">Test your palette on different UI layouts</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Layout Switcher */}
            <div className="flex bg-black/20 p-1 rounded-xl">
              {[
                { id: 'landing', icon: MonitorIcon, label: 'Landing' },
                { id: 'dashboard', icon: Layout, label: 'Dashboard' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ].map(layout => (
                <button
                  key={layout.id}
                  onClick={() => setActiveLayout(layout.id as LayoutType)}
                  className={`p-2 rounded-lg transition-all ${
                    activeLayout === layout.id 
                      ? 'bg-white/10 text-white shadow-sm' 
                      : 'text-white/40 hover:text-white/80'
                  }`}
                  title={layout.label}
                  aria-label={`Switch to ${layout.label} layout`}
                >
                  <layout.icon className="w-5 h-5" />
                </button>
              ))}
            </div>

            {/* Shuffle Button */}
            <button
              onClick={handleShuffle}
              className="p-2.5 bg-white/5 hover:bg-white/10 text-amber-300 rounded-xl transition-colors"
              title="Shuffle Roles"
              aria-label="Shuffle color roles"
            >
              <Shuffle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black/40 min-h-[400px] relative transition-all duration-500">
          
          {/* Layouts */}
          {activeLayout === 'landing' && (
            <LandingLayout roles={roles} onInteract={handleInteract} />
          )}
          
          {activeLayout === 'dashboard' && (
            <DashboardLayout roles={roles} onInteract={handleInteract} />
          )}
          
          {activeLayout === 'mobile' && (
            <MobileLayout roles={roles} onInteract={handleInteract} />
          )}

          {/* Interaction Hint Overlay */}
          <div className="absolute bottom-4 right-4 pointer-events-none opacity-50 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs flex items-center gap-2 z-10">
            <MousePointerClick className="w-3 h-3" />
            Interactive Mockup
          </div>
        </div>
      </div>

      {/* Role Legend */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-3">Applied Color Roles</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.entries(roles) as [SemanticRole, string][]).map(([role, hex]) => {
            const meta = SEMANTIC_ROLES.find(r => r.role === role);
            return (
              <div key={role} className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg shadow-md shrink-0 transition-colors duration-500" style={{ backgroundColor: hex }} />
                <div>
                  <p className="text-xs font-semibold capitalize">{meta?.label || role}</p>
                  <p className="text-[10px] font-mono opacity-50">{hex}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// --- Layout Components ---

function LandingLayout({ roles, onInteract }: { roles: Record<SemanticRole, string>, onInteract: (a: string) => void }) {
  const contrastPrimary = getContrastText(roles.primary);
  return (
    <div className="h-full w-full flex flex-col font-sans transition-colors duration-500 min-h-[400px]" style={{ backgroundColor: roles.background }}>
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 transition-colors duration-500" style={{ backgroundColor: roles.primary }}>
        <span className="font-bold text-lg" style={{ color: contrastPrimary }}>DesignSys</span>
        <div className="hidden sm:flex gap-6 text-sm font-medium">
          {['Features', 'Pricing', 'Docs'].map(item => (
            <button key={item} 
              onClick={() => onInteract(`Nav: ${item}`)}
              className="opacity-80 hover:opacity-100 transition-opacity" 
              style={{ color: contrastPrimary }}
            >
              {item}
            </button>
          ))}
        </div>
        <button 
          onClick={() => onInteract('Auth: Login')}
          className="px-4 py-1.5 rounded-full text-xs font-bold bg-white/20 hover:bg-white/30 transition-colors"
          style={{ color: contrastPrimary }}
        >
          Login
        </button>
      </nav>

      {/* Hero */}
      <div className="flex-1 px-8 py-12 sm:py-16 text-center max-w-3xl mx-auto flex flex-col justify-center items-center">
        <h1 className="text-3xl sm:text-5xl font-extrabold mb-6 transition-colors duration-500" style={{ color: roles.text }}>
          Build Faster with <span className="underline decoration-wavy decoration-4" style={{ color: roles.accent, textDecorationColor: roles.accent }}>Colors</span>
        </h1>
        <p className="text-base sm:text-lg mb-8 opacity-75 max-w-lg transition-colors duration-500" style={{ color: roles.text }}>
          Generate beautiful, accessible color palettes for your web apps.
        </p>
        <div className="flex gap-4 justify-center">
          <button 
            onClick={() => onInteract('Hero: Get Started')}
            className="px-6 sm:px-8 py-3 rounded-xl font-bold shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
            style={{ backgroundColor: roles.secondary, color: getContrastText(roles.secondary) }}
          >
            Get Started
          </button>
          <button 
            onClick={() => onInteract('Hero: Demo')}
            className="px-6 sm:px-8 py-3 rounded-xl font-bold border-2 hover:bg-black/5 active:scale-95 transition-all duration-200"
            style={{ borderColor: roles.text, color: roles.text }}
          >
            Live Demo
          </button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-8 pb-12 w-full max-w-4xl mx-auto">
        {[
          { title: 'Fast', bg: roles.primary },
          { title: 'Secure', bg: roles.secondary },
          { title: 'Scalable', bg: roles.accent },
        ].map((f, i) => (
          <div 
            key={i} 
            className="p-6 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer hover:-translate-y-1 bg-white/5"
            onClick={() => onInteract(`Feature: ${f.title}`)}
            style={{ border: `1px solid ${chroma(roles.text).alpha(0.1).css()}` }}
          >
            <div className="w-10 h-10 rounded-lg mb-4 flex items-center justify-center font-bold text-white shadow-inner" style={{ backgroundColor: f.bg }}>
              {f.title[0]}
            </div>
            <h3 className="font-bold mb-1" style={{ color: roles.text }}>{f.title}</h3>
            <p className="text-xs opacity-60" style={{ color: roles.text }}>Optimized for production use.</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardLayout({ roles, onInteract }: { roles: Record<SemanticRole, string>, onInteract: (a: string) => void }) {
  // const contrastPrimary = getContrastText(roles.primary); 
  return (
    <div className="h-full w-full flex font-sans transition-colors duration-500 min-h-[400px]" style={{ backgroundColor: chroma(roles.background).darken(0.1).hex() }}>
      {/* Sidebar */}
      <aside className="w-16 sm:w-64 flex flex-col p-4 transition-colors duration-500" style={{ backgroundColor: roles.primary }}>
        <div className="h-8 w-8 sm:w-8 rounded-lg bg-white/20 mb-8 self-center sm:self-start" />
        <div className="space-y-2 flex-1">
          {[1,2,3,4].map(i => (
            <div 
              key={i} 
              className={`h-10 rounded-lg cursor-pointer transition-all ${i===1 ? 'bg-white/20' : 'hover:bg-white/10'}`}
              onClick={() => onInteract(`Sidebar Item ${i}`)}
            />
          ))}
        </div>
        <div className="h-10 rounded-lg bg-white/10 mt-auto cursor-pointer" onClick={() => onInteract('Sidebar: Settings')} />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto w-full">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold transition-colors duration-500" style={{ color: roles.text }}>Dashboard</h2>
            <p className="text-sm opacity-60 transition-colors duration-500" style={{ color: roles.text }}>Welcome back, User</p>
          </div>
          <button 
            onClick={() => onInteract('Dashboard: Action')}
            className="px-4 py-2 rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-transform"
            style={{ backgroundColor: roles.accent, color: getContrastText(roles.accent) }}
          >
            + New Project
          </button>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Revenue', val: '$12,450', col: roles.success },
            { label: 'Users', val: '1,234', col: roles.secondary },
            { label: 'Bounce', val: '42%', col: roles.warning },
            { label: 'Errors', val: '8', col: roles.error },
          ].map((stat, i) => (
            <div 
              key={i} 
              className="p-4 rounded-xl shadow-sm transition-colors duration-500 cursor-pointer hover:shadow-md"
              onClick={() => onInteract(`Stat: ${stat.label}`)}
              style={{ backgroundColor: roles.background }}
            >
              <p className="text-xs font-semibold opacity-50 mb-1" style={{ color: roles.text }}>{stat.label}</p>
              <p className="text-xl font-bold" style={{ color: stat.col }}>{stat.val}</p>
            </div>
          ))}
        </div>

        {/* Chart Area */}
        <div className="rounded-xl p-6 shadow-sm mb-6 h-64 flex items-end justify-between gap-2 transition-colors duration-500" style={{ backgroundColor: roles.background }}>
          {[30, 50, 45, 70, 60, 85, 95, 80, 60, 75, 50, 65].map((h, i) => (
            <div 
              key={i} 
              className="w-full rounded-t-sm hover:opacity-80 transition-all cursor-pointer"
              title={`Data point ${i}`}
              onClick={() => onInteract(`Chart Bar ${i}`)}
              style={{ 
                height: `${h}%`, 
                backgroundColor: i % 2 === 0 ? roles.primary : roles.secondary,
                opacity: 0.8
              }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

function MobileLayout({ roles, onInteract }: { roles: Record<SemanticRole, string>, onInteract: (a: string) => void }) {
  const contrastPrimary = getContrastText(roles.primary);
  return (
    <div className="h-full w-full flex items-center justify-center p-8 bg-black/80 min-h-[500px]">
      <div className="w-[280px] h-[500px] rounded-[30px] border-4 border-gray-800 overflow-hidden bg-white relative shadow-2xl flex flex-col transition-colors duration-500" style={{ backgroundColor: roles.background }}>
        
        {/* Mobile Header */}
        <div className="h-14 flex items-center justify-between px-4 transition-colors duration-500" style={{ backgroundColor: roles.primary }}>
          <div className="w-5 h-5 rounded-full bg-white/20" />
          <span className="text-sm font-bold" style={{ color: contrastPrimary }}>App</span>
          <div className="w-5 h-5 rounded-full bg-white/20" />
        </div>

        {/* App Content */}
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar scrollbar-none">
          <div className="h-32 rounded-xl mb-4 p-4 shadow-md transition-transform active:scale-95 cursor-pointer flex flex-col justify-center" 
            onClick={() => onInteract('Mobile: Promo Card')}
            style={{ backgroundColor: roles.secondary }}
          >
            <h3 className="font-bold text-lg mb-1" style={{ color: getContrastText(roles.secondary) }}>Summer Sale</h3>
            <p className="text-xs opacity-80" style={{ color: getContrastText(roles.secondary) }}>Up to 50% off</p>
          </div>

          <p className="text-xs font-bold mb-2 opacity-50" style={{ color: roles.text }}>Categories</p>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
            {['All', 'Pizza', 'Burger', 'Sushi', 'Vegan'].map(cat => (
              <button 
                key={cat}
                onClick={() => onInteract(`Mobile Cat: ${cat}`)}
                className="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shadow-sm"
                style={{ 
                  backgroundColor: cat === 'All' ? roles.accent : chroma(roles.text).alpha(0.05).css(),
                  color: cat === 'All' ? getContrastText(roles.accent) : roles.text
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pb-4">
            {[1,2,3,4].map(i => (
              <div 
                key={i} 
                className="h-32 rounded-lg bg-black/5 p-2 flex flex-col justify-end cursor-pointer active:scale-95 transition-transform"
                onClick={() => onInteract(`Mobile Item ${i}`)}
                style={{ backgroundColor: chroma(roles.background || '#fff').css() }}
              >
                <div className="h-16 w-full rounded-md mb-2 opacity-20" style={{ backgroundColor: roles.primary }} />
                <p className="text-xs font-bold" style={{ color: roles.text }}>Item {i}</p>
                <p className="text-[10px]" style={{ color: roles.success }}>$24.00</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Nav */}
        <div className="h-12 border-t flex items-center justify-around px-2" style={{ borderColor: chroma(roles.text).alpha(0.1).css(), backgroundColor: roles.background }}>
          {[1,2,3,4].map(i => (
             <div 
               key={i} 
               className={`w-6 h-6 rounded-full cursor-pointer hover:scale-110 transition-transform ${i===1 ? 'opacity-100' : 'opacity-30'}`}
               onClick={() => onInteract(`Tab ${i}`)}
               style={{ backgroundColor: roles.primary }}
             />
          ))}
        </div>
      </div>
    </div>
  );
}

// Utility
function getContrastText(bg: string): string {
  return chroma(bg).luminance() > 0.4 ? '#1a1a2e' : '#ffffff';
}
