import React, { useState } from 'react';
import { ViewType } from '../types';
import { User } from 'firebase/auth';

interface FooterProps {
  onNavigate: (view: ViewType) => void;
  currentUser?: User | null;
  onNavigateWithTab?: (view: ViewType, tab: 'form' | 'history') => void;
}

export default function Footer({ onNavigate, currentUser = null, onNavigateWithTab }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-on-background text-surface-variant pt-16 pb-24 md:pb-8 border-t border-white/10 w-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 px-6 max-w-7xl mx-auto mb-12">
        {/* Hospital Description */}
        <div className="flex flex-col justify-between">
          <div>
            <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">
              WeCare Hospitals
            </h3>
            <p className="text-sm leading-relaxed max-w-sm text-surface-variant/95">
              Providing world-class clinical excellence and compassionate healthcare for our community since 1995. Your wellness is our primary mission.
            </p>
          </div>
          {/* Social Icons */}
          <div className="flex gap-4 mt-6">
            <a
              href="#"
              className="w-10 h-10 rounded-full border border-outline-variant/30 flex items-center justify-center hover:bg-primary hover:border-primary transition-all text-white"
              aria-label="WeCare Website"
            >
              <span className="material-symbols-outlined text-[18px]">public</span>
            </a>
            <a
              href="#"
              className="w-10 h-10 rounded-full border border-outline-variant/30 flex items-center justify-center hover:bg-primary hover:border-primary transition-all text-white"
              aria-label="Share"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
            </a>
            <a
              href="mailto:info@wecare.org"
              className="w-10 h-10 rounded-full border border-outline-variant/30 flex items-center justify-center hover:bg-primary hover:border-primary transition-all text-white"
              aria-label="Contact Email"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
            </a>
          </div>
        </div>

        {/* Quick Links & Legal */}
        <div className="grid grid-cols-2 gap-8">
          <div className="flex flex-col gap-3">
            <span className="text-secondary-fixed-dim font-bold text-xs uppercase tracking-wider mb-2">
              Quick Links
            </span>
            <button
              onClick={() => onNavigate('home')}
              className="text-left text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors cursor-pointer"
              id="footer_home_btn"
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('about')}
              className="text-left text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors cursor-pointer"
              id="footer_about_btn"
            >
              About Us
            </button>
            <button
              onClick={() => onNavigate('depts')}
              className="text-left text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors cursor-pointer"
              id="footer_depts_btn"
            >
              Departments
            </button>
            <button
              onClick={() => onNavigate('doctors')}
              className="text-left text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors cursor-pointer"
              id="footer_doctors_btn"
            >
              Specialists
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
              className="text-left text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors cursor-pointer"
              id="footer_admin_btn"
            >
              {currentUser ? 'My Bookings' : 'Admin Portal'}
            </button>
            <a
              href="tel:911"
              className="text-left text-sm text-error hover:text-red-400 transition-colors font-bold"
            >
              Emergency: 911
            </a>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-secondary-fixed-dim font-bold text-xs uppercase tracking-wider mb-2">
              Legal
            </span>
            <a
              href="#"
              className="text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors"
            >
              Cookie Policy
            </a>
            <a
              href="#"
              className="text-sm text-surface-variant/80 hover:text-secondary-fixed transition-colors"
            >
              Patient Rights
            </a>
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div>
          <span className="text-secondary-fixed-dim font-bold text-xs uppercase tracking-wider mb-3 block">
            Newsletter
          </span>
          <p className="text-xs text-surface-variant/90 mb-4">
            Subscribe for the latest healthy lifestyle tips and general hospital updates.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="bg-white/10 text-white placeholder-white/40 border-0 rounded-lg text-sm px-4 py-2.5 flex-grow focus:outline-none focus:ring-2 focus:ring-secondary-fixed transition-all"
              required
            />
            <button
              type="submit"
              className="bg-secondary-fixed text-on-secondary-fixed px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-secondary-container hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              Join
            </button>
          </form>

          {subscribed && (
            <p className="text-xs text-secondary-container mt-2 font-medium animate-pulse">
              🎉 Thank you for subscribing to our newsletter!
            </p>
          )}

          <div className="mt-8 border-t border-white/5 pt-4">
            <p className="text-[11px] text-surface-variant/50">
              By subscribing, you agree to allow us to send health updates.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 pt-6 text-center text-xs text-surface-variant/60">
        <p>© 2026 WeCare Hospitals. Professional Clinical Excellence. All rights reserved.</p>
      </div>
    </footer>
  );
}
