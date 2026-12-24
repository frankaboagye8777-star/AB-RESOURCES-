import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check, MessageCircle, Search } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import {
  EASE_ARCHITECTURAL,
  GoldRule,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../components/MotionPrimitives';
import { PropertyCard } from '../components/PropertyCard';
import { SafeImage } from '../components/SafeImage';
import {
  buildWhatsAppUrl,
  CORE_SERVICES,
  DEFAULT_WHATSAPP_MESSAGE,
  IMAGES,
  PRICE_RANGES,
  WHY_CHOOSE_ITEMS,
} from '../lib/constants';
import type {
  EnquiryType,
  PageRoute,
  PropertyListing,
  PropertySearchFilter,
  SiteSettings,
  TestimonialItem,
} from '../lib/types';

interface HomePageProps {
  settings: SiteSettings;
  properties: PropertyListing[];
  usingSampleListings: boolean;
  testimonials: TestimonialItem[];
  onNavigate: (route: PageRoute) => void;
  onSearch: (filter: Partial<PropertySearchFilter>) => void;
  onViewProperty: (property: PropertyListing) => void;
  onEnquireProperty: (property: PropertyListing) => void;
  onQuickEnquiry: (type: EnquiryType, subject: string) => void;
}

export function HomePage({
  settings,
  properties,
  usingSampleListings,
  testimonials,
  onNavigate,
  onSearch,
  onViewProperty,
  onEnquireProperty,
  onQuickEnquiry,
}: HomePageProps) {
  const [propertyType, setPropertyType] = useState('all');
  const [location, setLocation] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [transactionType, setTransactionType] = useState('Buy');

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ['0%', '14%']);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1.02, 1.1]);

  const featuredProperties = properties.filter((p) => p.featured).slice(0, 3);
  const displayProperties = featuredProperties.length > 0 ? featuredProperties : properties.slice(0, 3);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (transactionType === 'Sell') {
      onQuickEnquiry('Selling Property', 'Sell my property or land');
      return;
    }
    onSearch({
      propertyType,
      location: location.trim(),
      priceRange,
      transactionType,
      availability: 'all',
      query: '',
    });
  };

  return (
    <div>
      {/* Hero Section with Parallax Background */}
      <section ref={heroRef} className="relative bg-[#061B55] overflow-hidden">
        <motion.div
          style={{ y: heroImageY, scale: heroImageScale }}
          className="absolute inset-0 will-change-transform"
        >
          <SafeImage
            src={IMAGES.heroVilla}
            alt="Contemporary executive residence at golden hour"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061B55]/92 via-[#061B55]/75 to-[#061B55]/35 pointer-events-none"
        />

        <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8 pt-20 pb-24 sm:pt-28 sm:pb-32">
          <div className="max-w-2xl">
            <Reveal immediate delay={0.05} y={14}>
              <p className="text-xs sm:text-sm font-semibold text-[#F5B900] tracking-wide flex items-center gap-3">
                <GoldRule immediate />
                <span>
                  {settings.location} · {settings.slogan}
                </span>
              </p>
            </Reveal>
            <Reveal immediate delay={0.14} y={20}>
              <h1 className="mt-4 text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-white leading-[1.1] tracking-tight">
                {settings.heroHeadline}
              </h1>
            </Reveal>
            <Reveal immediate delay={0.24} y={16}>
              <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {settings.heroSubtext}
              </p>
            </Reveal>

            {/* Primary & Secondary Hero Actions */}
            <Reveal immediate delay={0.34} y={14}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_ARCHITECTURAL }}
                  onClick={() => onNavigate('properties')}
                  className="inline-flex items-center gap-2 bg-[#F5B900] hover:bg-[#DDA700] text-[#061B55] text-sm font-bold px-6 py-3.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore Properties
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_ARCHITECTURAL }}
                  onClick={() => {
                    onSearch({ propertyType: 'Land', transactionType: 'Buy', availability: 'all', location: '', priceRange: 'all', query: '' });
                  }}
                  className="bg-[#063B9E] hover:bg-[#052F7E] text-white text-sm font-semibold px-5 py-3.5 border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Buy Land
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_ARCHITECTURAL }}
                  onClick={() => onQuickEnquiry('Selling Property', 'List my property for sale')}
                  className="bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-5 py-3.5 border border-white/30 backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sell Your Property
                </motion.button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="text-white hover:text-[#F5B900] text-sm font-semibold px-3 py-3.5 underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Contact Us
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Full-Width Property Search Strip */}
      <section className="relative z-10 -mt-10 px-5 sm:px-8">
        <motion.form
          onSubmit={handleSearchSubmit}
          aria-label="Search properties"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.42, ease: EASE_ARCHITECTURAL }}
          className="max-w-[1200px] mx-auto bg-white border border-slate-200 shadow-lg p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-2">
              <label htmlFor="home-tx" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Transaction
              </label>
              <select
                id="home-tx"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm text-[#061B55] bg-white focus:border-[#063B9E] focus:outline-none"
              >
                <option value="Buy">Buy</option>
                <option value="Rent">Rent</option>
                <option value="Sell">Sell</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="home-type" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Property Type
              </label>
              <select
                id="home-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm text-[#061B55] bg-white focus:border-[#063B9E] focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="Land">Land</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Mixed-Use">Mixed-Use</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="home-loc" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Location
              </label>
              <input
                id="home-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Dunkwa-on-Offin"
                className="w-full border border-slate-300 px-3 py-2.5 text-sm text-[#061B55] bg-white focus:border-[#063B9E] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="home-price" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Price Range (GH₵)
              </label>
              <select
                id="home-price"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm text-[#061B55] bg-white focus:border-[#063B9E] focus:outline-none"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold py-2.5 px-4 transition-colors cursor-pointer whitespace-nowrap h-[42px]"
              >
                <Search className="w-4 h-4" />
                {transactionType === 'Sell' ? 'List Property' : 'Search'}
              </button>
            </div>
          </div>
        </motion.form>
      </section>

      {/* Featured Properties */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-20 pb-16">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#063B9E] flex items-center gap-2.5">
                <GoldRule />
                <span>Property Marketplace</span>
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
                Featured Properties &amp; Land
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('properties')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#063B9E] hover:text-[#061B55] transition-colors cursor-pointer whitespace-nowrap"
            >
              View All Listings
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </Reveal>

        {usingSampleListings && (
          <Reveal delay={0.08}>
            <p className="mt-5 text-xs text-[#061B55] bg-[#F5B900]/15 border border-[#F5B900]/50 px-4 py-2.5 leading-relaxed">
              Currently displaying <strong>illustrative sample listings</strong> to preview the marketplace layout. Verified plots, homes, and pricing will appear here once published by AB RESOURCES in the Administrator Dashboard.
            </p>
          </Reveal>
        )}

        <StaggerGroup className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProperties.map((property) => (
            <StaggerItem key={property.id} className="h-full">
              <PropertyCard
                property={property}
                whatsappNumber={settings.whatsappNumber}
                onView={onViewProperty}
                onEnquire={onEnquireProperty}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* Asymmetric Core Services Section */}
      <section className="bg-[#F5F7FA] border-y border-slate-200/80 py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-w-3xl">
              <div>
                <p className="text-xs font-semibold text-[#063B9E] flex items-center gap-2.5">
                  <GoldRule />
                  <span>What We Do</span>
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
                  Real Estate, Property &amp; Project Services
                </h2>
              </div>
            </div>
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.07}>
            {CORE_SERVICES.map((service, idx) => (
              <StaggerItem
                key={service.id}
                className={idx === 0 || idx === 4 ? 'lg:col-span-2' : ''}
              >
                <div
                  className={`group bg-white border border-slate-200 flex flex-col h-full transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md hover:border-[#063B9E]/30 ${
                    idx === 0 || idx === 4 ? 'md:flex-row' : ''
                  }`}
                >
                  <div
                    className={`${
                      idx === 0 || idx === 4
                        ? 'md:w-2/5 aspect-[4/3] md:aspect-auto md:min-h-[260px]'
                        : 'aspect-[4/3]'
                    } bg-slate-100 shrink-0 overflow-hidden`}
                  >
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-xs font-semibold text-[#063B9E] tabular-nums">
                      {service.number}. Service
                    </p>
                    <h3 className="mt-1.5 text-xl font-bold text-[#061B55]">{service.title}</h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {service.shortDescription}
                    </p>
                    <div className="mt-auto pt-5 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (service.targetRoute === 'property-management') {
                            onNavigate('property-management');
                          } else if (service.targetRoute === 'project-management') {
                            onNavigate('project-management');
                          } else {
                            onQuickEnquiry(service.enquiryType, `Enquiry: ${service.title}`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#063B9E] hover:text-[#061B55] transition-colors cursor-pointer"
                      >
                        {service.targetRoute ? 'Learn More' : 'Request Service'}
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Why Choose AB RESOURCES */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#063B9E] flex items-center gap-2.5">
              <GoldRule />
              <span>Our Commitment</span>
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
              WHY CHOOSE AB RESOURCES?
            </h2>
            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              We focus on clear communication, practical local execution in Dunkwa-on-Offin, and dependable follow-through for both resident clients and Ghanaians investing from abroad.
            </p>
            <div className="mt-8 aspect-[4/3] bg-slate-100 overflow-hidden border border-slate-200 group">
              <SafeImage
                src={IMAGES.propertyMgmt}
                alt="Well-maintained managed residential courtyard"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
          </Reveal>

          <StaggerGroup className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8 pt-2" stagger={0.07}>
            {WHY_CHOOSE_ITEMS.map((item) => (
              <StaggerItem key={item.title} className="border-t border-slate-200 pt-5">
                <div className="flex items-center gap-2 text-[#061B55]">
                  <Check className="w-4 h-4 text-[#F5B900] shrink-0" strokeWidth={2.6} />
                  <h3 className="text-base font-bold">{item.title}</h3>
                </div>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Verified Customer Testimonials */}
      <section className="bg-[#F5F7FA] border-y border-slate-200/80 py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#063B9E] flex items-center gap-2.5">
                  <GoldRule />
                  <span>Client Feedback</span>
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#061B55] tracking-tight">
                  Client Testimonials
                </h2>
              </div>
            </div>
          </Reveal>

          {testimonials.length === 0 ? (
            <Reveal delay={0.1}>
              <div className="mt-8 bg-white border border-slate-200 p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <h3 className="text-lg font-bold text-[#061B55]">
                    Verified Client Reviews Coming Soon
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    AB RESOURCES only publishes genuine reviews from real clients. Have you worked with our team? We welcome your feedback, and verified testimonials can be added directly by the administrator.
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onQuickEnquiry('General Enquiry', 'Share client feedback')}
                  className="bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-5 py-3 transition-colors whitespace-nowrap cursor-pointer shrink-0"
                >
                  Share Feedback
                </motion.button>
              </div>
            </Reveal>
          ) : (
            <StaggerGroup className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <StaggerItem key={item.id} className="h-full">
                  <blockquote className="bg-white border border-slate-200 p-6 flex flex-col h-full">
                    <p className="text-sm text-slate-700 leading-relaxed flex-1">
                      “{item.quote}”
                    </p>
                    <footer className="mt-5 pt-4 border-t border-slate-100">
                      <p className="text-sm font-bold text-[#061B55]">{item.clientName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {[item.clientRole, item.serviceUsed].filter(Boolean).join(' · ')}
                      </p>
                    </footer>
                  </blockquote>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </div>
      </section>

      {/* Bottom Conversion Callout */}
      <section className="bg-[#063B9E] text-white">
        <Reveal>
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready to buy, sell, or manage a property in Ghana?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                Speak directly with AB RESOURCES in Dunkwa-on-Offin for transparent real estate guidance, site inspections, and dependable property oversight.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE_ARCHITECTURAL }}
                onClick={() => onNavigate('contact')}
                className="bg-[#F5B900] hover:bg-[#DDA700] text-[#061B55] text-sm font-bold px-6 py-3.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                Send an Enquiry
              </motion.button>
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE_ARCHITECTURAL }}
                href={buildWhatsAppUrl(settings.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-6 py-3.5 border border-white/30 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Us
              </motion.a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
