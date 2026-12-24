import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../lib/constants';
import type { EnquiryType, SiteSettings } from '../lib/types';

interface ContactPageProps {
  settings: SiteSettings;
  prefill?: {
    enquiryType?: EnquiryType;
    subject?: string;
    location?: string;
    propertyRef?: string;
  };
}

export function ContactPage({ settings, prefill }: ContactPageProps) {
  return (
    <div>
      <section className="bg-[#061B55] text-white py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <p className="text-xs font-semibold text-[#F5B900]">Contact Us</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Talk to AB RESOURCES
          </h1>
          <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
            Call, send a WhatsApp message, email us directly, or complete the enquiry form below. We respond promptly to both local and international clients.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Direct contact details & map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F5F7FA] border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#061B55]">{settings.companyName}</h2>
              <p className="text-xs font-medium text-[#063B9E] mt-1">{settings.slogan}</p>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#063B9E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#061B55]">Office Location</p>
                  <p className="mt-0.5">{settings.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#063B9E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#061B55]">Telephone</p>
                  <a
                    href={`tel:${settings.phone}`}
                    className="mt-0.5 block font-semibold text-[#063B9E] hover:underline tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#063B9E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#061B55]">Email Address</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-0.5 block font-semibold text-[#063B9E] hover:underline break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3">
              <a
                href={`tel:${settings.phone}`}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#061B55] hover:bg-[#063B9E] text-white text-sm font-semibold py-3 px-4 transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </a>
              <a
                href={buildWhatsAppUrl(settings.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold py-3 px-4 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Dunkwa-on-Offin Google Map Embed */}
          <div className="bg-white border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#061B55]">
                Dunkwa-on-Offin, Ghana
              </span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Dunkwa-on-Offin,+Ghana"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#063B9E] hover:underline"
              >
                Open in Google Maps
              </a>
            </div>
            <iframe
              title="Map showing Dunkwa-on-Offin, Ghana"
              src="https://maps.google.com/maps?q=Dunkwa-on-Offin,Ghana&t=&z=13&ie=UTF8&iwloc=&output=embed"
              className="w-full h-64 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Full Enquiry Form */}
        <div className="lg:col-span-7">
          <EnquiryForm
            defaultEnquiryType={prefill?.enquiryType || 'General Enquiry'}
            defaultSubject={prefill?.subject || ''}
            defaultLocation={prefill?.location || ''}
            defaultPropertyRef={prefill?.propertyRef || ''}
          />
        </div>
      </section>
    </div>
  );
}
