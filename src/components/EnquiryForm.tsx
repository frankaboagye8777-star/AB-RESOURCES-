import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ENQUIRY_TYPES, FORMSPREE_ENDPOINT, VALIDATION_PATTERNS } from '../lib/constants';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { EnquiryType } from '../lib/types';

interface EnquiryFormProps {
  defaultEnquiryType?: EnquiryType;
  defaultSubject?: string;
  defaultLocation?: string;
  defaultPropertyRef?: string;
  heading?: string;
  subtext?: string;
}

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  enquiryType: EnquiryType;
  preferredLocation: string;
  budget: string;
  message: string;
  propertyRef: string;
}

interface SubmitResult {
  enquiryId: string;
  formspreeSent: boolean;
  firestoreSaved: boolean;
  formspreeError?: string;
}

function generateEnquiryId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `enq_${ts}_${rand}`;
}

export function EnquiryForm({
  defaultEnquiryType = 'General Enquiry',
  defaultSubject = '',
  defaultLocation = '',
  defaultPropertyRef = '',
  heading = 'GET IN TOUCH WITH AB RESOURCES',
  subtext = 'Have a property enquiry, investment opportunity or project you would like us to handle? Send us a message. Our team will get back to you.',
}: EnquiryFormProps) {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    phone: '',
    email: '',
    subject: defaultSubject,
    enquiryType: defaultEnquiryType,
    preferredLocation: defaultLocation,
    budget: '',
    message: '',
    propertyRef: defaultPropertyRef,
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      enquiryType: defaultEnquiryType,
      subject: defaultSubject || prev.subject,
      preferredLocation: defaultLocation || prev.preferredLocation,
      propertyRef: defaultPropertyRef,
    }));
  }, [defaultEnquiryType, defaultSubject, defaultLocation, defaultPropertyRef]);

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    const name = form.fullName.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 120) {
      errors.fullName = 'Please enter your full name (2–120 characters).';
    }
    if (!VALIDATION_PATTERNS.phone.test(phone)) {
      errors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!VALIDATION_PATTERNS.email.test(email) || email.length > 160) {
      errors.email = 'Please enter a valid email address.';
    }
    if (subject.length < 2 || subject.length > 160) {
      errors.subject = 'Please enter a short subject line.';
    }
    if (message.length < 10 || message.length > 3000) {
      errors.message = 'Please enter a message of at least 10 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setResult(null);

    if (!validate()) return;

    setSubmitting(true);
    const enquiryId = generateEnquiryId();

    const payload = {
      fullName: form.fullName.trim().slice(0, 120),
      phone: form.phone.trim().slice(0, 30),
      email: form.email.trim().toLowerCase().slice(0, 160),
      subject: form.subject.trim().slice(0, 160),
      enquiryType: form.enquiryType,
      preferredLocation: form.preferredLocation.trim().slice(0, 120),
      budget: form.budget.trim().slice(0, 80),
      message: form.message.trim().slice(0, 3000),
      propertyRef: form.propertyRef.trim().slice(0, 160),
    };

    const formspreeTask = fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        _subject: `[AB RESOURCES Enquiry] ${payload.enquiryType}: ${payload.subject}`,
        _replyto: payload.email,
        'Reference ID': enquiryId,
        'Full Name': payload.fullName,
        'Phone Number': payload.phone,
        'Email Address': payload.email,
        'Type of Enquiry': payload.enquiryType,
        Subject: payload.subject,
        'Preferred Location': payload.preferredLocation || 'Not specified',
        Budget: payload.budget || 'Not specified',
        ...(payload.propertyRef ? { 'Property Reference': payload.propertyRef } : {}),
        Message: payload.message,
      }),
    });

    const firestoreTask = (async () => {
      try {
        await setDoc(doc(db, 'enquiries', enquiryId), {
          ...payload,
          status: 'New',
          adminNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (firestoreErr) {
        handleFirestoreError(firestoreErr, OperationType.CREATE, `enquiries/${enquiryId}`);
      }
    })();

    try {
      const [formspreeOutcome, firestoreOutcome] = await Promise.allSettled([
        formspreeTask,
        firestoreTask,
      ]);

      let formspreeSent = false;
      let formspreeError: string | undefined;

      if (formspreeOutcome.status === 'fulfilled') {
        const res = formspreeOutcome.value;
        if (res.ok) {
          formspreeSent = true;
        } else {
          try {
            const errJson = (await res.json()) as {
              errors?: { message?: string }[];
              error?: string;
            };
            formspreeError =
              errJson.errors?.map((item) => item.message).filter(Boolean).join(' ') ||
              errJson.error ||
              'The email service rejected the submission.';
          } catch {
            formspreeError = 'The email service could not process the submission.';
          }
        }
      } else {
        formspreeError = 'Could not reach the email delivery service right now.';
      }

      const firestoreSaved = firestoreOutcome.status === 'fulfilled';

      if (!formspreeSent && !firestoreSaved) {
        setSubmitError(
          formspreeError
            ? `${formspreeError} Please try again or call/WhatsApp 0555778319 directly.`
            : 'Unable to submit your message right now. Please check your connection or contact 0555778319 directly.',
        );
        return;
      }

      setResult({ enquiryId, formspreeSent, firestoreSaved, formspreeError });
      setForm({
        fullName: '',
        phone: '',
        email: '',
        subject: '',
        enquiryType: 'General Enquiry',
        preferredLocation: '',
        budget: '',
        message: '',
        propertyRef: '',
      });
      setFieldErrors({});
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="bg-white border border-slate-200 p-8 sm:p-10">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xl font-bold text-[#061B55]">Message Sent Successfully</h3>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              Thank you for contacting AB RESOURCES.{' '}
              {result.formspreeSent
                ? 'Your enquiry has been sent directly to our email inbox and our team will get back to you shortly.'
                : 'Your enquiry has been saved to our team inbox.'}
            </p>
            {result.firestoreSaved && (
              <p className="mt-2 text-xs text-slate-600">
                Reference ID:{' '}
                <span className="font-semibold text-[#061B55] tabular-nums">{result.enquiryId}</span>
              </p>
            )}
            {!result.formspreeSent && result.formspreeError && (
              <p className="mt-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 p-3 leading-relaxed">
                Note: Your enquiry is saved in our database, though the email alert could not be sent right now ({result.formspreeError}). You can also reach us on WhatsApp at 0555778319.
              </p>
            )}
            <button
              type="button"
              onClick={() => setResult(null)}
              className="mt-6 bg-[#063B9E] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#061B55] transition-colors cursor-pointer"
            >
              Send Another Message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 p-6 sm:p-8 lg:p-10"
    >
      <h2 className="text-2xl font-bold text-[#061B55] tracking-tight">{heading}</h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">{subtext}</p>

      {form.propertyRef && (
        <div className="mt-4 bg-[#F5F7FA] border border-slate-200 px-4 py-2.5 text-xs text-[#061B55] flex items-center justify-between gap-3">
          <span>
            Regarding: <strong>{form.propertyRef}</strong>
          </span>
          <button
            type="button"
            onClick={() => setForm((prev) => ({ ...prev, propertyRef: '' }))}
            className="text-[#063B9E] hover:underline cursor-pointer shrink-0"
          >
            Clear
          </button>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="enq-name" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Full Name *
          </label>
          <input
            id="enq-name"
            type="text"
            required
            maxLength={120}
            value={form.fullName}
            onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
            placeholder="Your full name"
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          />
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-phone" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Phone Number *
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            maxLength={30}
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="e.g. 0555778319 or +233..."
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-email" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Email Address *
          </label>
          <input
            id="enq-email"
            type="email"
            required
            maxLength={160}
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-type" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Type of Enquiry *
          </label>
          <select
            id="enq-type"
            required
            value={form.enquiryType}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, enquiryType: e.target.value as EnquiryType }))
            }
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          >
            {ENQUIRY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enq-subject" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Subject *
          </label>
          <input
            id="enq-subject"
            type="text"
            required
            maxLength={160}
            value={form.subject}
            onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
            placeholder="How can we help you?"
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          />
          {fieldErrors.subject && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.subject}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-location" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Preferred Location
          </label>
          <input
            id="enq-location"
            type="text"
            maxLength={120}
            value={form.preferredLocation}
            onChange={(e) => setForm((prev) => ({ ...prev, preferredLocation: e.target.value }))}
            placeholder="e.g. Dunkwa-on-Offin"
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          />
        </div>

        <div>
          <label htmlFor="enq-budget" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Budget (Optional)
          </label>
          <input
            id="enq-budget"
            type="text"
            maxLength={80}
            value={form.budget}
            onChange={(e) => setForm((prev) => ({ ...prev, budget: e.target.value }))}
            placeholder="e.g. GH₵ 150,000 – 300,000"
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enq-message" className="block text-xs font-semibold text-[#061B55] mb-1.5">
            Message *
          </label>
          <textarea
            id="enq-message"
            rows={5}
            required
            maxLength={3000}
            value={form.message}
            onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            placeholder="Share details about your property requirements, site location, management needs, or project scope."
            className="w-full border border-slate-300 px-3.5 py-2.5 text-sm text-[#061B55] focus:border-[#063B9E] focus:outline-none bg-white resize-y"
          />
          {fieldErrors.message && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.message}</p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          Required fields are marked with *. Your contact details remain confidential.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 bg-[#063B9E] hover:bg-[#061B55] disabled:opacity-60 text-white text-sm font-semibold px-7 py-3 transition-colors cursor-pointer shrink-0"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              SUBMIT MESSAGE
            </>
          )}
        </button>
      </div>
    </form>
  );
}
