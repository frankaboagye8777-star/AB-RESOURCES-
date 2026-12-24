import { ArrowRight, Check } from 'lucide-react';
import { GoldRule, Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { CORE_VALUES, IMAGES } from '../lib/constants';
import type { PageRoute, SiteSettings } from '../lib/types';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  return (
    <div>
      {/* Header Band */}
      <section className="bg-[#061B55] text-white py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal immediate delay={0.04} y={12}>
            <p className="text-xs font-semibold text-[#F5B900] flex items-center gap-2.5">
              <GoldRule immediate />
              <span>About AB RESOURCES</span>
            </p>
          </Reveal>
          <Reveal immediate delay={0.12} y={18}>
            <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
              Built on Creativity, Quality &amp; Excellent Service.
            </h1>
          </Reveal>
          <Reveal immediate delay={0.2} y={14}>
            <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
              {settings.aboutIntro}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Company Overview */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <Reveal className="lg:col-span-6 flex flex-col justify-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
            Who We Are
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
            Operating from {settings.location}, AB RESOURCES provides practical real estate, land acquisition, property management, and construction project coordination services. Whether you live locally or are investing in Ghana from abroad, we act as your dependable eyes and ears on the ground.
          </p>
          <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
            We believe trustworthy real estate service starts with honest documentation checks, accurate presentation, realistic budgets, and open communication.
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="group inline-flex items-center gap-2 bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-6 py-3 transition-colors cursor-pointer"
            >
              Speak With Our Team
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="lg:col-span-6">
          <div className="aspect-[4/3] lg:h-full bg-slate-100 border border-slate-200 overflow-hidden group">
            <SafeImage
              src={IMAGES.residentialHome}
              alt="Modern residential real estate in Ghana"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          </div>
        </Reveal>
      </section>

      {/* Vision & Mission */}
      <section className="bg-[#F5F7FA] border-y border-slate-200/80 py-16">
        <StaggerGroup className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <StaggerItem>
            <div className="bg-white border border-slate-200 p-8 h-full">
              <p className="text-xs font-semibold text-[#063B9E]">01. Vision</p>
              <h2 className="mt-2 text-2xl font-bold text-[#061B55]">Our Vision</h2>
              <p className="mt-3 text-base text-slate-700 leading-relaxed">
                To become a trusted and recognised real estate and property management brand in Ghana and beyond.
              </p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="bg-white border border-slate-200 p-8 h-full">
              <p className="text-xs font-semibold text-[#063B9E]">02. Mission</p>
              <h2 className="mt-2 text-2xl font-bold text-[#061B55]">Our Mission</h2>
              <p className="mt-3 text-base text-slate-700 leading-relaxed">
                To provide reliable, transparent and professional real estate and project management services that protect investments and create value for our clients.
              </p>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </section>

      {/* Commitment & Core Values */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold text-[#063B9E] flex items-center gap-2.5">
            <GoldRule />
            <span>What Guides Us</span>
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
            Our Core Values &amp; Commitment to Clients
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Every property enquiry, site visit, lease renewal, and construction report is held to six clear principles.
          </p>
        </Reveal>

        <StaggerGroup className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10" stagger={0.07}>
          {CORE_VALUES.map((val, idx) => (
            <StaggerItem key={val.title} className="border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-[#063B9E] tabular-nums">
                0{idx + 1}.
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-[#061B55] flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F5B900] shrink-0" strokeWidth={2.6} />
                {val.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {val.description}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>
    </div>
  );
}
