import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { PageRoute } from '../lib/types';
import { BrandLogo } from './BrandLogo';
import { EASE_ARCHITECTURAL, ScrollProgressBar } from './MotionPrimitives';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const PRIMARY_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About', route: 'about' },
  { label: 'Services', route: 'services' },
  { label: 'Properties', route: 'properties' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#063B9E] rounded-sm shrink-0"
          aria-label="AB RESOURCES Home"
        >
          <BrandLogo variant="compact" theme="light" />
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700"
        >
          {PRIMARY_LINKS.map((item) => {
            const active =
              currentRoute === item.route ||
              (item.route === 'services' &&
                (currentRoute === 'property-management' ||
                  currentRoute === 'project-management'));
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[#063B9E] font-semibold' : 'hover:text-[#061B55]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-gold-underline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#F5B900]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.16, ease: EASE_ARCHITECTURAL }}
            onClick={() => handleNav('contact')}
            className="bg-[#063B9E] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#061B55] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Service
          </motion.button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2.5 text-[#061B55] hover:bg-slate-100 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
            className="md:hidden bg-white border-t border-slate-200 px-5 py-4 space-y-1 shadow-lg"
          >
            {[
              { label: 'Home', route: 'home' as PageRoute },
              { label: 'About Us', route: 'about' as PageRoute },
              { label: 'Our Services', route: 'services' as PageRoute },
              { label: 'Property Listings', route: 'properties' as PageRoute },
              { label: 'Property Management', route: 'property-management' as PageRoute },
              { label: 'Project Management', route: 'project-management' as PageRoute },
              { label: 'Contact Us', route: 'contact' as PageRoute },
              { label: 'Admin Portal', route: 'admin' as PageRoute },
            ].map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full text-left px-3 py-3 text-sm font-medium transition-colors cursor-pointer ${
                  currentRoute === item.route
                    ? 'bg-[#F5F7FA] text-[#063B9E] font-semibold'
                    : 'text-[#061B55] hover:bg-[#F5F7FA]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Gold scroll progress hairline */}
      <ScrollProgressBar />
    </header>
  );
}
