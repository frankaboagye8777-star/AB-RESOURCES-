import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { PageTransition } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { PropertyModal } from './components/PropertyModal';
import { WhatsAppFab } from './components/WhatsAppFab';
import { DEFAULT_SITE_SETTINGS, SAMPLE_LISTINGS } from './lib/constants';
import { auth, db, testFirestoreConnection } from './lib/firebase';
import type {
  EnquiryType,
  PageRoute,
  PropertyListing,
  PropertySearchFilter,
  SiteSettings,
  TestimonialItem,
} from './lib/types';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProjectManagementPage } from './pages/ProjectManagementPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyManagementPage } from './pages/PropertyManagementPage';
import { ServicesPage } from './pages/ServicesPage';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'properties',
  'property-management',
  'project-management',
  'contact',
  'admin',
];

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '').trim() as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

const DEFAULT_FILTER: PropertySearchFilter = {
  propertyType: 'all',
  location: '',
  priceRange: 'all',
  transactionType: 'all',
  availability: 'all',
  query: '',
};

export default function App() {
  const [route, setRoute] = useState<PageRoute>(getInitialRoute);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [properties, setProperties] = useState<PropertyListing[]>(SAMPLE_LISTINGS);
  const [usingSampleListings, setUsingSampleListings] = useState(true);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  const [filter, setFilter] = useState<PropertySearchFilter>(DEFAULT_FILTER);
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);
  const [contactPrefill, setContactPrefill] = useState<{
    enquiryType?: EnquiryType;
    subject?: string;
    location?: string;
    propertyRef?: string;
  }>({});

  const navigate = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.history.replaceState(null, '', `#${nextRoute}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(getInitialRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Auth readiness & Firestore startup connectivity check
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadProperties = useCallback(async () => {
    setLoadingProperties(true);
    try {
      const snap = await getDocs(query(collection(db, 'properties'), limit(50)));
      if (snap.empty) {
        setProperties(SAMPLE_LISTINGS);
        setUsingSampleListings(true);
      } else {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PropertyListing, 'id'>),
        }));
        setProperties(items);
        setUsingSampleListings(items.every((item) => item.isSample));
      }
    } catch {
      // Fall back honestly to clearly-labeled sample listings if Firestore read fails
      setProperties(SAMPLE_LISTINGS);
      setUsingSampleListings(true);
    } finally {
      setLoadingProperties(false);
    }
  }, []);

  const loadTestimonials = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(collection(db, 'testimonials'), where('published', '==', true), limit(20)),
      );
      setTestimonials(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TestimonialItem, 'id'>),
        })),
      );
    } catch {
      setTestimonials([]);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'site_settings', 'main'));
      if (snap.exists()) {
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) });
      }
    } catch {
      // Keep default verified AB RESOURCES business details
    }
  }, []);

  useEffect(() => {
    void loadProperties();
    void loadTestimonials();
    void loadSettings();
  }, [loadProperties, loadTestimonials, loadSettings]);

  const handleSearchFromHome = (partial: Partial<PropertySearchFilter>) => {
    setFilter({ ...DEFAULT_FILTER, ...partial });
    navigate('properties');
  };

  const handleEnquireProperty = (property: PropertyListing) => {
    const enquiryType: EnquiryType =
      property.propertyType === 'Land' ? 'Buying Land' : 'Buying Property';
    setContactPrefill({
      enquiryType,
      subject: `Enquiry regarding ${property.title}`,
      location: property.location,
      propertyRef: property.title,
    });
    navigate('contact');
  };

  const handleQuickEnquiry = (enquiryType: EnquiryType, subject: string) => {
    setContactPrefill({ enquiryType, subject, location: '', propertyRef: '' });
    navigate('contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col bg-white text-[#061B55]">
          <Navbar currentRoute={route} onNavigate={navigate} />

          <main className="flex-1 overflow-x-clip">
            <AnimatePresence mode="wait">
              <PageTransition routeKey={route}>
                {route === 'home' && (
                  <HomePage
                    settings={settings}
                    properties={properties}
                    usingSampleListings={usingSampleListings}
                    testimonials={testimonials}
                    onNavigate={navigate}
                    onSearch={handleSearchFromHome}
                    onViewProperty={setSelectedProperty}
                    onEnquireProperty={handleEnquireProperty}
                    onQuickEnquiry={handleQuickEnquiry}
                  />
                )}

                {route === 'about' && (
                  <AboutPage settings={settings} onNavigate={navigate} />
                )}

                {route === 'services' && (
                  <ServicesPage
                    settings={settings}
                    onNavigate={navigate}
                    onQuickEnquiry={handleQuickEnquiry}
                  />
                )}

                {route === 'properties' && (
                  <PropertiesPage
                    settings={settings}
                    properties={properties}
                    loading={loadingProperties}
                    usingSampleListings={usingSampleListings}
                    filter={filter}
                    onFilterChange={setFilter}
                    onViewProperty={setSelectedProperty}
                    onEnquireProperty={handleEnquireProperty}
                  />
                )}

                {route === 'property-management' && (
                  <PropertyManagementPage
                    settings={settings}
                    onQuickEnquiry={handleQuickEnquiry}
                  />
                )}

                {route === 'project-management' && (
                  <ProjectManagementPage settings={settings} />
                )}

                {route === 'contact' && (
                  <ContactPage settings={settings} prefill={contactPrefill} />
                )}

                {route === 'admin' && (
                  <AdminDashboard
                    user={user}
                    authReady={authReady}
                    settings={settings}
                    onPropertiesUpdated={() => void loadProperties()}
                    onSettingsUpdated={setSettings}
                    onTestimonialsUpdated={() => void loadTestimonials()}
                  />
                )}
              </PageTransition>
            </AnimatePresence>
          </main>

          <Footer settings={settings} onNavigate={navigate} />
          <WhatsAppFab whatsappNumber={settings.whatsappNumber} />

          <PropertyModal
            property={selectedProperty}
            whatsappNumber={settings.whatsappNumber}
            onClose={() => setSelectedProperty(null)}
            onEnquire={handleEnquireProperty}
          />
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
