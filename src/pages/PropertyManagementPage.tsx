import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { GoldRule, Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl, IMAGES } from '../lib/constants';
import type { EnquiryType, SiteSettings } from '../lib/types';

interface PropertyManagementPageProps {
  settings: SiteSettings;
  onQuickEnquiry: (type: EnquiryType, subject: string) => void;
}

const PM_PILLARS = [
  {
    number: '01',
    title: 'Property Supervision',
    description:
      'Regular on-site presence ensuring buildings, compounds, utilities, and common areas remain orderly and protected.',
  },
  {
    number: '02',
    title: 'Tenant Management',
    description:
      'Screening inquiries, onboarding new tenants, communicating house rules, and coordinating renewals professionally.',
  },
  {
    number: '03',
    title: 'Rent Collection Coordination',
    description:
      'Structured rent schedules, timely reminders, payment tracking, and clear follow-up records shared with the landlord.',
  },
  {
    number: '04',
    title: 'Property Maintenance Coordination',
    description:
      'Prompt handling of plumbing, electrical, roofing, painting, and general repairs through supervised local tradespeople.',
  },
  {
    number: '05',
    title: 'Property Inspections',
    description:
      'Scheduled move-in, routine, and move-out inspections supported by practical condition checklists and photographs.',
  },
  {
    number: '06',
    title: 'Property Owner Reporting',
    description:
      'Concise periodic updates detailing occupancy status, rent coordination, maintenance expenses, and recommended upkeep.',
  },
];

export function PropertyManagementPage({
  settings,
  onQuickEnquiry,
}: PropertyManagementPageProps) {
  const waMsg =
    'Hello AB RESOURCES, I would like to request Property Management Services for my property in Ghana.';

  return (
    <div>
      <section className="bg-[#061B55] text-white py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <Reveal immediate delay={0.04} y={12}>
              <p className="text-xs font-semibold text-[#F5B900] flex items-center gap-2.5">
                <GoldRule immediate />
                <span>Property Management</span>
              </p>
            </Reveal>
            <Reveal immediate delay={0.12} y={18}>
              <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight">
                Protect Your Property &amp; Simplify Ownership.
              </h1>
            </Reveal>
            <Reveal immediate delay={0.2} y={14}>
              <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
                Ideal for busy landlords, business owners, and diaspora property owners who need a reliable local team to supervise assets, coordinate tenants, and maintain property value.
              </p>
            </Reveal>
            <Reveal immediate delay={0.28} y={12}>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onQuickEnquiry(
                      'Property Management',
                      'Request Property Management Services',
                    )
                  }
                  className="group inline-flex items-center gap-2 bg-[#F5B900] hover:bg-[#DDA700] text-[#061B55] text-sm font-bold px-6 py-3.5 transition-colors cursor-pointer"
                >
                  Request Property Management Services
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
                <a
                  href={buildWhatsAppUrl(settings.whatsappNumber, waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-5 py-3.5 border border-white/30 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal immediate delay={0.18} y={16} className="lg:col-span-5">
            <div className="aspect-[4/3] border border-white/15 overflow-hidden group">
              <SafeImage
                src={IMAGES.propertyMgmt}
                alt="Professionally maintained residential courtyard"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20">
        <Reveal className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
            What Our Management Covers
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Every management arrangement is scoped around your property type—single residences, multi-unit apartments, or commercial premises.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.07}>
          {PM_PILLARS.map((pillar) => (
            <StaggerItem key={pillar.title} className="h-full">
              <div className="bg-white border border-slate-200 p-6 h-full transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md hover:border-[#063B9E]/30">
                <p className="text-xs font-semibold text-[#063B9E] tabular-nums">
                  {pillar.number}.
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#061B55] flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#F5B900] shrink-0" strokeWidth={2.6} />
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <Reveal delay={0.1}>
          <div className="mt-12 bg-[#F5F7FA] border border-slate-200 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-[#061B55]">
                Have a rental home, apartment block, or shop in Dunkwa-on-Offin?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Reach out for a clear discussion on management scope, inspections, and reporting frequency.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onQuickEnquiry('Property Management', 'Request Property Management Services')
              }
              className="bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-6 py-3 transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              Request Property Management Services
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
