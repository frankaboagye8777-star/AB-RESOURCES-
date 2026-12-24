import { Bath, BedDouble, MapPin, Maximize2, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, formatGhs } from '../lib/constants';
import type { PropertyListing } from '../lib/types';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: PropertyListing;
  whatsappNumber: string;
  onView: (property: PropertyListing) => void;
  onEnquire: (property: PropertyListing) => void;
}

const AVAILABILITY_TEXT_COLOR: Record<PropertyListing['availability'], string> = {
  Available: 'text-[#15803D]',
  'Under Offer': 'text-[#B45309]',
  Sold: 'text-[#B91C1C]',
  Rented: 'text-[#063B9E]',
};

export function PropertyCard({
  property,
  whatsappNumber,
  onView,
  onEnquire,
}: PropertyCardProps) {
  const whatsappMessage = property.isSample
    ? `Hello AB RESOURCES, I saw the sample listing "${property.title}" on your website and would like to enquire about verified properties like this.`
    : `Hello AB RESOURCES, I am interested in "${property.title}" located at ${property.location} (${formatGhs(property.priceGhs, property.transactionType)}). Please share more details.`;

  return (
    <article className="group bg-white border border-slate-200 flex flex-col h-full transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-lg hover:border-[#063B9E]/30">
      <button
        type="button"
        onClick={() => onView(property)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left cursor-pointer"
      >
        <SafeImage
          src={property.imageUrl}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061B55]/50 via-transparent to-transparent pointer-events-none"
        />
        {property.isSample && (
          <span className="absolute top-3 left-3 bg-[#F5B900] text-[#061B55] text-xs font-bold px-2.5 py-1">
            Sample Listing
          </span>
        )}
        <span className="absolute bottom-3 left-3 text-white text-sm font-bold tabular-nums drop-shadow-sm">
          {formatGhs(property.priceGhs, property.transactionType)}
        </span>
      </button>

      <div className="p-5 flex flex-col flex-1">
        {/* Clean unboxed metadata line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-600">
          <span>{property.propertyType}</span>
          <span aria-hidden="true">·</span>
          <span>For {property.transactionType}</span>
          <span aria-hidden="true">·</span>
          <span className={AVAILABILITY_TEXT_COLOR[property.availability]}>
            {property.availability}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onView(property)}
          className="mt-2 text-left cursor-pointer"
        >
          <h3 className="text-lg font-bold text-[#061B55] group-hover:text-[#063B9E] transition-colors leading-snug line-clamp-2">
            {property.title}
          </h3>
        </button>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
          <MapPin className="w-4 h-4 text-[#063B9E] shrink-0" />
          <span className="truncate">{property.location}</span>
        </p>

        {/* Key specs */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700 tabular-nums">
          {property.bedrooms > 0 && (
            <span className="inline-flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5 text-slate-500" />
              {property.bedrooms} Bed
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="inline-flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-slate-500" />
              {property.bathrooms} Bath
            </span>
          )}
          {property.landSize && (
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
              {property.landSize}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto pt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onEnquire(property)}
            className="flex-1 bg-[#063B9E] text-white text-xs font-semibold py-2.5 px-3 hover:bg-[#061B55] transition-colors whitespace-nowrap cursor-pointer"
          >
            Contact Agent
          </button>
          <a
            href={buildWhatsAppUrl(whatsappNumber, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 border border-slate-300 text-[#061B55] hover:border-[#16A34A] hover:text-[#15803D] text-xs font-semibold py-2.5 px-3 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
