import { AnimatePresence, motion } from 'framer-motion';
import { Bath, BedDouble, MapPin, Maximize2, MessageCircle, X } from 'lucide-react';
import { useEffect } from 'react';
import { buildWhatsAppUrl, formatGhs } from '../lib/constants';
import type { PropertyListing } from '../lib/types';
import { EASE_ARCHITECTURAL } from './MotionPrimitives';
import { SafeImage } from './SafeImage';

interface PropertyModalProps {
  property: PropertyListing | null;
  whatsappNumber: string;
  onClose: () => void;
  onEnquire: (property: PropertyListing) => void;
}

export function PropertyModal({
  property,
  whatsappNumber,
  onClose,
  onEnquire,
}: PropertyModalProps) {
  useEffect(() => {
    if (!property) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [property, onClose]);

  const whatsappMessage = property
    ? property.isSample
      ? `Hello AB RESOURCES, I saw the sample listing "${property.title}" and would like to discuss verified properties matching my needs.`
      : `Hello AB RESOURCES, I would like to request details and arrange an inspection for "${property.title}" in ${property.location} (${formatGhs(property.priceGhs, property.transactionType)}).`
    : '';

  return (
    <AnimatePresence>
      {property && (
        <motion.div
          key="property-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061B55]/70 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={property.title}
          onClick={onClose}
        >
          <motion.div
            key={property.id}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.26, ease: EASE_ARCHITECTURAL }}
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-slate-100">
              <SafeImage src={property.imageUrl} alt={property.title} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property details"
            className="absolute top-3 right-3 bg-white/95 text-[#061B55] hover:bg-white w-10 h-10 flex items-center justify-center cursor-pointer shadow"
          >
            <X className="w-5 h-5" />
          </button>
          {property.isSample && (
            <span className="absolute top-3 left-3 bg-[#F5B900] text-[#061B55] text-xs font-bold px-3 py-1">
              Sample Listing — Not Verified Inventory
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            <span>{property.propertyType}</span>
            <span aria-hidden="true">·</span>
            <span>For {property.transactionType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#063B9E]">{property.availability}</span>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h2 className="text-2xl font-bold text-[#061B55]">{property.title}</h2>
            <p className="text-xl font-extrabold text-[#063B9E] tabular-nums shrink-0">
              {formatGhs(property.priceGhs, property.transactionType)}
            </p>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="w-4 h-4 text-[#063B9E] shrink-0" />
            <span>{property.location}</span>
          </p>

          <div className="mt-6 py-4 border-y border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Property Type</p>
              <p className="font-semibold text-[#061B55] mt-0.5">{property.propertyType}</p>
            </div>
            {property.landSize && (
              <div>
                <p className="text-xs text-slate-500">Size / Dimensions</p>
                <p className="font-semibold text-[#061B55] mt-0.5 inline-flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-[#063B9E]" />
                  {property.landSize}
                </p>
              </div>
            )}
            {(property.bedrooms > 0 || property.bathrooms > 0) && (
              <div>
                <p className="text-xs text-slate-500">Layout</p>
                <p className="font-semibold text-[#061B55] mt-0.5 flex items-center gap-3 tabular-nums">
                  {property.bedrooms > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-[#063B9E]" />
                      {property.bedrooms} Bed
                    </span>
                  )}
                  {property.bathrooms > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Bath className="w-3.5 h-3.5 text-[#063B9E]" />
                      {property.bathrooms} Bath
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-[#061B55] mb-2">Overview</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnquire(property);
              }}
              className="flex-1 bg-[#063B9E] text-white text-sm font-semibold py-3 px-5 hover:bg-[#061B55] transition-colors cursor-pointer"
            >
              Contact Agent About This Listing
            </button>
            <a
              href={buildWhatsAppUrl(whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#16A34A] text-white text-sm font-semibold py-3 px-5 hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Enquiry
            </a>
          </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
