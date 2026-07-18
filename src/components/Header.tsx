import { ViewType } from '../types';
import { User } from 'firebase/auth';
import { UserProfile } from '../firebase';

interface HeaderProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  currentUser: User | null;
  userProfile: UserProfile | null;
  onSignOut: () => void;
  hasClickedBook?: boolean;
  onNavigateWithTab?: (view: ViewType, tab: 'form' | 'history') => void;
}

export default function Header({ 
  currentView, 
  onNavigate,
  currentUser,
  userProfile,
  onSignOut,
  hasClickedBook = false,
  onNavigateWithTab
}: HeaderProps) {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-md border-b border-outline-variant/30 shadow-xs">
      <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto h-20">
        {/* Logo and Brand */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity text-left"
          id="logo_btn"
        >
          {/* <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            local_hospital
          </span> */}
          <div>
            <h1 className="text-xl font-bold text-primary tracking-tight md:text-2xl font-sans">
              WeCare Hospitals
            </h1>
            <p className="text-[10px] text-on-surface-variant tracking-wider uppercase font-medium hidden md:block">
              Clinical Excellence
            </p>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => onNavigate('home')}
            className={`font-semibold tracking-tight transition-all pb-1 cursor-pointer border-b-2 ${
              currentView === 'home'
                ? 'text-primary border-primary font-bold'
                : 'text-on-surface-variant hover:text-primary border-transparent'
            }`}
            id="nav_home"
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('about')}
            className={`font-semibold tracking-tight transition-all pb-1 cursor-pointer border-b-2 ${
              currentView === 'about'
                ? 'text-primary border-primary font-bold'
                : 'text-on-surface-variant hover:text-primary border-transparent'
            }`}
            id="nav_about"
          >
            About Us
          </button>
          <button
            onClick={() => onNavigate('depts')}
            className={`font-semibold tracking-tight transition-all pb-1 cursor-pointer border-b-2 ${
              currentView === 'depts'
                ? 'text-primary border-primary font-bold'
                : 'text-on-surface-variant hover:text-primary border-transparent'
            }`}
            id="nav_depts"
          >
            Departments
          </button>
          <button
            onClick={() => onNavigate('doctors')}
            className={`font-semibold tracking-tight transition-all pb-1 cursor-pointer border-b-2 ${
              currentView === 'doctors'
                ? 'text-primary border-primary font-bold'
                : 'text-on-surface-variant hover:text-primary border-transparent'
            }`}
            id="nav_doctors"
          >
            Doctors
          </button>
          <button
            onClick={() => {
              if (currentUser) {
                if (onNavigateWithTab) {
                  onNavigateWithTab('book', 'history');
                } else {
                  onNavigate('book');
                }
              } else {
                onNavigate('admin');
              }
            }}
            className={`font-semibold tracking-tight transition-all pb-1 cursor-pointer border-b-2 ${
              currentUser
                ? currentView === 'book'
                  ? 'text-primary border-primary font-bold'
                  : 'text-on-surface-variant hover:text-primary border-transparent'
                : currentView === 'admin'
                ? 'text-primary border-primary font-bold'
                : 'text-on-surface-variant hover:text-primary border-transparent'
            }`}
            id="nav_admin"
          >
            {currentUser ? 'My Bookings' : 'Admin Portal'}
          </button>
        </nav>

        {/* Action Controls & Session Profile */}
        <div className="flex items-center gap-4">
          {currentUser && (
            <div className="flex items-center gap-2 md:border-r border-outline-variant/30 md:pr-4">
              <span className="material-symbols-outlined text-primary text-xl shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>
                account_circle
              </span>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-on-surface leading-none max-w-[120px] truncate">
                  {userProfile?.fullName || currentUser.displayName || 'Patient'}
                </p>
                <button
                  onClick={onSignOut}
                  className="text-[9px] font-extrabold text-error hover:underline cursor-pointer uppercase tracking-wider mt-1 block"
                >
                  Sign Out
                </button>
              </div>
              <button
                onClick={onSignOut}
                className="sm:hidden text-error hover:bg-error/5 p-1.5 rounded-lg cursor-pointer flex items-center justify-center"
                title="Sign Out"
              >
                <span className="material-symbols-outlined text-lg">logout</span>
              </button>
            </div>
          )}

          {/* Call to Action Button */}
          <button
            onClick={() => onNavigate('book')}
            className="bg-primary text-on-primary px-5 md:px-6 py-2 md:py-2.5 rounded-full font-semibold hover:bg-primary-container active:scale-95 transition-all duration-200 shadow-md flex items-center gap-2 cursor-pointer text-xs md:text-sm"
            id="header_book_btn"
          >
            <span className="material-symbols-outlined text-sm md:text-base">calendar_month</span>
            <span>{currentUser ? 'Dashboard' : 'Book Now'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
