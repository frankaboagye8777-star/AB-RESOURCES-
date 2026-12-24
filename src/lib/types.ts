export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'properties'
  | 'property-management'
  | 'project-management'
  | 'contact'
  | 'admin';

export type PropertyType = 'Land' | 'Residential' | 'Commercial' | 'Mixed-Use';
export type TransactionType = 'Buy' | 'Rent';
export type AvailabilityStatus = 'Available' | 'Under Offer' | 'Sold' | 'Rented';

export interface PropertyListing {
  id: string;
  title: string;
  location: string;
  priceGhs: number;
  propertyType: PropertyType;
  transactionType: TransactionType;
  availability: AvailabilityStatus;
  bedrooms: number;
  bathrooms: number;
  landSize: string;
  description: string;
  imageUrl: string;
  featured: boolean;
  isSample: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EnquiryType =
  | 'Buying Land'
  | 'Selling Land'
  | 'Buying Property'
  | 'Selling Property'
  | 'Property Management'
  | 'Project Management'
  | 'General Enquiry';

export type EnquiryStatus = 'New' | 'In Review' | 'Contacted' | 'Closed';

export interface CustomerEnquiry {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  enquiryType: EnquiryType;
  preferredLocation: string;
  budget: string;
  message: string;
  propertyRef: string;
  status: EnquiryStatus;
  adminNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string;
  serviceUsed: string;
  quote: string;
  published: boolean;
  createdBy: string;
  createdAt?: unknown;
}

export interface SiteSettings {
  companyName: string;
  slogan: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  location: string;
  heroHeadline: string;
  heroSubtext: string;
  aboutIntro: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  updatedAt?: unknown;
}

export interface PropertySearchFilter {
  propertyType: string;
  location: string;
  priceRange: string;
  transactionType: string;
  availability: string;
  query: string;
}
