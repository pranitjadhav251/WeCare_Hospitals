import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ViewType } from '../types';
import { DOCTORS, DEPARTMENTS } from '../data';
import { 
  auth, 
  getAllBookings, 
  updateBookingStatus, 
  deleteBooking, 
  createBooking, 
  isAdminUser,
  isLocalModeEnabled,
  setLocalModeEnabled
} from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  User as FirebaseUser
} from 'firebase/auth';

interface AdminViewProps {
  currentUser: FirebaseUser | null;
  onNavigate: (view: ViewType) => void;
}

export default function AdminView({ currentUser, onNavigate }: AdminViewProps) {
  // Login credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bookings and search states
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  // Updating / Deleting loaders
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Add Booking Modal/Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [addFullName, setAddFullName] = useState('');
  const [addPhone, setAddPhone] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addDepartment, setAddDepartment] = useState('');
  const [addDoctor, setAddDoctor] = useState('');
  const [addPreferredDate, setPreferredDate] = useState('');
  const [addPreferredTime, setPreferredTime] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState(false);
  const [addLoading, setAddLoading] = useState(false);

  // Local fallback storage state for demo / offline fallback
  const [localMode, setLocalMode] = useState(isLocalModeEnabled());
  const [bannerDismissed, setBannerDismissed] = useState(() => sessionStorage.getItem('wecare_banner_dismissed_admin') === 'true');
  const [copiedRules, setCopiedRules] = useState(false);
  const [showRulesExpander, setShowRulesExpander] = useState(false);

  // Auto-fill specialist based on selected department in Add form
  useEffect(() => {
    if (addDepartment) {
      const doctorsInDept = DOCTORS.filter(d => d.department === addDepartment);
      if (doctorsInDept.length > 0 && !doctorsInDept.some(d => d.name === addDoctor)) {
        setAddDoctor(doctorsInDept[0].name);
      }
    }
  }, [addDepartment]);

  const fetchAllAdminData = async () => {
    if (currentUser && isAdminUser(currentUser.email)) {
      setLoadingBookings(true);
      try {
        const data = await getAllBookings();
        setBookings(data);
        setLocalMode(isLocalModeEnabled());
      } catch (err) {
        console.error("Error loading admin bookings:", err);
        setLocalMode(true);
      } finally {
        setLoadingBookings(false);
      }
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, [currentUser]);

  // Handle Admin Auth Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all credentials.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // First, try standard sign in
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.warn("Sign in failed, checking for auto-signup condition", err);
      
      // If the admin user does not exist in this newly-provisioned Firebase Auth,
      // and they are using the exact requested credentials, we auto-create it!
      const allowedAdminEmails = ['jadhavpanya97@gmail.com', 'pranitjadhav251@gmail.com'];
      const requestedAdminPass = 'Pranitj@0987';
      const enteredEmail = email.trim().toLowerCase();

      if (
        allowedAdminEmails.includes(enteredEmail) &&
        password === requestedAdminPass &&
        (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential')
      ) {
        try {
          console.info("Auto-registering requested admin credentials...");
          await createUserWithEmailAndPassword(auth, enteredEmail, requestedAdminPass);
        } catch (signUpErr: any) {
          setError(`Failed to authenticate as Admin: ${signUpErr.message || signUpErr}`);
          setLoading(false);
          return;
        }
      } else {
        let friendlyMessage = "Invalid credentials. Please verify your Admin details.";
        if (err.code === 'auth/invalid-email') {
          friendlyMessage = "Please enter a valid email address.";
        }
        setError(friendlyMessage);
        setLoading(false);
        return;
      }
    }
    setLoading(false);
  };

  // Sign out handler
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setBookings([]);
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  // Status modification action
  const handleStatusChange = async (bookingId: string, newStatus: 'pending' | 'confirmed' | 'cancelled') => {
    setActionLoadingId(bookingId);
    try {
      await updateBookingStatus(bookingId, newStatus);
      await fetchAllAdminData();
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete Action
  const handleDeleteBooking = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this booking record?")) {
      return;
    }
    setActionLoadingId(bookingId);
    try {
      await deleteBooking(bookingId);
      await fetchAllAdminData();
    } catch (err) {
      console.error("Error deleting booking:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Add Booking Submission from Admin Portal
  const handleAddBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddSuccess(false);

    if (!addFullName.trim() || !addPhone.trim() || !addEmail.trim() || !addDepartment || !addDoctor || !addPreferredDate || !addPreferredTime) {
      setAddError("All fields are mandatory to create a medical booking.");
      return;
    }

    setAddLoading(true);
    try {
      await createBooking({
        userId: 'admin_scheduled_' + Math.random().toString(36).substring(2, 9),
        fullName: addFullName.trim(),
        phone: addPhone.trim(),
        email: addEmail.trim(),
        department: addDepartment,
        doctor: addDoctor,
        preferredDate: addPreferredDate,
        preferredTime: addPreferredTime,
        status: 'confirmed' // default to confirmed for admin insertions
      });

      setAddSuccess(true);
      // Clear fields
      setAddFullName('');
      setAddPhone('');
      setAddEmail('');
      setAddDepartment('');
      setAddDoctor('');
      setPreferredDate('');
      setPreferredTime('');
      
      // Refresh
      await fetchAllAdminData();
      
      // Auto-close modal after slight delay
      setTimeout(() => {
        setShowAddModal(false);
        setAddSuccess(false);
      }, 1500);

    } catch (err: any) {
      setAddError(err.message || "An error occurred while scheduling.");
    } finally {
      setAddLoading(false);
    }
  };

  // Filter logic
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.doctor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.department?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchesDept = deptFilter === 'all' || b.department === deptFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  // Calculate statistics
  const totalCount = bookings.length;
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter(b => b.status === 'cancelled').length;

  const isAdmin = currentUser && isAdminUser(currentUser.email);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 text-on-surface">
      
      {/* 1. Header with Breadcrumbs & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-4xl">admin_panel_settings</span>
            WeCare Admin Portal
          </h1>
          <p className="text-xs md:text-sm text-on-surface-variant mt-1">
            Clinical appointment registries, status confirmations, and practitioner schedules.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button 
            type="button"
            onClick={() => onNavigate('home')}
            className="px-4 py-2 border border-outline-variant/60 hover:bg-surface-container-high text-on-surface-variant text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">home</span>
            Back to Patient site
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 bg-error/10 hover:bg-error/20 text-error text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* 2. Login UI or Unauthenticated warning */}
      {!currentUser ? (
        <div className="max-w-md mx-auto my-12">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl p-6 md:p-8 shadow-md"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-3xl">key</span>
              </div>
              <h2 className="text-xl font-extrabold text-on-surface">Admin Sign In</h2>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Enter your administrative credentials to audit, assign, and verify hospital slots.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-error-container/10 border border-error-container/30 text-error rounded-xl text-xs flex items-start gap-2.5">
                <span className="material-symbols-outlined text-sm mt-0.5 shrink-0">error</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Admin Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jadhavpanya97@gmail.com"
                  className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-4 py-3 text-xs text-on-surface transition-all outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-4 py-3 text-xs text-on-surface transition-all outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold py-3 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">lock_open</span>
                    <span>Authenticate Portal</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-outline-variant/40 text-center">
              <span className="text-[10px] uppercase font-bold tracking-wider text-on-surface-variant block mb-2">Preset Admin Access</span>
              <div className="p-3 bg-surface-container-high rounded-xl text-[11px] text-left font-mono text-on-surface-variant space-y-1 select-all">
                <p><strong>Email:</strong> jadhavpanya97@gmail.com</p>
                <p><strong>Pass:</strong> Pranitj@0987</p>
              </div>
            </div>
          </motion.div>
        </div>
      ) : !isAdmin ? (
        <div className="max-w-lg mx-auto my-12 text-center">
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl p-8 shadow-md">
            <span className="material-symbols-outlined text-error text-5xl mb-4">gpp_maybe</span>
            <h2 className="text-xl font-bold text-on-surface">Access Denied</h2>
            <p className="text-xs md:text-sm text-on-surface-variant mt-2 leading-relaxed">
              You are currently logged in as <strong>{currentUser.email}</strong>, which does not hold administrative clearance. Only the designated administrator account is authorized to view global hospital schedules.
            </p>
            
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                type="button"
                onClick={handleSignOut}
                className="px-5 py-2.5 bg-error text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-error/95 transition-all"
              >
                Sign Out {currentUser.email?.split('@')[0]}
              </button>
              <button 
                type="button"
                onClick={() => onNavigate('home')}
                className="px-5 py-2.5 border border-outline-variant/60 text-on-surface-variant text-xs font-bold rounded-xl cursor-pointer hover:bg-surface-container-high transition-all"
              >
                Back to Patient Site
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 3. Fully Authenticated Admin Dashboard */
        <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
          
          {/* Firebase Offline/Local Warning Banner */}
          {localMode && !bannerDismissed && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 text-on-surface text-left shadow-xs animate-[fadeIn_0.3s_ease-out]"
            >
              {/* Dismiss button */}
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(true);
                  sessionStorage.setItem('wecare_banner_dismissed_admin', 'true');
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
                      The admin panel is currently running in <strong>Local Fallback Mode</strong> because Firestore returned a restricted permissions or index error. Your operations will persist locally until rules are updated.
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
                        await fetchAllAdminData();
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
          
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Metric Total */}
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">clinical_notes</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-on-surface-variant block uppercase tracking-wider">Total Slots</span>
                <span className="text-2xl font-extrabold tracking-tight mt-0.5 block">{totalCount}</span>
              </div>
            </div>

            {/* Metric Pending */}
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">hourglass_empty</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-on-surface-variant block uppercase tracking-wider">Pending</span>
                <span className="text-2xl font-extrabold tracking-tight mt-0.5 block">{pendingCount}</span>
              </div>
            </div>

            {/* Metric Confirmed */}
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">verified</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-on-surface-variant block uppercase tracking-wider">Confirmed</span>
                <span className="text-2xl font-extrabold tracking-tight mt-0.5 block">{confirmedCount}</span>
              </div>
            </div>

            {/* Metric Cancelled */}
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">cancel</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-on-surface-variant block uppercase tracking-wider">Cancelled</span>
                <span className="text-2xl font-extrabold tracking-tight mt-0.5 block">{cancelledCount}</span>
              </div>
            </div>

          </div>

          {/* Filtering, Search & Add Booking Actions block */}
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-xl text-primary">filter_list</span>
                Registry Controls
              </h2>
              
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-sm">add_circle</span>
                <span>Schedule New Patient</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Search input */}
              <div className="md:col-span-5 relative">
                <span className="material-symbols-outlined text-on-surface-variant text-sm absolute left-3.5 top-1/2 -translate-y-1/2">
                  search
                </span>
                <input 
                  type="text"
                  placeholder="Search by name, email, phone or specialist..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-surface border border-outline/25 rounded-xl pl-9 pr-4 py-2.5 text-xs text-on-surface outline-none focus:border-primary transition-all"
                />
              </div>

              {/* Status filter dropdown */}
              <div className="md:col-span-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="w-full bg-surface border border-outline/25 rounded-xl px-3 py-2.5 text-xs text-on-surface outline-none focus:border-primary transition-all cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending Only</option>
                  <option value="confirmed">Confirmed Only</option>
                  <option value="cancelled">Cancelled Only</option>
                </select>
              </div>

              {/* Department Filter dropdown */}
              <div className="md:col-span-4">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="w-full bg-surface border border-outline/25 rounded-xl px-3 py-2.5 text-xs text-on-surface outline-none focus:border-primary transition-all cursor-pointer"
                >
                  <option value="all">All Clinics / Departments</option>
                  {DEPARTMENTS.map(dept => (
                    <option key={dept.id} value={dept.name}>{dept.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 4. Bookings Data Table */}
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-high text-on-surface-variant font-bold text-xs border-b border-outline-variant/40">
                    <th className="p-4 pl-6">Patient</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Clinic & Specialist</th>
                    <th className="p-4">Schedule</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30 text-xs">
                  {loadingBookings ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-on-surface-variant">
                        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        Loading active patient rosters...
                      </td>
                    </tr>
                  ) : filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-on-surface-variant space-y-1">
                        <span className="material-symbols-outlined text-4xl text-on-surface-variant/50">folder_open</span>
                        <p className="font-bold block mt-2 text-on-surface">No bookings found</p>
                        <p className="text-xs">Adjust search keywords or choose another clinic filter.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-surface-container-low transition-colors">
                        {/* Patient Name */}
                        <td className="p-4 pl-6">
                          <div className="font-bold text-on-surface text-sm">{b.fullName}</div>
                          <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">ID: {b.id}</div>
                        </td>

                        {/* Contact details */}
                        <td className="p-4">
                          <div className="flex items-center gap-1 text-on-surface">
                            <span className="material-symbols-outlined text-[12px] text-on-surface-variant">mail</span>
                            <span>{b.email}</span>
                          </div>
                          <div className="flex items-center gap-1 text-on-surface-variant mt-1 font-mono">
                            <span className="material-symbols-outlined text-[12px]">phone_iphone</span>
                            <span>{b.phone}</span>
                          </div>
                        </td>

                        {/* Clinic & Specialist */}
                        <td className="p-4">
                          <span className="inline-block bg-primary/5 text-primary text-[10px] font-bold px-2 py-0.5 rounded-md uppercase mb-1">
                            {b.department}
                          </span>
                          <div className="font-medium text-on-surface">{b.doctor}</div>
                        </td>

                        {/* Date/Time */}
                        <td className="p-4">
                          <div className="font-bold text-on-surface">{b.preferredDate}</div>
                          <div className="text-on-surface-variant mt-0.5">{b.preferredTime}</div>
                        </td>

                        {/* Status badge */}
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            b.status === 'confirmed' 
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                              : b.status === 'cancelled'
                              ? 'bg-error/10 text-error'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {b.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {b.status !== 'confirmed' && (
                              <button
                                type="button"
                                disabled={actionLoadingId === b.id}
                                onClick={() => handleStatusChange(b.id, 'confirmed')}
                                className="p-1.5 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg transition-all cursor-pointer title-tooltip disabled:opacity-30"
                                title="Confirm Booking"
                              >
                                <span className="material-symbols-outlined text-sm">verified</span>
                              </button>
                            )}
                            
                            {b.status !== 'cancelled' && (
                              <button
                                type="button"
                                disabled={actionLoadingId === b.id}
                                onClick={() => handleStatusChange(b.id, 'cancelled')}
                                className="p-1.5 hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg transition-all cursor-pointer title-tooltip disabled:opacity-30"
                                title="Cancel Booking"
                              >
                                <span className="material-symbols-outlined text-sm">cancel</span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={actionLoadingId === b.id}
                              onClick={() => handleDeleteBooking(b.id)}
                              className="p-1.5 hover:bg-error/10 text-error rounded-lg transition-all cursor-pointer title-tooltip disabled:opacity-30"
                              title="Delete Permanently"
                            >
                              <span className="material-symbols-outlined text-sm">delete_forever</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Table Footer Stats */}
            <div className="bg-surface-container-high p-4 px-6 border-t border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-on-surface-variant">
              <span>Showing <strong>{filteredBookings.length}</strong> of <strong>{totalCount}</strong> active clinical records</span>
              <div className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-primary">
                <span className="material-symbols-outlined text-xs">verified_user</span>
                Administrative Access level verified
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 5. Scheduling / New Booking Modal Panel */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden text-left"
          >
            {/* Modal Header */}
            <div className="bg-primary/5 p-5 px-6 border-b border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-2xl">add_circle</span>
                <h3 className="font-extrabold text-on-surface text-base">Schedule New Clinical Slot</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center text-on-surface-variant transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddBookingSubmit} className="p-6 space-y-4">
              
              {addError && (
                <div className="p-3 bg-error-container/10 border border-error-container/30 text-error rounded-xl text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">error</span>
                  <span>{addError}</span>
                </div>
              )}

              {addSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  <span>Clinical appointment successfully recorded!</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Full name */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Patient Full Name</label>
                  <input 
                    type="text" 
                    value={addFullName}
                    onChange={(e) => setAddFullName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Patient Email Address</label>
                  <input 
                    type="email" 
                    value={addEmail}
                    onChange={(e) => setAddEmail(e.target.value)}
                    placeholder="rahul@example.com"
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Patient Mobile Phone</label>
                  <input 
                    type="text" 
                    value={addPhone}
                    onChange={(e) => setAddPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface"
                    required
                  />
                </div>

                {/* Clinic/Department */}
                <div>
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Department / Clinic</label>
                  <select
                    value={addDepartment}
                    onChange={(e) => setAddDepartment(e.target.value)}
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface cursor-pointer"
                    required
                  >
                    <option value="">-- Choose Clinic --</option>
                    {DEPARTMENTS.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Practitioner */}
                <div>
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Medical Specialist</label>
                  <select
                    value={addDoctor}
                    onChange={(e) => setAddDoctor(e.target.value)}
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface cursor-pointer"
                    required
                    disabled={!addDepartment}
                  >
                    <option value="">-- Select Specialist --</option>
                    {DOCTORS.filter(doc => doc.department === addDepartment).map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Preferred Date</label>
                  <input 
                    type="date" 
                    value={addPreferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface cursor-pointer"
                    required
                  />
                </div>

                {/* Time slot */}
                <div>
                  <label className="block text-[11px] font-bold text-on-surface mb-1">Preferred Time Block</label>
                  <select
                    value={addPreferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full bg-surface border border-outline/30 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl px-3.5 py-2.5 text-xs outline-none text-on-surface cursor-pointer"
                    required
                  >
                    <option value="">-- Choose Slot --</option>
                    <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                    <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                    <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                    <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                    <option value="03:00 PM - 04:00 PM">03:00 PM - 04:00 PM</option>
                    <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-outline-variant hover:bg-surface-container-high text-on-surface-variant text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={addLoading || addSuccess}
                  className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold py-2.5 px-5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {addLoading ? (
                    <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      <span>Schedule Booking</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
