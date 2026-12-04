import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActivePage } from '../types/marketplace';

interface TopBarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

export function TopBar({ activePage, onNavigate }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ label: string; page: ActivePage; active: boolean }> = [
    { label: 'Marketplace', page: { view: 'home' }, active: activePage.view === 'home' || activePage.view === 'product' },
    { label: 'Farmers', page: { view: 'farmer', farmerId: 'first' }, active: activePage.view === 'farmer' },
    { label: 'Harvest Videos', page: { view: 'videos' }, active: activePage.view === 'videos' },
    { label: 'Farm Map', page: { view: 'map' }, active: activePage.view === 'map' },
  ];

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-[#E2E7DD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          onClick={() => handleNav({ view: 'home' })}
          className="font-display text-xl font-semibold tracking-tight text-[#1B4332] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
        >
          Field &amp; Furrow
        </button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A554E]" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.page)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6A4F] ${
                item.active
                  ? 'border-[#2D6A4F] text-[#1B4332]'
                  : 'border-transparent hover:text-[#1B4332] hover:border-[#2D6A4F]/40'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleNav({ view: 'dashboard' })}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#2D6A4F] rounded-lg hover:bg-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
          >
            Farmer Dashboard
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2.5 text-[#1B4332] rounded-lg hover:bg-[#F2F4EF] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E7DD] bg-[#FAFAF7] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.page)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#F2F4EF] text-[#1B4332]'
                  : 'text-[#4A554E] hover:bg-[#F2F4EF]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => handleNav({ view: 'dashboard' })}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2D6A4F] rounded-lg hover:bg-[#1B4332] transition-colors cursor-pointer"
          >
            Farmer Dashboard
          </button>
        </div>
      )}
    </header>
  );
}
