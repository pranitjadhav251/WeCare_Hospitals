import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ViewType } from '../types';
import { DOCTORS, DEPARTMENTS } from '../data';
import { 
  createBooking, 
  getUserBookings, 
  cancelBooking, 
  UserProfile,
  isLocalModeEnabled,
  setLocalModeEnabled,
  rescheduleBooking
} from '../firebase';
import { User } from 'firebase/auth';
import AuthView from './AuthView';

interface BookViewProps {
  onNavigate: (view: ViewType) => void;
  preselectedDoctor: string;
  preselectedDept: string;
  onClearPreselection: () => void;
  currentUser: User | null;
  userProfile: UserProfile | null;
  initialTab?: 'form' | 'history';
}

export default function BookView({
  onNavigate,
  preselectedDoctor,
  preselectedDept,
  onClearPreselection,
  currentUser,
  userProfile,
  initialTab = 'form'
}: BookViewProps) {
  // Tabs for the My Bookings page ('form' or 'history')
  const [activeTab, setActiveTab] = useState<'form' | 'history'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Form step tracking (1: Info, 2: Specialist, 3: Schedule, 4: Success)
  const [currentStep, setCurrentStep] = useState(1);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [department, setDepartment] = useState('');
  const [doctor, setDoctor] = useState('');

  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');

  // Bookings history state
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Rescheduling states
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  // Field validation states for styling
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  // Local/Offline storage state for demo purposes under permission restrictions
  const [localMode, setLocalMode] = useState(isLocalModeEnabled());
  const [copiedRules, setCopiedRules] = useState(false);
  const [showRulesExpander, setShowRulesExpander] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(() => sessionStorage.getItem('wecare_banner_dismissed') === 'true');

  // Pre-fill specialist if redirected from Doctor card
  useEffect(() => {
    if (preselectedDoctor) {
      setDoctor(preselectedDoctor);
    }
    if (preselectedDept) {
      setDepartment(preselectedDept);
    }
  }, [preselectedDoctor, preselectedDept]);

  // Pre-fill patient details from Firestore userProfile once authenticated
  useEffect(() => {
    if (userProfile) {
      setFullName(userProfile.fullName || '');
      setPhone(userProfile.phone || '');
      setEmail(userProfile.email || '');
    } else if (currentUser) {
      setFullName(currentUser.displayName || '');
      setEmail(currentUser.email || '');
    }
  }, [userProfile, currentUser]);

  // Fetch bookings list when authenticated user is loaded
  const fetchBookings = async () => {
    if (currentUser) {
      setLoadingBookings(true);
      try {
        const history = await getUserBookings(currentUser.uid);
        setBookings(history);
        setLocalMode(isLocalModeEnabled());
      } catch (err) {
        console.error("Error fetching bookings:", err);
        setLocalMode(true);
      } finally {
        setLoadingBookings(false);
      }
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [currentUser]);

  // Dynamically filter available doctors based on selected department
  useEffect(() => {
    if (department && !preselectedDoctor) {
      const hasRegularDoctors = DOCTORS.some(doc => doc.department === department);
      const isFallbackDoctor = ["Dr. Sarah Johnson", "Dr. Michael Chen", "Dr. Elena Rodriguez"].includes(doctor);
      const matches = DOCTORS.some(doc => doc.name === doctor && doc.department === department) || 
                      (!hasRegularDoctors && isFallbackDoctor);
      if (doctor && !matches) {
        setDoctor('');
      }
    }
  }, [department, doctor, preselectedDoctor]);

  const filteredDoctorsList = DOCTORS.filter(
    (doc) => !department || doc.department === department
  );

  // Handle step transitions with validation
  const validateStep = (step: number) => {
    const newErrors: Record<string, boolean> = {};
    let isValid = true;

    if (step === 1) {
      if (!fullName.trim()) {
        newErrors.fullName = true;
        isValid = false;
      }
      if (!phone.trim()) {
        newErrors.phone = true;
        isValid = false;
      }
      if (!email.trim() || !email.includes('@')) {
        newErrors.email = true;
        isValid = false;
      }
    } else if (step === 2) {
      if (!department) {
        newErrors.department = true;
        isValid = false;
      }
      if (!doctor) {
        newErrors.doctor = true;
        isValid = false;
      }
    } else if (step === 3) {
      if (!preferredDate) {
        newErrors.preferredDate = true;
        isValid = false;
      }
      if (!preferredTime) {
        newErrors.preferredTime = true;
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (validateStep(3)) {
      setSubmittingBooking(true);
      try {
        await createBooking({
          userId: currentUser.uid,
          fullName,
          phone,
          email,
          department: DEPARTMENTS.find(d => d.id === department)?.name || department,
          doctor,
          preferredDate,
          preferredTime,
          status: 'pending'
        });

        // Refresh list
        await fetchBookings();
        setLocalMode(isLocalModeEnabled());
        
        // Transition to Success state
        setCurrentStep(4);
        onClearPreselection();
      } catch (err) {
        console.error("Error creating booking:", err);
        setLocalMode(true);
      } finally {
        setSubmittingBooking(false);
      }
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (window.confirm("Are you sure you want to cancel this appointment request?")) {
      try {
        await cancelBooking(bookingId);
        await fetchBookings();
      } catch (err) {
        console.error("Error cancelling booking:", err);
      }
    }
  };

  const handleConfirmReschedule = async (bookingId: string) => {
    if (!rescheduleDate || !rescheduleTime) {
      alert("Please select a date and time slot.");
      return;
    }
    try {
      await rescheduleBooking(bookingId, rescheduleDate, rescheduleTime);
      setReschedulingId(null);
      await fetchBookings();
    } catch (err) {
      console.error("Error rescheduling:", err);
    }
  };

  const handleDone = () => {
    // Reset selection fields but keep profile fields
    setDepartment('');
    setDoctor('');
    setPreferredDate('');
    setPreferredTime('');
    setCurrentStep(1);
    onNavigate('home');
  };

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <section className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-extrabold text-primary mb-3">
          Book Appointment
        </h1>
        <p className="text-base md:text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          Experience compassionate, state-of-the-art care with our medical specialists. Your journey to wellness begins with a single step.
        </p>
      </section>

      {/* Firebase Setup/Local Fallback Warning Banner */}
      {currentUser && localMode && !bannerDismissed && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative max-w-4xl mx-auto mb-8 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 text-on-surface text-left shadow-xs"
        >
          {/* Dismiss button */}
          <button
            type="button"
            onClick={() => {
              setBannerDismissed(true);
              sessionStorage.setItem('wecare_banner_dismissed', 'true');
            }}
            className="text-amber-700 dark:text-amber-400 hover:bg-amber-500/15 p-1.5 rounded-full absolute top-4 right-4 transition-all cursor-pointer"
            title="Dismiss banner"
          >
            <span className="material-symbols-outlined text-lg block">close</span>
          </button>

          <div className="flex items-start gap-4 pr-6">
            <span className="material-symbols-outlined text-amber-500 text-3xl shrink-0 mt-1">
              warning_amber
            </span>
            <div className="space-y-3 flex-grow">
              <div>
                <h3 className="font-bold text-amber-600 dark:text-amber-400 text-base">
                  Offline Fallback Mode Active
                </h3>
                <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed mt-1">
                  Since your remote Firestore database is currently locked with restricted rules (returning "Missing or insufficient permissions"), we have automatically enabled <strong>Local Fallback Mode</strong>. Your profiles and clinical bookings are safely persisted in your browser's local storage so you can preview the app seamlessly.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const rulesText = `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    function isSignedIn() {\n      return request.auth != null;\n    }\n    function isOwner(userId) {\n      return isSignedIn() && request.auth.uid == userId;\n    }\n    function isAdmin() {\n      return isSignedIn() && (\n        request.auth.token.email == 'jadhavpanya97@gmail.com' ||\n        request.auth.token.email == 'pranitjadhav251@gmail.com'\n      );\n    }\n    match /users/{userId} {\n      allow read, write: if isOwner(userId) || isAdmin();\n    }\n    match /bookings/{bookingId} {\n      allow read, list: if (isSignedIn() && resource.data.userId == request.auth.uid) || isAdmin();\n      allow create: if (isSignedIn() && request.resource.data.userId == request.auth.uid) || isAdmin();\n      allow update: if (isSignedIn() && resource.data.userId == request.auth.uid && request.resource.data.userId == request.auth.uid) || isAdmin();\n      allow delete: if (isSignedIn() && resource.data.userId == request.auth.uid) || isAdmin();\n    }\n  }\n}`;
                    navigator.clipboard.writeText(rulesText);
                    setCopiedRules(true);
                    setTimeout(() => setCopiedRules(false), 2000);
                  }}
                  className="bg-amber-600/10 hover:bg-amber-600/20 text-amber-600 dark:text-amber-400 text-xs font-bold px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">
                    {copiedRules ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedRules ? 'Rules Copied!' : 'Copy Firestore Rules'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRulesExpander(!showRulesExpander)}
                  className="bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-on-surface-variant text-xs font-bold px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">
                    {showRulesExpander ? 'expand_less' : 'expand_more'}
                  </span>
                  <span>{showRulesExpander ? 'Hide Instructions' : 'How to fix in Firebase Console'}</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    setLocalModeEnabled(false);
                    setLocalMode(false);
                    await fetchBookings();
                  }}
                  className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">
                    cloud_sync
                  </span>
                  <span>Connect Live Firebase Database</span>
                </button>
              </div>

              {showRulesExpander && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="pt-4 border-t border-amber-500/10 space-y-3"
                >
                  <div className="text-xs text-on-surface-variant space-y-1">
                    <p className="font-semibold text-on-surface">To connect real Firestore writes:</p>
                    <ol className="list-decimal list-inside space-y-1.5 pl-1">
                      <li>
                        Go to your{' '}
                        <a 
                          href="https://console.firebase.google.com/project/wecare-hospitals-fe408/firestore/rules" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline font-bold inline-flex items-center gap-0.5"
                        >
                          Firebase Console Rules
                          <span className="material-symbols-outlined text-[10px]">open_in_new</span>
                        </a>
                      </li>
                      <li>Delete any existing rules and paste the copied rules from above.</li>
                      <li>Click <strong>Publish</strong>. The warning will disappear once real Firestore writes succeed.</li>
                    </ol>
                  </div>

                  <pre className="p-3 bg-black/5 dark:bg-black/25 rounded-xl text-[11px] font-mono overflow-x-auto text-on-surface-variant leading-relaxed select-all">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }
    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }
    function isAdmin() {
      return isSignedIn() && (
        request.auth.token.email == 'jadhavpanya97@gmail.com' ||
        request.auth.token.email == 'pranitjadhav251@gmail.com'
      );
    }
    match /users/{userId} {
      allow read, write: if isOwner(userId) || isAdmin();
    }
    match /bookings/{bookingId} {
      allow read, list: if (isSignedIn() && resource.data.userId == request.auth.uid) || isAdmin();
      allow create: if (isSignedIn() && request.resource.data.userId == request.auth.uid) || isAdmin();
      allow update: if (isSignedIn() && resource.data.userId == request.auth.uid && request.resource.data.userId == request.auth.uid) || isAdmin();
      allow delete: if (isSignedIn() && resource.data.userId == request.auth.uid) || isAdmin();
    }
  }
}`}
                  </pre>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Auth Gate: Show Sign In / Sign Up if user is not authenticated */}
      {!currentUser ? (
        <div className="animate-[fadeIn_0.4s_ease-out] space-y-8">
          <div className="max-w-md mx-auto text-center bg-primary/5 border border-primary/10 rounded-2xl p-4 text-xs font-semibold text-primary">
            🔐 Authentication Required: Please sign in or register to schedule an appointment.
          </div>
          <AuthView onAuthSuccess={fetchBookings} />
        </div>
      ) : (
        <div className="space-y-8 animate-[fadeIn_0.4s_ease-out]">
          {/* Tab Selector for Patient Bookings / Scheduling */}
          <div className="flex border-b border-outline-variant/30 max-w-md mx-auto md:mx-0">
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-3 text-center font-bold text-sm tracking-tight border-b-2 cursor-pointer transition-all flex items-center justify-center gap-2 ${
                activeTab === 'history'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-on-surface-variant hover:text-primary border-b-2'
              }`}
              id="tab_my_bookings"
            >
              <span className="material-symbols-outlined text-base">history</span>
              My Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('form')}
              className={`flex-1 py-3 text-center font-bold text-sm tracking-tight border-b-2 cursor-pointer transition-all flex items-center justify-center gap-2 ${
                activeTab === 'form'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-on-surface-variant hover:text-primary border-b-2'
              }`}
              id="tab_book_new"
            >
              <span className="material-symbols-outlined text-base">calendar_month</span>
              Book New Appointment
            </button>
          </div>

          {activeTab === 'form' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Interactive Form and History */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Multi-step Interactive Form Card */}
                <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 md:p-8 shadow-xs">
                  
                  {/* Progress Stepper (Hidden on Success step) */}
                  {currentStep < 4 && (
                    <div className="flex items-center justify-between mb-12 px-4 select-none">
                      {/* Step 1 indicator */}
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                            currentStep > 1
                              ? 'bg-secondary text-on-secondary'
                              : currentStep === 1
                              ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                              : 'bg-surface-variant text-on-surface-variant'
                          }`}
                        >
                          {currentStep > 1 ? (
                            <span className="material-symbols-outlined text-lg">check</span>
                          ) : (
                            '1'
                          )}
                        </div>
                        <span className="text-xs font-semibold text-on-surface-variant">Info</span>
                      </div>

                      <div className="flex-grow h-[2px] bg-outline-variant/30 mx-4 -mt-6"></div>

                      {/* Step 2 indicator */}
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                            currentStep > 2
                              ? 'bg-secondary text-on-secondary'
                              : currentStep === 2
                              ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                              : 'bg-surface-variant text-on-surface-variant'
                          }`}
                        >
                          {currentStep > 2 ? (
                            <span className="material-symbols-outlined text-lg">check</span>
                          ) : (
                            '2'
                          )}
                        </div>
                        <span className="text-xs font-semibold text-on-surface-variant">Specialist</span>
                      </div>

                      <div className="flex-grow h-[2px] bg-outline-variant/30 mx-4 -mt-6"></div>

                      {/* Step 3 indicator */}
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                            currentStep === 3
                              ? 'bg-primary text-on-primary ring-4 ring-primary/20'
                              : 'bg-surface-variant text-on-surface-variant'
                          }`}
                        >
                          3
                        </div>
                        <span className="text-xs font-semibold text-on-surface-variant">Schedule</span>
                      </div>
                    </div>
                  )}

                  {/* Form Steps */}
                  <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Step 1: Personal Info */}
                    {currentStep === 1 && (
                      <div className="space-y-6">
                        <h2 className="text-xl font-bold text-on-surface border-b border-outline-variant/20 pb-2 flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary">person</span>
                          Personal Information
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="fullName" className="text-xs font-bold text-on-surface-variant">
                              Full Name <span className="text-error">*</span>
                            </label>
                            <input
                              type="text"
                              id="fullName"
                              value={fullName}
                              onChange={(e) => {
                                setFullName(e.target.value);
                                if (errors.fullName) setErrors({ ...errors, fullName: false });
                              }}
                              placeholder="e.g. John Doe"
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface ${
                                errors.fullName ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="phone" className="text-xs font-bold text-on-surface-variant">
                              Phone Number <span className="text-error">*</span>
                            </label>
                            <input
                              type="tel"
                              id="phone"
                              value={phone}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (errors.phone) setErrors({ ...errors, phone: false });
                              }}
                              placeholder="+1 (555) 000-0000"
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface ${
                                errors.phone ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label htmlFor="email" className="text-xs font-bold text-on-surface-variant">
                              Email Address <span className="text-error">*</span>
                            </label>
                            <input
                              type="email"
                              id="email"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                if (errors.email) setErrors({ ...errors, email: false });
                              }}
                              placeholder="john@example.com"
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface ${
                                errors.email ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            />
                          </div>
                        </div>

                        <div className="pt-6 flex justify-end">
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                          >
                            Next Step
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 2: Select Specialist */}
                    {currentStep === 2 && (
                      <div className="space-y-6">
                        <h2 className="text-xl font-bold text-on-surface border-b border-outline-variant/20 pb-2 flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary">medical_information</span>
                          Select Specialist
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="department" className="text-xs font-bold text-on-surface-variant">
                              Clinical Department <span className="text-error">*</span>
                            </label>
                            <select
                              id="department"
                              value={department}
                              onChange={(e) => {
                                setDepartment(e.target.value);
                                if (errors.department) setErrors({ ...errors, department: false });
                              }}
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface appearance-none cursor-pointer ${
                                errors.department ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            >
                              <option value="">Choose Department</option>
                              {DEPARTMENTS.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                  {dept.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="doctor" className="text-xs font-bold text-on-surface-variant">
                              Select Specialist <span className="text-error">*</span>
                            </label>
                            <select
                              id="doctor"
                              value={doctor}
                              onChange={(e) => {
                                setDoctor(e.target.value);
                                if (errors.doctor) setErrors({ ...errors, doctor: false });
                              }}
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface appearance-none cursor-pointer ${
                                errors.doctor ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            >
                              <option value="">Choose Specialist</option>
                              {filteredDoctorsList.map((doc) => (
                                <option key={doc.id} value={doc.name}>
                                  {doc.name} ({doc.title})
                                </option>
                              ))}
                              {filteredDoctorsList.length === 0 && (
                                <>
                                  <option value="Dr. Sarah Johnson">Dr. Sarah Johnson (On-Call Specialist)</option>
                                  <option value="Dr. Michael Chen">Dr. Michael Chen (General Surgeon)</option>
                                  <option value="Dr. Elena Rodriguez">Dr. Elena Rodriguez (Internal Medicine)</option>
                                </>
                              )}
                            </select>
                          </div>
                        </div>

                        <div className="pt-6 flex justify-between">
                          <button
                            type="button"
                            onClick={handlePrevStep}
                            className="border border-outline-variant text-on-surface-variant px-6 py-2.5 rounded-full font-bold text-xs hover:bg-surface-container transition-all cursor-pointer"
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                          >
                            Next Step
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 3: Preferred Date & Time */}
                    {currentStep === 3 && (
                      <div className="space-y-6">
                        <h2 className="text-xl font-bold text-on-surface border-b border-outline-variant/20 pb-2 flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary">calendar_month</span>
                          Schedule Appointment
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="date" className="text-xs font-bold text-on-surface-variant">
                              Preferred Date <span className="text-error">*</span>
                            </label>
                            <input
                              type="date"
                              id="date"
                              value={preferredDate}
                              onChange={(e) => {
                                setPreferredDate(e.target.value);
                                if (errors.preferredDate) setErrors({ ...errors, preferredDate: false });
                              }}
                              min={new Date().toISOString().split('T')[0]}
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface cursor-pointer ${
                                errors.preferredDate ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="time" className="text-xs font-bold text-on-surface-variant">
                              Preferred Time Slot <span className="text-error">*</span>
                            </label>
                            <select
                              id="time"
                              value={preferredTime}
                              onChange={(e) => {
                                setPreferredTime(e.target.value);
                                if (errors.preferredTime) setErrors({ ...errors, preferredTime: false });
                              }}
                              className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-surface appearance-none cursor-pointer ${
                                errors.preferredTime ? 'border-error ring-2 ring-error/10' : 'border-outline-variant'
                              }`}
                              required
                            >
                              <option value="">Select Time Slot</option>
                              <option value="09:00 AM">09:00 AM (Morning session)</option>
                              <option value="10:30 AM">10:30 AM (Morning session)</option>
                              <option value="01:00 PM">01:00 PM (Afternoon session)</option>
                              <option value="03:30 PM">03:30 PM (Evening session)</option>
                            </select>
                          </div>
                        </div>

                        <div className="pt-6 flex justify-between">
                          <button
                            type="button"
                            onClick={handlePrevStep}
                            disabled={submittingBooking}
                            className="border border-outline-variant text-on-surface-variant px-6 py-2.5 rounded-full font-bold text-xs hover:bg-surface-container transition-all cursor-pointer disabled:opacity-55"
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            disabled={submittingBooking}
                            className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm hover:bg-primary-container hover:shadow-lg active:scale-95 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-75"
                            id="submit_appointment"
                          >
                            {submittingBooking ? (
                              <>
                                <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></span>
                                Booking...
                              </>
                            ) : (
                              'Confirm Booking'
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 4: Success View */}
                    {currentStep === 4 && (
                      <div className="text-center py-10 space-y-6 animate-[fadeIn_0.4s_ease-out]">
                        <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto text-secondary animate-bounce">
                          <span className="material-symbols-outlined text-[54px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                            check_circle
                          </span>
                        </div>
                        
                        <div className="space-y-2">
                          <h2 className="text-2xl md:text-3xl font-extrabold text-on-surface">
                            Appointment Requested!
                          </h2>
                          <p className="text-sm text-on-surface-variant max-w-md mx-auto leading-relaxed">
                            We have received your clinical schedule request and stored it securely in your patient profile. Our healthcare coordinator will confirm your visit slot shortly.
                          </p>
                        </div>

                        <div className="pt-6">
                          <button
                            type="button"
                            onClick={() => {
                              setDepartment('');
                              setDoctor('');
                              setPreferredDate('');
                              setPreferredTime('');
                              setCurrentStep(1);
                              setActiveTab('history');
                              fetchBookings();
                            }}
                            className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm hover:bg-primary-container active:scale-95 transition-all cursor-pointer shadow-md animate-[pulse_2s_infinite]"
                          >
                            View My Bookings
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                </div>

              </div>

              {/* Right Column: Sticky Sidebar Booking Summary */}
              <div className="lg:col-span-4 space-y-6 sticky top-28">
                <div className="bg-surface-container-high border border-outline-variant/60 rounded-2xl p-6 shadow-xs" id="summaryCard">
                  <h3 className="text-lg font-bold text-primary mb-6">
                    Booking Summary
                  </h3>
                  
                  <div className="space-y-6">
                    {/* Patient details */}
                    <div className="flex items-start gap-4">
                      <span className="material-symbols-outlined text-primary mt-0.5">person</span>
                      <div>
                        <p className="text-[10px] font-bold text-outline uppercase tracking-wider">Patient</p>
                        <p className="text-sm font-bold text-on-surface mt-0.5">
                          {fullName.trim() ? fullName : '-'}
                        </p>
                      </div>
                    </div>

                    {/* Specialist details */}
                    <div className="flex items-start gap-4">
                      <span className="material-symbols-outlined text-primary mt-0.5">medical_information</span>
                      <div>
                        <p className="text-[10px] font-bold text-outline uppercase tracking-wider">Specialist</p>
                        <p className="text-sm font-bold text-on-surface mt-0.5">
                          {doctor ? doctor : '-'}
                        </p>
                        {department && (
                          <p className="text-xs text-on-surface-variant mt-0.5 font-medium">
                            {DEPARTMENTS.find(d => d.id === department)?.name || department} Department
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Schedule details */}
                    <div className="flex items-start gap-4">
                      <span className="material-symbols-outlined text-primary mt-0.5">calendar_today</span>
                      <div>
                        <p className="text-[10px] font-bold text-outline uppercase tracking-wider">Schedule</p>
                        <p className="text-sm font-bold text-on-surface mt-0.5">
                          {preferredDate && preferredTime ? `${preferredDate} at ${preferredTime}` : 'Not selected'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-outline-variant/50">
                    <p className="text-[10px] text-on-surface-variant/80 leading-relaxed font-medium">
                      By making a booking request, you explicitly agree to WeCare Hospital's clinical Terms of Service, electronic data usage guidelines, and Privacy Policy.
                    </p>
                  </div>
                </div>

                {/* Emergency Helper card */}
                <div className="bg-error-container p-5 rounded-2xl border border-error/20 flex items-center gap-4">
                  <div className="bg-error text-on-error w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-xs">
                    <span className="material-symbols-outlined">emergency</span>
                  </div>
                  <div>
                    <p className="font-extrabold text-on-error-container text-sm leading-tight">Emergency?</p>
                    <p className="text-on-error-container text-xs mt-0.5">Call 911 immediately for priority ambulance care assistance.</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Patients Booking History Panel */}
              <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 md:p-8 shadow-xs">
                <div className="flex justify-between items-center border-b border-outline-variant/20 pb-4 mb-6">
                  <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">history</span>
                    My Appointment History
                  </h2>
                  <button
                    type="button"
                    onClick={fetchBookings}
                    className="p-1.5 rounded-lg text-primary hover:bg-primary/5 active:scale-95 transition-all cursor-pointer"
                    title="Refresh booking history"
                  >
                    <span className="material-symbols-outlined text-xl">refresh</span>
                  </button>
                </div>

                {loadingBookings ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-3">
                    <span className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></span>
                    <span className="text-xs text-on-surface-variant font-medium">Fetching medical schedule records...</span>
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="py-12 text-center text-on-surface-variant/70 text-sm">
                    <span className="material-symbols-outlined text-4xl mb-2 text-outline/50 block">calendar_today</span>
                    No clinical appointment records found for this account.
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {bookings.map((b) => (
                      <div 
                        key={b.id} 
                        className="p-4 rounded-xl border border-outline-variant/50 bg-surface flex flex-col justify-between gap-4 transition-all hover:shadow-xs"
                      >
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-bold text-on-surface">{b.doctor}</p>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                b.status === 'confirmed' 
                                  ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' 
                                  : b.status === 'cancelled' 
                                  ? 'bg-error/10 text-error border border-error/20' 
                                  : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                              }`}>
                                {b.status}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-on-surface-variant">{b.department} Department</p>
                            <div className="flex items-center gap-3 text-[11px] text-outline font-medium">
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                                {b.preferredDate}
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">schedule</span>
                                {b.preferredTime}
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-2 shrink-0">
                            {b.status === 'pending' && reschedulingId !== b.id && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReschedulingId(b.id);
                                    setRescheduleDate(b.preferredDate || '');
                                    setRescheduleTime(b.preferredTime || '');
                                  }}
                                  className="text-xs font-bold text-primary border border-primary/20 hover:bg-primary/5 active:scale-95 px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-sm">edit_calendar</span>
                                  Reschedule
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCancel(b.id)}
                                  className="text-xs font-bold text-error border border-error/20 hover:bg-error/5 active:scale-95 px-3 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-sm">cancel</span>
                                  Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Inline Reschedule Form */}
                        {reschedulingId === b.id && (
                          <div className="mt-2 p-4 border border-primary/20 bg-primary/5 rounded-xl space-y-4 w-full animate-[fadeIn_0.2s_ease-out]">
                            <p className="text-xs font-bold text-primary flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">edit_calendar</span>
                              Reschedule Appointment
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold text-on-surface-variant">New Preferred Date</label>
                                <input
                                  type="date"
                                  value={rescheduleDate}
                                  onChange={(e) => setRescheduleDate(e.target.value)}
                                  min={new Date().toISOString().split('T')[0]}
                                  className="p-2.5 border border-outline-variant rounded-lg text-xs bg-surface text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                                />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold text-on-surface-variant">New Time Slot</label>
                                <select
                                  value={rescheduleTime}
                                  onChange={(e) => setRescheduleTime(e.target.value)}
                                  className="p-2.5 border border-outline-variant rounded-lg text-xs bg-surface text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                                >
                                  <option value="09:00 AM">09:00 AM (Morning session)</option>
                                  <option value="10:30 AM">10:30 AM (Morning session)</option>
                                  <option value="01:00 PM">01:00 PM (Afternoon session)</option>
                                  <option value="03:30 PM">03:30 PM (Evening session)</option>
                                </select>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end pt-2">
                              <button
                                type="button"
                                onClick={() => setReschedulingId(null)}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold text-on-surface-variant hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmReschedule(b.id)}
                                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-primary text-on-primary hover:bg-primary-container cursor-pointer transition-all shadow-xs"
                              >
                                Save Changes
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick call-to-action to Book a New Appointment */}
              <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 text-center space-y-4 animate-[fadeIn_0.4s_ease-out]">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-2xl">add_task</span>
                </div>
                <div>
                  <h3 className="font-bold text-on-surface text-base">Schedule Another Visit</h3>
                  <p className="text-xs text-on-surface-variant max-w-md mx-auto mt-1">
                    Need to schedule a new visit? Select a clinical department and specialist to book instantly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-bold text-xs hover:bg-primary-container active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-sm animate-[pulse_3s_infinite]"
                >
                  <span className="material-symbols-outlined text-sm">calendar_month</span>
                  Book a New Appointment
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
