import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export function Navbar() {
  const { pathname } = useLocation();
  const { content } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);

  const isHomeHero = pathname === '/';

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Inventory', to: '/inventory' },
    { label: 'Services', to: '/services' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <div className="sticky top-0 z-40">
      {content.promo_active && content.promo_text && !promoDismissed && (
        <div className="bg-[#B6FF2E] text-[#09090B] h-9 px-4 flex items-center justify-center relative text-xs font-medium">
          <div className="flex items-center gap-3 truncate pr-6">
            <span className="truncate">{content.promo_text}</span>
            {content.promo_link_label && (
              <Link
                to={content.promo_link_url || '/contact'}
                className="underline font-semibold whitespace-nowrap shrink-0 hover:opacity-80"
              >
                {content.promo_link_label}
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 hover:opacity-70"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header
        className={`h-16 border-b transition-colors duration-200 ${
          isHomeHero
            ? 'bg-[#09090B]/90 backdrop-blur-md border-white/10 text-white'
            : 'bg-white/95 backdrop-blur-md border-zinc-200 text-[#09090B]'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="font-display text-2xl font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0"
          >
            RAJI AUTOS
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active =
                pathname === item.to || (item.to !== '/' && pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? isHomeHero
                        ? 'text-[#B6FF2E]'
                        : 'text-[#09090B] font-semibold'
                      : isHomeHero
                        ? 'text-zinc-300 hover:text-white'
                        : 'text-zinc-600 hover:text-[#09090B]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-[2px] ${
                        isHomeHero ? 'bg-[#B6FF2E]' : 'bg-[#09090B]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide bg-[#B6FF2E] text-[#09090B] hover:bg-[#A3EB1C] transition-colors whitespace-nowrap shrink-0"
            >
              Book Consultation
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 -mr-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#09090B] text-white border-b border-white/10 px-6 py-6 space-y-2">
          {navItems.map((item) => {
            const active =
              pathname === item.to || (item.to !== '/' && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block py-3 text-base font-medium border-b border-white/10 ${
                  active ? 'text-[#B6FF2E]' : 'text-zinc-200'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-4">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center py-3 px-4 bg-[#B6FF2E] text-[#09090B] text-sm font-semibold"
            >
              Book Consultation
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
