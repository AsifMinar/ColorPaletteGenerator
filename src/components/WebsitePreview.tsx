import { useMemo } from 'react';
import { usePalette } from '../contexts/PaletteContext';
import { autoAssignRoles, type SemanticRole, SEMANTIC_ROLES } from '../utils/colorUtils';
import chroma from 'chroma-js';

export default function WebsitePreview() {
  const { colors } = usePalette();
  const hexColors = colors.map(c => c.hex);
  const roles = useMemo(() => autoAssignRoles(hexColors), [hexColors]);

  return (
    <section className="space-y-6 mx-4" aria-label="Live Website Preview">
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Live Website Preview</h2>
        <p className="text-sm opacity-60 mb-6">See how your palette looks on a real website mockup</p>

        {/* Website Mockup */}
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10">
          {/* Browser Chrome */}
          <div className="flex items-center gap-2 px-4 py-2.5" style={{ backgroundColor: roles.primary }}>
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
              <div className="w-3 h-3 rounded-full bg-green-400/80" />
            </div>
            <div className="flex-1 mx-4 px-3 py-1 rounded-md bg-white/15 text-xs text-center" style={{ color: getContrastText(roles.primary) }}>
              yourapp.com
            </div>
          </div>

          {/* Navbar */}
          <nav className="flex items-center justify-between px-4 sm:px-6 py-3" style={{ backgroundColor: roles.primary }}>
            <span className="font-bold text-base sm:text-lg" style={{ color: getContrastText(roles.primary) }}>YourBrand</span>
            <div className="hidden sm:flex gap-4">
              {['Home', 'About', 'Services', 'Contact'].map(item => (
                <span key={item} className="text-sm opacity-80 hover:opacity-100" style={{ color: getContrastText(roles.primary) }}>{item}</span>
              ))}
            </div>
          </nav>

          {/* Hero */}
          <div className="px-4 sm:px-8 py-8 sm:py-12 text-center" style={{ backgroundColor: roles.background }}>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-3" style={{ color: roles.text }}>
              Build Something <span style={{ color: roles.accent }}>Amazing</span>
            </h1>
            <p className="text-base max-w-md mx-auto mb-6 opacity-75" style={{ color: roles.text }}>
              A modern platform designed to help you create, innovate, and grow your digital presence.
            </p>
            <div className="flex gap-3 justify-center">
              <button className="px-6 py-2.5 rounded-lg text-sm font-semibold shadow-lg" style={{ backgroundColor: roles.primary, color: getContrastText(roles.primary) }}>
                Get Started
              </button>
              <button className="px-6 py-2.5 rounded-lg text-sm font-semibold border-2" style={{ borderColor: roles.secondary, color: roles.secondary }}>
                Learn More
              </button>
            </div>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 px-4 sm:px-8 py-4 sm:py-6" style={{ backgroundColor: chroma(roles.background).darken(0.2).hex() }}>
            {['Fast', 'Secure', 'Reliable'].map((title, i) => (
              <div key={title} className="rounded-xl p-4 text-center shadow-md" style={{ backgroundColor: roles.background }}>
                <div className="w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: i === 0 ? roles.primary : i === 1 ? roles.secondary : roles.accent }}>
                  {title[0]}
                </div>
                <h3 className="font-bold text-sm mb-1" style={{ color: roles.text }}>{title}</h3>
                <p className="text-xs opacity-60" style={{ color: roles.text }}>Quality feature description</p>
              </div>
            ))}
          </div>

          {/* Status Messages */}
          <div className="px-4 sm:px-8 py-4 flex flex-col sm:flex-row gap-2 sm:gap-3" style={{ backgroundColor: roles.background }}>
            <div className="flex-1 rounded-lg px-3 py-2 text-xs" style={{ backgroundColor: chroma(roles.success).alpha(0.15).css(), color: roles.success }}>
              ✓ Success message
            </div>
            <div className="flex-1 rounded-lg px-3 py-2 text-xs" style={{ backgroundColor: chroma(roles.warning).alpha(0.15).css(), color: roles.warning }}>
              ⚠ Warning message
            </div>
            <div className="flex-1 rounded-lg px-3 py-2 text-xs" style={{ backgroundColor: chroma(roles.error).alpha(0.15).css(), color: roles.error }}>
              ✕ Error message
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 text-center text-xs" style={{ backgroundColor: roles.text, color: roles.background }}>
            © 2026 YourBrand · Privacy · Terms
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
                <div className="w-8 h-8 rounded-lg shadow-md shrink-0" style={{ backgroundColor: hex }} />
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

function getContrastText(bg: string): string {
  return chroma(bg).luminance() > 0.4 ? '#1a1a2e' : '#ffffff';
}
