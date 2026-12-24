import type { EnquiryType, PropertyListing, SiteSettings } from './types';

export const IMAGES = {
  heroVilla: '/src/assets/images/hero_modern_estate_1797999046367.jpg',
  landPlot: '/src/assets/images/property_land_plot_1797999046215.jpg',
  residentialHome: '/src/assets/images/property_residential_home_1797999047783.jpg',
  commercialPlaza: '/src/assets/images/property_commercial_plaza_1797999047605.jpg',
  propertyMgmt: '/src/assets/images/service_property_mgmt_1797999046373.jpg',
  projectMgmt: '/src/assets/images/service_project_mgmt_1797999048159.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'AB RESOURCES',
  slogan: 'Creativity, Quality & Excellent Service.',
  phone: '0555778319',
  whatsappNumber: '+233555778319',
  email: 'frankaboagye8777@gmail.com',
  location: 'Dunkwa-on-Offin, Ghana',
  heroHeadline: 'Your Trusted Partner in Real Estate and Property Management.',
  heroSubtext:
    'Discover opportunities, secure your investments and experience professional property services with AB RESOURCES.',
  aboutIntro:
    'AB RESOURCES is a real estate, property management, and project management firm based in Dunkwa-on-Offin, Ghana. We support individuals, families, businesses, and diaspora investors with clear documentation guidance, reliable asset supervision, and disciplined project coordination.',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
};

export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xrpkodva';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello AB RESOURCES, I visited your website and would like to enquire about your real estate services.';

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanNumber = phoneDigits.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function formatGhs(amount: number, transactionType?: 'Buy' | 'Rent'): string {
  const formatted = new Intl.NumberFormat('en-GH', {
    maximumFractionDigits: 0,
  }).format(amount);
  return transactionType === 'Rent' ? `GH₵ ${formatted} / yr` : `GH₵ ${formatted}`;
}

export const ENQUIRY_TYPES: EnquiryType[] = [
  'Buying Land',
  'Selling Land',
  'Buying Property',
  'Selling Property',
  'Property Management',
  'Project Management',
  'General Enquiry',
];

export const VALIDATION_PATTERNS = {
  email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  phone: /^[0-9+()\-\s]{7,30}$/,
  id: /^[a-zA-Z0-9_\-]+$/,
  imageUrl: /^(\/[^/]|https:\/\/).+/,
  httpsUrl: /^https:\/\/.+/,
} as const;

export const PRICE_RANGES = [
  { label: 'Any price', value: 'all' },
  { label: 'Under GH₵ 150,000', value: '0-150000' },
  { label: 'GH₵ 150,000 – 500,000', value: '150000-500000' },
  { label: 'GH₵ 500,000 – 1,500,000', value: '500000-1500000' },
  { label: 'Above GH₵ 1,500,000', value: '1500000-999999999' },
] as const;

export interface ServiceDefinition {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  details: string[];
  enquiryType: EnquiryType;
  targetRoute?: 'property-management' | 'project-management' | 'contact';
  imageUrl: string;
}

export const CORE_SERVICES: ServiceDefinition[] = [
  {
    id: 'property-management',
    number: '01',
    title: 'Property Management',
    shortDescription:
      'End-to-end supervision, tenant coordination, rent follow-up, maintenance oversight, and clear owner reporting for residential and commercial assets.',
    details: [
      'Routine physical inspections with documented updates',
      'Tenant onboarding, communication, and lease coordination',
      'Structured rent collection tracking and arrears follow-up',
      'Vetted maintenance vendor supervision and cost checks',
    ],
    enquiryType: 'Property Management',
    targetRoute: 'property-management',
    imageUrl: IMAGES.propertyMgmt,
  },
  {
    id: 'land-sales',
    number: '02',
    title: 'Land Sales and Acquisition',
    shortDescription:
      'Structured guidance for buying and selling residential, commercial, and agricultural plots in Dunkwa-on-Offin and across Ghana.',
    details: [
      'Site visits, boundary confirmation, and layout review',
      'Guided due diligence alongside legal and survey professionals',
      'Listing representation for verified landowners',
      'Support for local buyers and Ghanaians abroad',
    ],
    enquiryType: 'Buying Land',
    imageUrl: IMAGES.landPlot,
  },
  {
    id: 'residential-sales',
    number: '03',
    title: 'Residential Property Sales',
    shortDescription:
      'Assistance purchasing or marketing detached homes, apartments, and family compounds tailored to your budget and location needs.',
    details: [
      'Curated property tours and market-grounded comparisons',
      'Transparent offer, negotiation, and closing coordination',
      'Seller marketing across web and direct buyer channels',
      'Post-purchase transition and management options',
    ],
    enquiryType: 'Buying Property',
    imageUrl: IMAGES.residentialHome,
  },
  {
    id: 'commercial-sales',
    number: '04',
    title: 'Commercial Property Sales',
    shortDescription:
      'Strategic acquisition and leasing advisory for retail plazas, office spaces, warehouses, and mixed-use income properties.',
    details: [
      'Accessibility, frontage, and foot-traffic assessments',
      'Tenant-mix and commercial suitability planning',
      'Confidential marketing for commercial owners',
      'Ongoing facility supervision post-acquisition',
    ],
    enquiryType: 'Buying Property',
    imageUrl: IMAGES.commercialPlaza,
  },
  {
    id: 'project-management',
    number: '05',
    title: 'Real Estate Project Management',
    shortDescription:
      'Practical oversight for new builds, renovations, and phased developments—aligning contractors, timelines, quality checks, and budgets.',
    details: [
      'Milestone scheduling and site progress monitoring',
      'Contractor coordination and quality inspection walkthroughs',
      'Budget tracking against approved work scopes',
      'Regular photo-backed progress reports for owners',
    ],
    enquiryType: 'Project Management',
    targetRoute: 'project-management',
    imageUrl: IMAGES.projectMgmt,
  },
  {
    id: 'investment-consultancy',
    number: '06',
    title: 'Property Investment Consultancy',
    shortDescription:
      'Objective real estate advisory helping investors evaluate land banking, rental yield potential, development feasibility, and exit timing.',
    details: [
      'Local market context for Dunkwa-on-Offin and growth corridors',
      'Risk-aware acquisition planning and phasing advice',
      'Buy-to-let vs. resale positioning consultations',
      'Coordinated introductions to surveyors and legal counsel',
    ],
    enquiryType: 'General Enquiry',
    imageUrl: IMAGES.heroVilla,
  },
];

export const CORE_VALUES = [
  {
    title: 'Integrity',
    description: 'Honest representation on property condition, documentation status, and pricing expectations.',
  },
  {
    title: 'Transparency',
    description: 'Clear updates, written scopes of work, and open communication at every stage of a transaction.',
  },
  {
    title: 'Professionalism',
    description: 'Disciplined follow-through, punctual site inspections, and respectful client service.',
  },
  {
    title: 'Customer Satisfaction',
    description: 'Solutions shaped around each buyer, seller, landlord, or diaspora investor.',
  },
  {
    title: 'Excellence',
    description: 'High standards across property marketing, tenant handling, and construction oversight.',
  },
  {
    title: 'Accountability',
    description: 'Taking ownership of every report, inspection checklist, and coordination milestone.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Professional service',
    description: 'Structured guidance from initial consultation through inspection, negotiation, and handover.',
  },
  {
    title: 'Client-focused solutions',
    description: 'Tailored options whether you are acquiring a single plot, renting out a home, or building remotely.',
  },
  {
    title: 'Transparent communication',
    description: 'Straightforward phone, WhatsApp, and email updates with zero hidden promises.',
  },
  {
    title: 'Commitment to quality',
    description: 'Careful attention to site standards, maintenance contractors, and accurate property presentation.',
  },
  {
    title: 'Reliable property management',
    description: 'Consistent tenant supervision, rent coordination, and documented owner reporting.',
  },
  {
    title: 'Customer satisfaction',
    description: 'Long-term relationships built on trust, local Dunkwa-on-Offin knowledge, and dependable service.',
  },
];

/**
 * Clearly identified SAMPLE listings shown ONLY until verified listings are published
 * in Firestore by the business owner via the Administrator Dashboard.
 */
export const SAMPLE_LISTINGS: PropertyListing[] = [
  {
    id: 'sample-land-dunkwa',
    title: 'Sample Residential Plot — Serviced Layout',
    location: 'Dunkwa-on-Offin (Sample Zone)',
    priceGhs: 85000,
    propertyType: 'Land',
    transactionType: 'Buy',
    availability: 'Available',
    bedrooms: 0,
    bathrooms: 0,
    landSize: '100 × 70 ft (Sample)',
    description:
      'Illustrative sample listing demonstrating how surveyed residential plots appear on AB RESOURCES. Actual verified plots, site plans, and pricing are published by the administrator.',
    imageUrl: IMAGES.landPlot,
    featured: true,
    isSample: true,
    createdBy: 'sample',
  },
  {
    id: 'sample-residence-4bed',
    title: 'Sample 4-Bedroom Executive Residence',
    location: 'Dunkwa-on-Offin (Sample Zone)',
    priceGhs: 1450000,
    propertyType: 'Residential',
    transactionType: 'Buy',
    availability: 'Available',
    bedrooms: 4,
    bathrooms: 4,
    landSize: '100 × 80 ft (Sample)',
    description:
      'Illustrative sample listing illustrating a detached family home layout with compound parking and balcony space. Replace this entry with verified owner inventory in the Admin Dashboard.',
    imageUrl: IMAGES.residentialHome,
    featured: true,
    isSample: true,
    createdBy: 'sample',
  },
  {
    id: 'sample-commercial-plaza',
    title: 'Sample Commercial Retail & Office Space',
    location: 'Central Corridor, Ghana (Sample)',
    priceGhs: 180000,
    propertyType: 'Commercial',
    transactionType: 'Rent',
    availability: 'Available',
    bedrooms: 0,
    bathrooms: 2,
    landSize: '240 sqm Suite (Sample)',
    description:
      'Illustrative sample commercial listing showcasing office and retail space rentals with parking access. Contact AB RESOURCES to discuss verified commercial requirements.',
    imageUrl: IMAGES.commercialPlaza,
    featured: true,
    isSample: true,
    createdBy: 'sample',
  },
  {
    id: 'sample-apartment-mgmt',
    title: 'Sample Managed Apartment Units',
    location: 'Dunkwa-on-Offin (Sample Zone)',
    priceGhs: 28000,
    propertyType: 'Residential',
    transactionType: 'Rent',
    availability: 'Under Offer',
    bedrooms: 2,
    bathrooms: 2,
    landSize: '95 sqm Unit (Sample)',
    description:
      'Illustrative sample listing representing managed multi-unit residential rentals. Verified availability and lease terms are updated directly by AB RESOURCES.',
    imageUrl: IMAGES.propertyMgmt,
    featured: false,
    isSample: true,
    createdBy: 'sample',
  },
];

export const SITE_ASSET_CHOICES = [
  { label: 'Executive Villa (Twilight)', url: IMAGES.heroVilla },
  { label: 'Surveyed Land Plots (Aerial)', url: IMAGES.landPlot },
  { label: 'Modern 4-Bedroom House', url: IMAGES.residentialHome },
  { label: 'Commercial Office Plaza', url: IMAGES.commercialPlaza },
  { label: 'Managed Apartment Courtyard', url: IMAGES.propertyMgmt },
  { label: 'Construction Project Site', url: IMAGES.projectMgmt },
];
