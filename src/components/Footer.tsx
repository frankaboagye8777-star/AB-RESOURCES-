import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../lib/constants';
import type { PageRoute, SiteSettings } from '../lib/types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const socials = [
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'LinkedIn', url: settings.linkedinUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
    { label: 'TikTok', url: settings.tiktokUrl },
  ].filter((item) => item.url && item.url.startsWith('https://'));

  return (
    <footer className="bg-[#061B55] text-white border-t border-[#F5B900]/30">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand column */}
        <div className="md:col-span-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer focus-visible:outline-[#F5B900]"
          >
            <BrandLogo variant="full" theme="dark" />
          </button>
          <p className="mt-4 text-sm font-medium text-[#F5B900]">
            {settings.slogan}
          </p>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-sm">
            Real estate, land acquisition, property management, and construction project coordination serving Dunkwa-on-Offin, Ghana, and international clients.
          </p>

          {socials.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-200">
              {socials.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5B900] underline underline-offset-4 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3">
          <h3 className="text-sm font-semibold text-white mb-4 font-display">Quick Links</h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {[
              { label: 'Home', route: 'home' as PageRoute },
              { label: 'About Us', route: 'about' as PageRoute },
              { label: 'Services', route: 'services' as PageRoute },
              { label: 'Properties', route: 'properties' as PageRoute },
              { label: 'Property Management', route: 'property-management' as PageRoute },
              { label: 'Project Management', route: 'project-management' as PageRoute },
              { label: 'Contact Us', route: 'contact' as PageRoute },
            ].map((link) => (
              <li key={link.route}>
                <button
                  type="button"
                  onClick={() => onNavigate(link.route)}
                  className="hover:text-[#F5B900] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="md:col-span-4">
          <h3 className="text-sm font-semibold text-white mb-4 font-display">Contact</h3>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#F5B900] mt-0.5 shrink-0" />
              <div className="flex flex-col gap-1">
                <a
                  href={`tel:${settings.phone}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {settings.phone}
                </a>
                <a
                  href={buildWhatsAppUrl(settings.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#F5B900] hover:underline"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#F5B900] mt-0.5 shrink-0" />
              <a
                href={`mailto:${settings.email}`}
                className="hover:text-white transition-colors break-all"
              >
                {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F5B900] mt-0.5 shrink-0" />
              <span>{settings.location}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom copyright row */}
      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
          <p>© 2026 {settings.companyName}. All Rights Reserved.</p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#F5B900] transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Administrator Portal</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
