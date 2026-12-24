import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Inbox,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Pencil,
  Plus,
  Settings,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import {
  buildWhatsAppUrl,
  formatGhs,
  SITE_ASSET_CHOICES,
  VALIDATION_PATTERNS,
} from '../lib/constants';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  INITIAL_ADMIN_EMAIL,
  OperationType,
  storage,
} from '../lib/firebase';
import type {
  AvailabilityStatus,
  CustomerEnquiry,
  EnquiryStatus,
  PropertyListing,
  PropertyType,
  SiteSettings,
  TestimonialItem,
  TransactionType,
} from '../lib/types';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  settings: SiteSettings;
  onPropertiesUpdated: () => void;
  onSettingsUpdated: (next: SiteSettings) => void;
  onTestimonialsUpdated: () => void;
}

type AdminTab = 'listings' | 'enquiries' | 'testimonials' | 'settings';

function makeDocId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

interface PropertyFormState {
  title: string;
  location: string;
  priceGhs: string;
  propertyType: PropertyType;
  transactionType: TransactionType;
  availability: AvailabilityStatus;
  bedrooms: string;
  bathrooms: string;
  landSize: string;
  description: string;
  imageUrl: string;
  featured: boolean;
  isSample: boolean;
}

const EMPTY_PROPERTY_FORM: PropertyFormState = {
  title: '',
  location: 'Dunkwa-on-Offin, Ghana',
  priceGhs: '',
  propertyType: 'Land',
  transactionType: 'Buy',
  availability: 'Available',
  bedrooms: '0',
  bathrooms: '0',
  landSize: '',
  description: '',
  imageUrl: SITE_ASSET_CHOICES[1].url,
  featured: true,
  isSample: false,
};

export function AdminDashboard({
  user,
  authReady,
  settings,
  onPropertiesUpdated,
  onSettingsUpdated,
  onTestimonialsUpdated,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('listings');
  const [isAdminVerified, setIsAdminVerified] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Dashboard data
  const [listings, setListings] = useState<PropertyListing[]>([]);
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Property editor state
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [propForm, setPropForm] = useState<PropertyFormState>(EMPTY_PROPERTY_FORM);
  const [savingProp, setSavingProp] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeletePropId, setConfirmDeletePropId] = useState<string | null>(null);

  // Enquiry state
  const [enquiryFilter, setEnquiryFilter] = useState<EnquiryStatus | 'All'>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteEnqId, setConfirmDeleteEnqId] = useState<string | null>(null);

  // Testimonial state
  const [testForm, setTestForm] = useState({
    clientName: '',
    clientRole: '',
    serviceUsed: '',
    quote: '',
    published: true,
  });
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  // Settings state
  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  const showNotice = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 5000);
  }, []);

  // Verify admin privileges strictly against email_verified OR /admins/{uid}
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsAdminVerified(false);
      setCheckingRole(false);
      return;
    }

    let cancelled = false;
    setCheckingRole(true);
    (async () => {
      try {
        if (
          user.email?.toLowerCase() === INITIAL_ADMIN_EMAIL.toLowerCase() &&
          user.emailVerified
        ) {
          if (!cancelled) setIsAdminVerified(true);
          return;
        }
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        if (!cancelled) setIsAdminVerified(adminSnap.exists());
      } catch {
        if (!cancelled) setIsAdminVerified(false);
      } finally {
        if (!cancelled) setCheckingRole(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const loadDashboardData = useCallback(async () => {
    if (!isAdminVerified) return;
    setLoadingData(true);
    try {
      const [propsSnap, enqSnap, testSnap, healthRes] = await Promise.all([
        getDocs(query(collection(db, 'properties'), orderBy('updatedAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'), limit(50))),
        fetch('/api/health').catch(() => null),
      ]);

      setListings(
        propsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PropertyListing, 'id'>),
        })),
      );
      const enqItems = enqSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CustomerEnquiry, 'id'>),
      }));
      setEnquiries(enqItems);
      setNoteDrafts(
        Object.fromEntries(enqItems.map((e) => [e.id, e.adminNote || ''])),
      );
      setTestimonials(
        testSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TestimonialItem, 'id'>),
        })),
      );

      if (healthRes && healthRes.ok) {
        const health = (await healthRes.json()) as { emailNotificationsConfigured?: boolean };
        setEmailConfigured(Boolean(health.emailNotificationsConfigured));
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
      } catch {
        showNotice('err', 'Could not load dashboard data. Please check permissions and retry.');
      }
    } finally {
      setLoadingData(false);
    }
  }, [isAdminVerified, showNotice]);

  useEffect(() => {
    if (isAdminVerified) {
      void loadDashboardData();
    }
  }, [isAdminVerified, loadDashboardData]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in could not be completed.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdminVerified(false);
  };

  // Property Image Upload to Firebase Storage
  const handleImageFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotice('err', 'Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showNotice('err', 'Image must be smaller than 5 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60);
      const storageRef = ref(storage, `properties/${Date.now()}_${safeName}`);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      setPropForm((prev) => ({ ...prev, imageUrl: downloadUrl }));
      showNotice('ok', 'Image uploaded to Firebase Storage.');
    } catch {
      showNotice(
        'err',
        'Image upload failed. Ensure Firebase Storage is enabled in your Firebase Console, or select a preset/HTTPS image URL.',
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveProperty = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const priceNum = Number(propForm.priceGhs);
    if (propForm.title.trim().length < 3) {
      showNotice('err', 'Title must be at least 3 characters.');
      return;
    }
    if (propForm.location.trim().length < 2) {
      showNotice('err', 'Please enter a valid location.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0 || priceNum > 1000000000) {
      showNotice('err', 'Please enter a valid price in Ghana Cedis (GH₵).');
      return;
    }
    if (propForm.description.trim().length < 10) {
      showNotice('err', 'Description must be at least 10 characters.');
      return;
    }
    if (!VALIDATION_PATTERNS.imageUrl.test(propForm.imageUrl.trim())) {
      showNotice('err', 'Image URL must start with https:// or be a built-in site image.');
      return;
    }

    setSavingProp(true);
    const id = editingPropertyId || makeDocId('prop');
    const fields = {
      title: propForm.title.trim().slice(0, 140),
      location: propForm.location.trim().slice(0, 120),
      priceGhs: priceNum,
      propertyType: propForm.propertyType,
      transactionType: propForm.transactionType,
      availability: propForm.availability,
      bedrooms: Math.max(0, Math.min(50, Number(propForm.bedrooms) || 0)),
      bathrooms: Math.max(0, Math.min(50, Number(propForm.bathrooms) || 0)),
      landSize: propForm.landSize.trim().slice(0, 80),
      description: propForm.description.trim().slice(0, 2000),
      imageUrl: propForm.imageUrl.trim().slice(0, 600),
      featured: propForm.featured,
      isSample: propForm.isSample,
    };

    try {
      if (editingPropertyId) {
        await updateDoc(doc(db, 'properties', id), {
          ...fields,
          updatedAt: serverTimestamp(),
        });
        showNotice('ok', 'Property listing updated.');
      } else {
        await setDoc(doc(db, 'properties', id), {
          ...fields,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('ok', 'New property listing published.');
      }
      setShowPropertyForm(false);
      setEditingPropertyId(null);
      setPropForm(EMPTY_PROPERTY_FORM);
      await loadDashboardData();
      onPropertiesUpdated();
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          editingPropertyId ? OperationType.UPDATE : OperationType.CREATE,
          `properties/${id}`,
        );
      } catch {
        showNotice('err', 'Could not save listing. Check field values and permissions.');
      }
    } finally {
      setSavingProp(false);
    }
  };

  const handleEditProperty = (p: PropertyListing) => {
    setEditingPropertyId(p.id);
    setPropForm({
      title: p.title,
      location: p.location,
      priceGhs: String(p.priceGhs),
      propertyType: p.propertyType,
      transactionType: p.transactionType,
      availability: p.availability,
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms),
      landSize: p.landSize,
      description: p.description,
      imageUrl: p.imageUrl,
      featured: p.featured,
      isSample: p.isSample,
    });
    setShowPropertyForm(true);
  };

  const handleQuickAvailability = async (id: string, availability: AvailabilityStatus) => {
    try {
      await updateDoc(doc(db, 'properties', id), {
        availability,
        updatedAt: serverTimestamp(),
      });
      setListings((prev) => prev.map((item) => (item.id === id ? { ...item, availability } : item)));
      onPropertiesUpdated();
      showNotice('ok', `Status updated to ${availability}.`);
    } catch {
      showNotice('err', 'Failed to update listing status.');
    }
  };

  const handleDeleteProperty = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'properties', id));
      setListings((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeletePropId(null);
      onPropertiesUpdated();
      showNotice('ok', 'Listing removed.');
    } catch {
      showNotice('err', 'Could not delete listing.');
    }
  };

  const handleUpdateEnquiry = async (id: string, status: EnquiryStatus, adminNote: string) => {
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status,
        adminNote: adminNote.slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status, adminNote } : item)),
      );
      showNotice('ok', 'Enquiry updated.');
    } catch {
      showNotice('err', 'Could not update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteEnqId(null);
      showNotice('ok', 'Enquiry deleted.');
    } catch {
      showNotice('err', 'Could not delete enquiry.');
    }
  };

  const handleAddTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (testForm.clientName.trim().length < 2 || testForm.quote.trim().length < 10) {
      showNotice('err', 'Enter the client name and a genuine quote (at least 10 characters).');
      return;
    }

    setSavingTestimonial(true);
    const id = makeDocId('test');
    try {
      await setDoc(doc(db, 'testimonials', id), {
        clientName: testForm.clientName.trim().slice(0, 120),
        clientRole: testForm.clientRole.trim().slice(0, 120),
        serviceUsed: testForm.serviceUsed.trim().slice(0, 120),
        quote: testForm.quote.trim().slice(0, 1000),
        published: testForm.published,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setTestForm({ clientName: '', clientRole: '', serviceUsed: '', quote: '', published: true });
      await loadDashboardData();
      onTestimonialsUpdated();
      showNotice('ok', 'Testimonial saved.');
    } catch {
      showNotice('err', 'Could not save testimonial.');
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleToggleTestimonial = async (item: TestimonialItem) => {
    try {
      await updateDoc(doc(db, 'testimonials', item.id), { published: !item.published });
      setTestimonials((prev) =>
        prev.map((t) => (t.id === item.id ? { ...t, published: !t.published } : t)),
      );
      onTestimonialsUpdated();
    } catch {
      showNotice('err', 'Could not update testimonial visibility.');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      onTestimonialsUpdated();
      showNotice('ok', 'Testimonial deleted.');
    } catch {
      showNotice('err', 'Could not delete testimonial.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    const urlFields = [
      siteForm.facebookUrl,
      siteForm.instagramUrl,
      siteForm.linkedinUrl,
      siteForm.youtubeUrl,
      siteForm.tiktokUrl,
    ];
    for (const u of urlFields) {
      if (u.trim() && !VALIDATION_PATTERNS.httpsUrl.test(u.trim())) {
        showNotice('err', 'Social media URLs must start with https:// (or be left blank).');
        return;
      }
    }

    setSavingSettings(true);
    const sanitized: SiteSettings = {
      companyName: siteForm.companyName.trim().slice(0, 100),
      slogan: siteForm.slogan.trim().slice(0, 160),
      phone: siteForm.phone.trim().slice(0, 30),
      whatsappNumber: siteForm.whatsappNumber.replace(/[^0-9+]/g, '').slice(0, 25),
      email: siteForm.email.trim().slice(0, 160),
      location: siteForm.location.trim().slice(0, 160),
      heroHeadline: siteForm.heroHeadline.trim().slice(0, 160),
      heroSubtext: siteForm.heroSubtext.trim().slice(0, 400),
      aboutIntro: siteForm.aboutIntro.trim().slice(0, 1200),
      facebookUrl: siteForm.facebookUrl.trim().slice(0, 300),
      instagramUrl: siteForm.instagramUrl.trim().slice(0, 300),
      linkedinUrl: siteForm.linkedinUrl.trim().slice(0, 300),
      youtubeUrl: siteForm.youtubeUrl.trim().slice(0, 300),
      tiktokUrl: siteForm.tiktokUrl.trim().slice(0, 300),
    };

    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      onSettingsUpdated(sanitized);
      showNotice('ok', 'Website content and social links saved.');
    } catch {
      showNotice('err', 'Could not save site settings. Verify phone, email, and https:// URLs.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authReady || checkingRole) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F7FA]">
        <Loader2 className="w-7 h-7 animate-spin text-[#063B9E]" />
      </div>
    );
  }

  // Unauthenticated view
  if (!user) {
    return (
      <div className="min-h-[70vh] bg-[#F5F7FA] flex items-center justify-center px-5 py-16">
        <div className="bg-white border border-slate-200 max-w-md w-full p-8 sm:p-10 text-center">
          <div className="flex justify-center">
            <BrandLogo variant="full" theme="light" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-[#061B55]">Administrator Portal</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Sign in with the authorized Google account to manage property listings, review customer enquiries, publish genuine testimonials, and update website details.
          </p>
          {authError && (
            <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 p-3">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-[#063B9E] hover:bg-[#061B55] disabled:opacity-60 text-white text-sm font-semibold py-3 px-5 transition-colors cursor-pointer"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign in with Google
          </button>
          <p className="mt-4 text-xs text-slate-500">
            Restricted strictly to verified AB RESOURCES administrators.
          </p>
        </div>
      </div>
    );
  }

  // Signed in but unauthorized account
  if (!isAdminVerified) {
    return (
      <div className="min-h-[70vh] bg-[#F5F7FA] flex items-center justify-center px-5 py-16">
        <div className="bg-white border border-slate-200 max-w-md w-full p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#B91C1C] mx-auto" />
          <h1 className="mt-4 text-xl font-bold text-[#061B55]">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            The account <strong>{user.email}</strong> is not authorized to access the AB RESOURCES Administrator Dashboard. Please sign in with the verified owner account.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 inline-flex items-center gap-2 bg-[#061B55] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#063B9E] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const availableCount = listings.filter((p) => p.availability === 'Available').length;
  const filteredEnquiries =
    enquiryFilter === 'All'
      ? enquiries
      : enquiries.filter((e) => e.status === enquiryFilter);

  return (
    <div className="bg-[#F5F7FA] min-h-screen">
      {/* Top admin band */}
      <div className="bg-[#061B55] text-white border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F5B900]">Administrator Dashboard</p>
            <h1 className="text-2xl font-bold tracking-tight mt-0.5">
              AB RESOURCES Management Console
            </h1>
            <p className="text-xs text-slate-300 mt-1">Signed in as {user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 border border-white/20 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
        {toast && (
          <div
            role="status"
            className={`mb-6 flex items-center gap-2.5 px-4 py-3 text-sm border ${
              toast.kind === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {toast.kind === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Published Listings</p>
            <p className="mt-1 text-2xl font-bold text-[#061B55] tabular-nums">{listings.length}</p>
          </div>
          <div className="bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Available Now</p>
            <p className="mt-1 text-2xl font-bold text-[#15803D] tabular-nums">{availableCount}</p>
          </div>
          <div className="bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">New Enquiries</p>
            <p className="mt-1 text-2xl font-bold text-[#063B9E] tabular-nums">{newEnquiriesCount}</p>
          </div>
          <div className="bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Email Alerts</p>
            <p className="mt-2 text-sm font-bold text-[#15803D]">
              {emailConfigured ? 'Formspree + SMTP' : 'Formspree Active'}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-slate-200 mb-8">
          {[
            { id: 'listings' as AdminTab, label: 'Properties & Land', icon: Building2 },
            { id: 'enquiries' as AdminTab, label: `Enquiries (${newEnquiriesCount} New)`, icon: Inbox },
            { id: 'testimonials' as AdminTab, label: 'Testimonials', icon: MessageSquareQuote },
            { id: 'settings' as AdminTab, label: 'Website Content', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[#063B9E] text-[#063B9E] bg-white'
                    : 'border-transparent text-slate-600 hover:text-[#061B55]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {loadingData ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#063B9E]" />
          </div>
        ) : null}

        {/* TAB 1: LISTINGS */}
        {!loadingData && activeTab === 'listings' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#061B55]">Manage Property Listings</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Once you publish your first verified listing, the website automatically replaces the preview sample listings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPropertyId(null);
                  setPropForm(EMPTY_PROPERTY_FORM);
                  setShowPropertyForm((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showPropertyForm ? 'Close Form' : 'Add Property'}
              </button>
            </div>

            {showPropertyForm && (
              <form
                onSubmit={handleSaveProperty}
                className="bg-white border border-slate-200 p-6 sm:p-8 space-y-5"
              >
                <h3 className="text-lg font-bold text-[#061B55]">
                  {editingPropertyId ? 'Edit Property Listing' : 'Add New Property Listing'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={propForm.title}
                      onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                      placeholder="e.g. Serviced Residential Plot, Dunkwa"
                      className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#063B9E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Location *</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={propForm.location}
                      onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#063B9E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Price (GH₵) *</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={propForm.priceGhs}
                      onChange={(e) => setPropForm({ ...propForm, priceGhs: e.target.value })}
                      placeholder="e.g. 95000"
                      className="w-full border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#063B9E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Property Type</label>
                    <select
                      value={propForm.propertyType}
                      onChange={(e) => setPropForm({ ...propForm, propertyType: e.target.value as PropertyType })}
                      className="w-full border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#063B9E] focus:outline-none"
                    >
                      <option value="Land">Land</option>
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Mixed-Use">Mixed-Use</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Transaction</label>
                    <select
                      value={propForm.transactionType}
                      onChange={(e) => setPropForm({ ...propForm, transactionType: e.target.value as TransactionType })}
                      className="w-full border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#063B9E] focus:outline-none"
                    >
                      <option value="Buy">Buy</option>
                      <option value="Rent">Rent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Availability</label>
                    <select
                      value={propForm.availability}
                      onChange={(e) => setPropForm({ ...propForm, availability: e.target.value as AvailabilityStatus })}
                      className="w-full border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#063B9E] focus:outline-none"
                    >
                      <option value="Available">Available</option>
                      <option value="Under Offer">Under Offer</option>
                      <option value="Sold">Sold</option>
                      <option value="Rented">Rented</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">Land Size / Area</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={propForm.landSize}
                      onChange={(e) => setPropForm({ ...propForm, landSize: e.target.value })}
                      placeholder="e.g. 100 × 70 ft"
                      className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#063B9E] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#061B55] mb-1">Beds</label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={propForm.bedrooms}
                        onChange={(e) => setPropForm({ ...propForm, bedrooms: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#063B9E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#061B55] mb-1">Baths</label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={propForm.bathrooms}
                        onChange={(e) => setPropForm({ ...propForm, bathrooms: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#063B9E] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Image upload / preset / URL */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8 space-y-2">
                    <label className="block text-xs font-semibold text-[#061B55]">
                      Property Photo (Upload to Firebase Storage, choose preset, or paste https:// URL)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={600}
                      value={propForm.imageUrl}
                      onChange={(e) => setPropForm({ ...propForm, imageUrl: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#063B9E] focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <label className="inline-flex items-center gap-1.5 bg-[#F5F7FA] border border-slate-300 hover:border-[#063B9E] text-xs font-semibold text-[#061B55] px-3 py-2 cursor-pointer">
                        {uploadingImage ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        {uploadingImage ? 'Uploading...' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageFileUpload}
                          disabled={uploadingImage}
                        />
                      </label>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) setPropForm({ ...propForm, imageUrl: e.target.value });
                        }}
                        className="border border-slate-300 text-xs px-2.5 py-2 bg-white text-[#061B55]"
                      >
                        <option value="">Choose built-in photo...</option>
                        {SITE_ASSET_CHOICES.map((choice) => (
                          <option key={choice.url} value={choice.url}>
                            {choice.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="lg:col-span-4 aspect-[4/3] bg-slate-100 border border-slate-200 overflow-hidden">
                    <SafeImage src={propForm.imageUrl} alt="Listing preview" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#061B55] mb-1">Description *</label>
                  <textarea
                    rows={4}
                    required
                    maxLength={2000}
                    value={propForm.description}
                    onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                    placeholder="Provide clear, accurate details about the property, access road, documentation status, and nearby landmarks."
                    className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#063B9E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 text-sm text-[#061B55]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={propForm.featured}
                      onChange={(e) => setPropForm({ ...propForm, featured: e.target.checked })}
                      className="w-4 h-4 accent-[#063B9E]"
                    />
                    Feature on homepage
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={propForm.isSample}
                      onChange={(e) => setPropForm({ ...propForm, isSample: e.target.checked })}
                      className="w-4 h-4 accent-[#F5B900]"
                    />
                    Mark as sample listing
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingProp}
                    className="inline-flex items-center gap-2 bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-6 py-2.5 disabled:opacity-60 cursor-pointer"
                  >
                    {savingProp && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editingPropertyId ? 'Update Listing' : 'Publish Listing'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPropertyForm(false);
                      setEditingPropertyId(null);
                    }}
                    className="text-sm font-medium text-slate-600 hover:text-[#061B55] px-4 py-2.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {listings.length === 0 ? (
              <div className="bg-white border border-slate-200 p-10 text-center">
                <p className="text-base font-bold text-[#061B55]">No verified listings published yet</p>
                <p className="mt-1.5 text-sm text-slate-600">
                  Click &ldquo;Add Property&rdquo; above to publish your first real land or property listing.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F7FA] border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="py-3 px-4">Property</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4 text-right">Price (GH₵)</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {listings.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-10 bg-slate-100 shrink-0 overflow-hidden">
                              <SafeImage src={p.imageUrl} alt={p.title} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#061B55] truncate max-w-[260px]">
                                {p.title}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {p.location}{p.isSample ? ' · Sample' : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                          {p.propertyType} · {p.transactionType}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-[#061B55] tabular-nums whitespace-nowrap">
                          {formatGhs(p.priceGhs, p.transactionType)}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Availability for ${p.title}`}
                            value={p.availability}
                            onChange={(e) =>
                              handleQuickAvailability(p.id, e.target.value as AvailabilityStatus)
                            }
                            className="border border-slate-300 text-xs px-2 py-1 bg-white text-[#061B55]"
                          >
                            <option value="Available">Available</option>
                            <option value="Under Offer">Under Offer</option>
                            <option value="Sold">Sold</option>
                            <option value="Rented">Rented</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditProperty(p)}
                              className="p-1.5 text-[#063B9E] hover:bg-blue-50 cursor-pointer"
                              aria-label={`Edit ${p.title}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeletePropId === p.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteProperty(p.id)}
                                className="text-xs font-semibold bg-red-600 text-white px-2.5 py-1 cursor-pointer"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePropId(p.id)}
                                className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                                aria-label={`Delete ${p.title}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ENQUIRIES */}
        {!loadingData && activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-[#061B55]">Customer Enquiries</h2>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'New', 'In Review', 'Contacted', 'Closed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEnquiryFilter(st)}
                    className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      enquiryFilter === st
                        ? 'bg-[#061B55] text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="bg-white border border-slate-200 p-10 text-center">
                <p className="text-base font-bold text-[#061B55]">No enquiries in this view</p>
                <p className="mt-1 text-sm text-slate-600">
                  Messages submitted through the website contact form appear here immediately.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnquiries.map((enq) => (
                  <article key={enq.id} className="bg-white border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="font-semibold text-[#063B9E]">{enq.enquiryType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{enq.id}</span>
                          {enq.preferredLocation && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{enq.preferredLocation}</span>
                            </>
                          )}
                          {enq.budget && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Budget: {enq.budget}</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-[#061B55]">{enq.subject}</h3>
                        <p className="text-sm text-slate-700">
                          <strong>{enq.fullName}</strong> ·{' '}
                          <a href={`tel:${enq.phone}`} className="text-[#063B9E] hover:underline tabular-nums">
                            {enq.phone}
                          </a>{' '}
                          ·{' '}
                          <a href={`mailto:${enq.email}`} className="text-[#063B9E] hover:underline">
                            {enq.email}
                          </a>
                        </p>
                        {enq.propertyRef && (
                          <p className="text-xs text-slate-500">Property Ref: {enq.propertyRef}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          aria-label={`Status for enquiry from ${enq.fullName}`}
                          value={enq.status}
                          onChange={(e) =>
                            handleUpdateEnquiry(
                              enq.id,
                              e.target.value as EnquiryStatus,
                              noteDrafts[enq.id] ?? enq.adminNote ?? '',
                            )
                          }
                          className="border border-slate-300 text-xs font-semibold px-2.5 py-2 bg-white text-[#061B55]"
                        >
                          <option value="New">New</option>
                          <option value="In Review">In Review</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Closed">Closed</option>
                        </select>
                        <a
                          href={buildWhatsAppUrl(
                            enq.phone.startsWith('0') ? `+233${enq.phone.slice(1)}` : enq.phone,
                            `Hello ${enq.fullName}, thank you for contacting AB RESOURCES regarding "${enq.subject}".`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold bg-[#16A34A] text-white px-3 py-2 hover:bg-[#15803D]"
                        >
                          Reply WhatsApp
                        </a>
                        {confirmDeleteEnqId === enq.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(enq.id)}
                            className="text-xs font-semibold bg-red-600 text-white px-3 py-2 cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteEnqId(enq.id)}
                            className="p-2 text-red-700 hover:bg-red-50 cursor-pointer"
                            aria-label="Delete enquiry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-slate-700 bg-[#F5F7FA] border border-slate-200 p-4 whitespace-pre-wrap leading-relaxed">
                      {enq.message}
                    </p>

                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={1000}
                        placeholder="Add internal follow-up note..."
                        value={noteDrafts[enq.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                        }
                        className="flex-1 border border-slate-300 px-3 py-2 text-xs text-[#061B55] focus:border-[#063B9E] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateEnquiry(enq.id, enq.status, noteDrafts[enq.id] ?? '')
                        }
                        className="bg-[#061B55] hover:bg-[#063B9E] text-white text-xs font-semibold px-4 py-2 cursor-pointer whitespace-nowrap"
                      >
                        Save Note
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TESTIMONIALS */}
        {!loadingData && activeTab === 'testimonials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddTestimonial}
              className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-[#061B55]">Add Verified Client Review</h2>
              <p className="text-xs text-slate-600">
                Only enter genuine feedback collected from real AB RESOURCES clients.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Client Name *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={testForm.clientName}
                  onChange={(e) => setTestForm({ ...testForm, clientName: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Location or Role</label>
                <input
                  type="text"
                  maxLength={120}
                  value={testForm.clientRole}
                  onChange={(e) => setTestForm({ ...testForm, clientRole: e.target.value })}
                  placeholder="e.g. Homeowner, Dunkwa-on-Offin"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Service Used</label>
                <input
                  type="text"
                  maxLength={120}
                  value={testForm.serviceUsed}
                  onChange={(e) => setTestForm({ ...testForm, serviceUsed: e.target.value })}
                  placeholder="e.g. Property Management"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Quote *</label>
                <textarea
                  rows={4}
                  required
                  maxLength={1000}
                  value={testForm.quote}
                  onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#061B55]">
                <input
                  type="checkbox"
                  checked={testForm.published}
                  onChange={(e) => setTestForm({ ...testForm, published: e.target.checked })}
                  className="w-4 h-4 accent-[#063B9E]"
                />
                Publish immediately
              </label>
              <button
                type="submit"
                disabled={savingTestimonial}
                className="w-full bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold py-2.5 cursor-pointer disabled:opacity-60"
              >
                Save Review
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {testimonials.length === 0 ? (
                <div className="bg-white border border-slate-200 p-10 text-center">
                  <p className="text-sm text-slate-600">
                    No client testimonials added yet. Genuine reviews will appear on the homepage once published.
                  </p>
                </div>
              ) : (
                testimonials.map((t) => (
                  <div key={t.id} className="bg-white border border-slate-200 p-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-700">“{t.quote}”</p>
                      <p className="mt-2 text-xs font-semibold text-[#061B55]">
                        {t.clientName} · {t.clientRole || 'Client'} ·{' '}
                        <span className={t.published ? 'text-[#15803D]' : 'text-slate-500'}>
                          {t.published ? 'Published' : 'Draft'}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleTestimonial(t)}
                        className="text-xs font-semibold border border-slate-300 px-2.5 py-1.5 hover:border-[#063B9E] cursor-pointer"
                      >
                        {t.published ? 'Hide' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTestimonial(t.id)}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete testimonial"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: WEBSITE CONTENT & SOCIAL LINKS */}
        {!loadingData && activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
          >
            <div>
              <h2 className="text-xl font-bold text-[#061B55]">Website Content &amp; Social Links</h2>
              <p className="text-xs text-slate-600 mt-1">
                Changes save directly to Firestore and update the live homepage, header/footer contact details, and social links.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={siteForm.companyName}
                  onChange={(e) => setSiteForm({ ...siteForm, companyName: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Slogan</label>
                <input
                  type="text"
                  required
                  value={siteForm.slogan}
                  onChange={(e) => setSiteForm({ ...siteForm, slogan: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Telephone</label>
                <input
                  type="text"
                  required
                  value={siteForm.phone}
                  onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  required
                  value={siteForm.whatsappNumber}
                  onChange={(e) => setSiteForm({ ...siteForm, whatsappNumber: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Public Email</label>
                <input
                  type="email"
                  required
                  value={siteForm.email}
                  onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={siteForm.location}
                  onChange={(e) => setSiteForm({ ...siteForm, location: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Hero Headline</label>
                <input
                  type="text"
                  required
                  value={siteForm.heroHeadline}
                  onChange={(e) => setSiteForm({ ...siteForm, heroHeadline: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#061B55] mb-1">Hero Supporting Text</label>
                <textarea
                  rows={2}
                  required
                  value={siteForm.heroSubtext}
                  onChange={(e) => setSiteForm({ ...siteForm, heroSubtext: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#061B55] mb-1">About Us Introduction</label>
                <textarea
                  rows={3}
                  value={siteForm.aboutIntro}
                  onChange={(e) => setSiteForm({ ...siteForm, aboutIntro: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold text-[#061B55] mb-3">
                Social Media Links (optional — use https:// URLs)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(
                  [
                    ['facebookUrl', 'Facebook URL'],
                    ['instagramUrl', 'Instagram URL'],
                    ['linkedinUrl', 'LinkedIn URL'],
                    ['youtubeUrl', 'YouTube URL'],
                    ['tiktokUrl', 'TikTok URL'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-[#061B55] mb-1">{label}</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={siteForm[key]}
                      onChange={(e) => setSiteForm({ ...siteForm, [key]: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 bg-[#063B9E] hover:bg-[#061B55] text-white text-sm font-semibold px-6 py-3 cursor-pointer disabled:opacity-60"
            >
              {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Website Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
