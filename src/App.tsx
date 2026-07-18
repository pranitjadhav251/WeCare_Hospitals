/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ViewType, Article } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import AboutView from './components/AboutView';
import DeptsView from './components/DeptsView';
import DoctorsView from './components/DoctorsView';
import BookView from './components/BookView';
import AdminView from './components/AdminView';
import { auth, getUserProfile, UserProfile } from './firebase';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('All');
  
  // Firebase Authentication States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Preselected Doctor states when coming from Doctors card
  const [preselectedDoctor, setPreselectedDoctor] = useState<string>('');
  const [preselectedDept, setPreselectedDept] = useState<string>('');

  // Selected article to read in modal
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);

  // Patient interaction state tracking
  const [hasClickedBook, setHasClickedBook] = useState(false);
  const [bookViewTab, setBookViewTab] = useState<'form' | 'history'>('form');

  // Sync auth state on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile);
        } catch (err) {
          console.error("Error loading user profile on auth change:", err);
        }
      } else {
        setUserProfile(null);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentView('home');
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  // Scroll to top on navigation changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  const handleNavigate = (view: ViewType) => {
    if (view === 'book') {
      setHasClickedBook(true);
      setBookViewTab('form');
    }
    setCurrentView(view);
  };

  const handleNavigateWithTab = (view: ViewType, tab: 'form' | 'history') => {
    if (view === 'book') {
      setHasClickedBook(true);
      setBookViewTab(tab);
    }
    setCurrentView(view);
  };

  const handleSelectDeptFilter = (deptId: string) => {
    setSelectedDeptFilter(deptId);
  };

  const handlePreSelectDoctor = (doctorName: string, departmentName: string) => {
    setPreselectedDoctor(doctorName);
    setPreselectedDept(departmentName);
  };

  const handleClearPreselection = () => {
    setPreselectedDoctor('');
    setPreselectedDept('');
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col font-sans select-none antialiased">
      
      {/* Navigation Header */}
      <Header 
        currentView={currentView} 
        onNavigate={handleNavigate} 
        currentUser={currentUser}
        userProfile={userProfile}
        onSignOut={handleSignOut}
        hasClickedBook={hasClickedBook}
        onNavigateWithTab={handleNavigateWithTab}
      />

      {/* Main Content Area */}
      <main className="flex-grow pt-20 pb-24 md:pb-12">
        {currentView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectArticle={(art) => setReadingArticle(art)}
          />
        )}
        {currentView === 'about' && (
          <AboutView onNavigate={handleNavigate} />
        )}
        {currentView === 'depts' && (
          <DeptsView
            onNavigate={handleNavigate}
            onSelectDeptFilter={handleSelectDeptFilter}
          />
        )}
        {currentView === 'doctors' && (
          <DoctorsView
            onNavigate={handleNavigate}
            selectedDeptFilter={selectedDeptFilter}
            onSelectDeptFilter={handleSelectDeptFilter}
            onPreSelectDoctor={handlePreSelectDoctor}
          />
        )}
        {currentView === 'book' && (
          <BookView
            onNavigate={handleNavigate}
            preselectedDoctor={preselectedDoctor}
            preselectedDept={preselectedDept}
            onClearPreselection={handleClearPreselection}
            currentUser={currentUser}
            userProfile={userProfile}
            initialTab={bookViewTab}
          />
        )}
        {currentView === 'admin' && (
          <AdminView
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {/* Footer Area */}
      <Footer 
        onNavigate={handleNavigate} 
        currentUser={currentUser}
        onNavigateWithTab={handleNavigateWithTab}
      />

      {/* Bottom Bar for Mobile Layout */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 bg-surface/95 backdrop-blur-md border-t border-outline-variant/30 grid grid-cols-5 py-2.5 shadow-lg px-2">
        <button
          onClick={() => handleNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            currentView === 'home' ? 'text-primary' : 'text-on-surface-variant'
          }`}
          id="mobile_nav_home"
        >
          <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: currentView === 'home' ? "'FILL' 1" : "'FILL' 0" }}>
            home
          </span>
          <span className="text-[10px] font-bold">Home</span>
        </button>

        <button
          onClick={() => handleNavigate('about')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            currentView === 'about' ? 'text-primary' : 'text-on-surface-variant'
          }`}
          id="mobile_nav_about"
        >
          <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: currentView === 'about' ? "'FILL' 1" : "'FILL' 0" }}>
            info
          </span>
          <span className="text-[10px] font-bold">About Us</span>
        </button>

        <button
          onClick={() => handleNavigate('depts')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            currentView === 'depts' ? 'text-primary' : 'text-on-surface-variant'
          }`}
          id="mobile_nav_depts"
        >
          <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: currentView === 'depts' ? "'FILL' 1" : "'FILL' 0" }}>
            medical_services
          </span>
          <span className="text-[10px] font-bold">Departments</span>
        </button>

        <button
          onClick={() => handleNavigate('doctors')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            currentView === 'doctors' ? 'text-primary' : 'text-on-surface-variant'
          }`}
          id="mobile_nav_doctors"
        >
          <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: currentView === 'doctors' ? "'FILL' 1" : "'FILL' 0" }}>
            medical_information
          </span>
          <span className="text-[10px] font-bold">Doctors</span>
        </button>

        <button
          onClick={() => handleNavigate('book')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            currentView === 'book' ? 'text-primary' : 'text-on-surface-variant'
          }`}
          id="mobile_nav_book"
        >
          <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: currentView === 'book' ? "'FILL' 1" : "'FILL' 0" }}>
            calendar_month
          </span>
          <span className="text-[10px] font-bold">Book</span>
        </button>
      </nav>

      {/* Dynamic Floating Action Button (FAB) */}
      {currentView !== 'book' && currentView !== 'admin' && (
        <button
          onClick={() => {
            if (currentView === 'about') {
              // Emergency action trigger
              window.location.href = 'tel:911';
            } else {
              handleNavigate('book');
            }
          }}
          className={`fixed bottom-24 md:bottom-8 right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-90 transition-all cursor-pointer ${
            currentView === 'about'
              ? 'bg-error text-on-error hover:bg-red-700'
              : 'bg-primary text-on-primary hover:bg-primary-container'
          }`}
          id="fixed_fab_trigger"
          aria-label={currentView === 'about' ? 'Emergency Call' : 'Book Appointment'}
        >
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            {currentView === 'about' ? 'emergency' : 'add_task'}
          </span>
        </button>
      )}

      {/* Reading Article Modal Overlays (Health Insights) */}
      {readingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-surface rounded-2xl overflow-hidden max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-outline-variant/50 animate-[scaleUp_0.3s_cubic-bezier(0.34,1.56,0.64,1)]">
            {/* Header image */}
            <div className="h-56 relative overflow-hidden bg-surface-container-high shrink-0">
              <img
                src={readingArticle.image}
                alt={readingArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className={`absolute top-4 left-4 ${readingArticle.bgClass} text-on-primary text-xs font-bold px-3 py-1 rounded-full`}>
                {readingArticle.category}
              </span>
              <button
                onClick={() => setReadingArticle(null)}
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-90"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Scrollable body content */}
            <div className="p-6 overflow-y-auto space-y-4">
              <time className="text-xs text-outline font-semibold block">{readingArticle.date}</time>
              <h3 className="text-xl md:text-2xl font-bold text-on-surface">
                {readingArticle.title}
              </h3>
              
              <p className="text-sm text-on-surface-variant font-medium leading-relaxed italic border-l-4 border-primary pl-4 py-1">
                "{readingArticle.excerpt}"
              </p>

              <p className="text-sm text-on-surface-variant leading-relaxed">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed sed accumsan dui, ut facilisis nulla. Vestibulum interdum, libero id molestie luctus, odio purus vulputate risus, rhoncus eleifend libero erat ut libero. In et dictum leo. Duis nec erat ligula. Suspendisse pulvinar ultrices leo eget ultrices. Morbi tincidunt risus ac quam vulputate pharetra. Sed eleifend vitae tortor sit amet vulputate.
              </p>
              
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Pellentesque at congue ipsum, quis rhoncus est. Morbi hendrerit ligula vel neque facilisis hendrerit. Cras condimentum congue leo vel semper. Phasellus interdum mi id lorem hendrerit pretium. Sed egestas elit ut mi elementum condimentum. Ut non risus at lectus posuere iaculis non sed sapien. Vestibulum id tincidunt tortor, non rhoncus odio.
              </p>

              <p className="text-sm text-on-surface-variant leading-relaxed font-semibold">
                By Dr. Robert Vance, Head of Medical Innovation at WeCare Hospitals.
              </p>
            </div>

            {/* Footer close option */}
            <div className="p-4 bg-surface-container-low border-t border-outline-variant/30 flex justify-end shrink-0">
              <button
                onClick={() => setReadingArticle(null)}
                className="bg-primary text-on-primary px-6 py-2 rounded-full font-bold text-xs hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

