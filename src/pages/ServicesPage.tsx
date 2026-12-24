import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { GoldRule, Reveal } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl, CORE_SERVICES } from '../lib/constants';
import type { EnquiryType, PageRoute, SiteSettings } from '../lib/types';

interface ServicesPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
  onQuickEnquiry: (type: EnquiryType, subject: string) => void;
}

export function ServicesPage({ settings, onNavigate, onQuickEnquiry }: ServicesPageProps) {
  return (
    <div>
      <section className="bg-[#061B55] text-white py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal immediate delay={0.04} y={12}>
            <p className="text-xs font-semibold text-[#F5B900] flex items-center gap-2.5">
              <GoldRule immediate />
              <span>Our Services</span>
            </p>
          </Reveal>
          <Reveal immediate delay={0.12} y={18}>
            <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
              Complete Real Estate, Land &amp; Project Solutions
            </h1>
          </Reveal>
          <Reveal immediate delay={0.2} y={14}>
            <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
              From land acquisition and residential sales to full property management and construction supervision, AB RESOURCES supports every phase of ownership.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-12">
        {CORE_SERVICES.map((service, index) => {
          const reversed = index % 2 === 1;
          const waMessage = `Hello AB RESOURCES, I would like to enquire about your ${service.title} service.`;
          return (
            <Reveal key={service.id}>
              <article
                className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch border-b border-slate-200 pb-12 last:border-b-0 last:pb-0"
              >
                <div className={`lg:col-span-5 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[4/3] lg:h-full bg-slate-100 border border-slate-200 overflow-hidden">
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                </div>
              <div className={`lg:col-span-7 flex flex-col justify-center ${reversed ? 'lg:order-1' : ''}`}>
                <p className="text-xs font-semibold text-[#063B9E] tabular-nums">
                  {service.number}. Core Service
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#061B55]">
                  {service.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {service.shortDescription}
                </p>
                <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.details.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <Check className="w-4 h-4 text-[#F5B900] mt-0.5 shrink-0" strokeWidth={2.5} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {service.targetRoute && (
                    <button
                      type="button"
                      onClick={() => onNavigate(service.targetRoute!)}
                      className="inline-flex items-center gap-2 bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                    >
                      Learn More
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onQuickEnquiry(service.enquiryType, `Service Request: ${service.title}`)}
                    className={`inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer ${
                      service.targetRoute
                        ? 'border border-slate-300 text-[#061B55] hover:border-[#063B9E]'
                        : 'bg-[#063B9E] hover:bg-[#061B55] text-white'
                    }`}
                  >
                    Request Service
                  </button>
                  <a
                    href={buildWhatsAppUrl(settings.whatsappNumber, waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline px-2 py-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}
