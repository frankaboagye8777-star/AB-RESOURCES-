import { Check, MessageCircle } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { GoldRule, Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl, IMAGES } from '../lib/constants';
import type { SiteSettings } from '../lib/types';

interface ProjectManagementPageProps {
  settings: SiteSettings;
}

const PROJECT_PILLARS = [
  {
    number: '01',
    title: 'Project Planning',
    description:
      'Aligning scope, phasing, material schedules, and realistic site timelines before major capital is committed.',
  },
  {
    number: '02',
    title: 'Project Coordination',
    description:
      'Serving as the central point of contact linking owners, architects, surveyors, suppliers, and site teams.',
  },
  {
    number: '03',
    title: 'Progress Monitoring',
    description:
      'Frequent site walkthroughs tracking work completed against agreed build milestones and flagging delays early.',
  },
  {
    number: '04',
    title: 'Contractor Coordination',
    description:
      'Coordinating masons, carpenters, electricians, plumbers, and finishing teams so work sequences stay disciplined.',
  },
  {
    number: '05',
    title: 'Budget Monitoring',
    description:
      'Tracking material purchases, labor disbursements, and scope variations to protect your target build budget.',
  },
  {
    number: '06',
    title: 'Project Reporting',
    description:
      'Clear milestone updates with progress photographs and practical next-step summaries—ideal for diaspora clients.',
  },
];

export function ProjectManagementPage({ settings }: ProjectManagementPageProps) {
  const waMsg =
    'Hello AB RESOURCES, I would like to enquire about Real Estate Project Management for my construction project.';

  return (
    <div>
      <section className="bg-[#061B55] text-white py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <Reveal immediate delay={0.04} y={12}>
              <p className="text-xs font-semibold text-[#F5B900] flex items-center gap-2.5">
                <GoldRule immediate />
                <span>Project Management</span>
              </p>
            </Reveal>
            <Reveal immediate delay={0.12} y={18}>
              <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight">
                Disciplined Oversight for Construction &amp; Development Projects.
              </h1>
            </Reveal>
            <Reveal immediate delay={0.2} y={14}>
              <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
                Whether building a family residence, commercial plaza, or phased renovation, AB RESOURCES coordinates schedules, contractors, budgets, and transparent progress reporting.
              </p>
            </Reveal>
            <Reveal immediate delay={0.28} y={12}>
              <div className="mt-8">
                <a
                  href={buildWhatsAppUrl(settings.whatsappNumber, waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#F5B900] hover:bg-[#DDA700] text-[#061B55] text-sm font-bold px-6 py-3.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Discuss Your Project on WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal immediate delay={0.18} y={16} className="lg:col-span-5">
            <div className="aspect-[4/3] border border-white/15 overflow-hidden group">
              <SafeImage
                src={IMAGES.projectMgmt}
                alt="Organized residential building construction site with blueprints"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <Reveal>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
            How We Keep Projects on Track
          </h2>
        </Reveal>
        <StaggerGroup className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.07}>
          {PROJECT_PILLARS.map((pillar) => (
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

        <Reveal delay={0.08} className="mt-16">
          <EnquiryForm
            defaultEnquiryType="Project Management"
            defaultSubject="Real Estate Project Management Enquiry"
            heading="SUBMIT A PROJECT ENQUIRY"
            subtext="Tell us about your build location, current stage, and timeline. Our team will review your requirements and reach out."
          />
        </Reveal>
      </section>
    </div>
  );
}
